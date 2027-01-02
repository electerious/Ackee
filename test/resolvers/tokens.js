import test from 'ava'
import mockedEnv from 'mocked-env'
import { createHash, randomUUID } from 'node:crypto'
import listen from 'test-listen'

import Record from '../../src/models/record.js'
import Token from '../../src/models/token.js'
import server from '../../src/server.js'
import upgradeTokens from '../../src/utils/upgrade-tokens.js'
import { api } from '../_utils.js'
import { cleanup, cleanupDatabase, connectToDatabase, fillDatabase, gql } from './_utils.js'

const base = listen(server)

test.before(connectToDatabase)
test.after.always(cleanup(server))
test.beforeEach(fillDatabase)
test.afterEach.always(cleanupDatabase)
test.afterEach.always(() => Token.deleteMany())

const metadata = 'id title permission created updated lastUsed'
const create = (input) => ({
  query: gql`
    mutation ($input: CreateTokenInput!) {
      createToken(input: $input) {
        secret
        payload { ${metadata} }
      }
    }
  `,
  variables: { input },
})
const list = { query: `{ tokens { ${metadata} } }` }
const detail = (id) => ({
  query: `query ($id: ID!) { token(id: $id) { ${metadata} } }`,
  variables: { id },
})
const rename = (id) => ({
  query: gql`
    mutation ($id: ID!) {
      updateToken(id: $id, input: { title: "Renamed" }) {
        payload { ${metadata} }
      }
    }
  `,
  variables: { id },
})
const revoke = (id) => ({
  query: 'mutation ($id: ID!) { deleteToken(id: $id) { success } }',
  variables: { id },
})
const analytics = { query: '{ domains { id facts { viewsToday } } events { id } }' }

test.serial('issue a read-only secret once and manage the token by its separate ID', async (t) => {
  const session = t.context.session.id
  const created = await api(base, create({ title: 'Integration' }), session)
  const { secret, payload } = created.json.data.createToken

  t.is(created.headers.get('cache-control'), 'no-store')
  t.regex(secret, /^token_[A-Za-z0-9_-]{43}$/)
  t.is(Buffer.from(secret.slice('token_'.length), 'base64url').length, 32)
  t.not(payload.id, secret)
  t.is(payload.permission, 'READ_ONLY')
  t.is(payload.lastUsed, null)

  const stored = await Token.collection.findOne({ id: payload.id })
  t.is(stored.hash, createHash('sha256').update(secret).digest('hex'))
  t.false(JSON.stringify(stored).includes(secret))

  const { json: authorized } = await api(base, analytics, secret)
  t.is(authorized.data.domains[0].id, t.context.domain.id)

  const { json: idAsBearer } = await api(base, analytics, payload.id)
  t.is(idAsBearer.errors[0].message, 'Token invalid')

  const { json: listed } = await api(base, list, session)
  const token = listed.data.tokens.find(({ id }) => id === payload.id)
  t.truthy(token.lastUsed)
  t.is(token.updated, payload.updated)

  const { json: renamed } = await api(base, rename(payload.id), session)
  const { json: fetched } = await api(base, detail(payload.id), session)
  t.is(fetched.data.token.title, 'Renamed')
  t.is(fetched.data.token.lastUsed, token.lastUsed)
  t.deepEqual(renamed.data.updateToken.payload, fetched.data.token)

  for (const result of [listed, fetched, renamed]) {
    const serialized = JSON.stringify(result)
    t.false(serialized.includes(secret))
    t.false(serialized.includes(stored.hash))
  }

  const { json: deleted } = await api(base, revoke(payload.id), session)
  t.true(deleted.data.deleteToken.success)

  const { json: rejected } = await api(base, analytics, secret)
  t.is(rejected.errors[0].message, 'Token invalid')
})

test.serial('enforce both permission levels on domain and event mutations', async (t) => {
  const session = t.context.session.id
  const readOnly = t.context.tokenSecret
  const { json } = await api(base, create({ title: 'Writer', permission: 'READ_WRITE' }), session)
  const { secret: readWrite, payload } = json.data.createToken
  t.is(payload.permission, 'READ_WRITE')
  t.truthy((await api(base, analytics, readOnly)).json.data)
  t.truthy((await api(base, analytics, readWrite)).json.data)

  const mutations = [
    {
      query: 'mutation { createDomain(input: { title: "New domain" }) { payload { id } success } }',
    },
    {
      query: 'mutation { createEvent(input: { title: "New event", type: TOTAL_CHART }) { payload { id } success } }',
    },
    {
      query: 'mutation ($id: ID!) { updateDomain(id: $id, input: { title: "Updated domain" }) { success } }',
      variables: { id: t.context.domain.id },
    },
    {
      query:
        'mutation ($id: ID!) { updateEvent(id: $id, input: { title: "Updated event", type: TOTAL_CHART }) { success } }',
      variables: { id: t.context.event.id },
    },
    {
      query: 'mutation ($id: ID!) { deleteDomain(id: $id) { success } }',
      variables: { id: t.context.domain.id },
    },
    {
      query: 'mutation ($id: ID!) { deleteEvent(id: $id) { success } }',
      variables: { id: t.context.event.id },
    },
  ]

  for (const mutation of mutations) {
    const { json: denied } = await api(base, mutation, readOnly)
    t.is(denied.errors[0].message, 'Write permission required')

    const { json: successful } = await api(base, mutation, readWrite)
    t.true(Object.values(successful.data)[0].success)
  }

  const id = t.context.token.id

  for (const secret of [readOnly, readWrite]) {
    for (const operation of [list, detail(id), create({ title: 'Other' }), rename(id), revoke(id)]) {
      const { json: denied } = await api(base, operation, secret)
      t.is(denied.errors[0].message, 'Login session required')
    }
  }
})

test.serial('retain the demo mode write restrictions', async (t) => {
  const session = t.context.session.id
  const { json } = await api(base, create({ title: 'Writer', permission: 'READ_WRITE' }), session)
  const { secret, payload } = json.data.createToken
  t.teardown(mockedEnv({ ACKEE_DEMO: 'true' }))

  const { json: domain } = await api(
    base,
    { query: 'mutation { createDomain(input: { title: "Demo" }) { success } }' },
    secret,
  )
  t.truthy(domain.errors)
  t.falsy(domain.data)

  for (const operation of [create({ title: 'Demo' }), rename(payload.id), revoke(payload.id)]) {
    const { json: denied } = await api(base, operation, session)
    t.truthy(denied.errors)
    t.falsy(denied.data)
  }
})

test.serial('purge legacy tokens and keep new credentials and analytics on repeated upgrades', async (t) => {
  const connection = Token.db
  const legacySession = randomUUID()
  const legacyToken = randomUUID()
  const date = new Date()
  const filter = { domainId: t.context.domain.id }
  const total = await Record.countDocuments(filter)

  await connection.db.collection('tokens').insertOne({ id: legacySession, created: date, updated: date })
  await connection.db
    .collection('permanenttokens')
    .insertOne({ id: legacyToken, title: 'Legacy', created: date, updated: date })

  await upgradeTokens(connection)
  await upgradeTokens(connection)

  t.is(Token.collection.name, 'tokens')
  t.is(await Token.collection.findOne({ id: legacySession }), null)
  t.false(await connection.db.listCollections({ name: 'permanenttokens' }).hasNext())
  t.true(total > 0)
  t.is(await Record.countDocuments(filter), total)

  for (const legacy of [legacySession, legacyToken]) {
    const { json } = await api(base, analytics, legacy)
    t.is(json.errors[0].message, 'Token invalid')
  }

  for (const current of [t.context.session.id, t.context.tokenSecret]) {
    const { json } = await api(base, analytics, current)
    t.is(json.data.domains[0].id, t.context.domain.id)
  }
})
