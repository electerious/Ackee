import { createHash, randomUUID } from 'node:crypto'

import test from 'ava'
import mockedEnv from 'mocked-env'
import listen from 'test-listen'

import * as sessions from '../../src/database/sessions.js'
import Session from '../../src/models/session.js'
import server from '../../src/server.js'
import { createServerlessContext } from '../../src/utils/create-context.js'
import { api } from '../_utils.js'
import { cleanup, cleanupDatabase, connectToDatabase, fillDatabase, gql } from './_utils.js'

const base = listen(server)

const domains = { query: '{ domains { id } }' }

const logout = (id) => ({
  query: gql`
    mutation deleteSession($id: ID!) {
      deleteSession(id: $id) {
        success
      }
    }
  `,
  variables: { id },
})

test.before(connectToDatabase)
test.after.always(cleanup(server))
test.beforeEach(fillDatabase)
test.afterEach.always(cleanupDatabase)
test.afterEach.always(() => Session.deleteMany())

test.serial('issue a session secret and cookie on sign-in', async (t) => {
  const username = 'admin'
  const password = '123456'

  const body = {
    query: gql`
      mutation createSession($input: CreateSessionInput!) {
        createSession(input: $input) {
          success
          payload {
            id
          }
        }
      }
    `,
    variables: {
      input: {
        username,
        password,
      },
    },
  }

  const restore = mockedEnv({
    ACKEE_USERNAME: username,
    ACKEE_PASSWORD: password,
    ACKEE_ALLOW_ORIGIN: 'https://badexample.com,https://bad.example.com,https://example.com',
  })

  t.teardown(restore)

  const { headers, json } = await api(base, body, undefined, {
    Host: 'ackee.example.com',
  })

  t.true(headers.get('Set-Cookie').includes('ackee_ignore=1'))
  t.true(json.data.createSession.success)
  const secret = json.data.createSession.payload.id
  t.regex(secret, /^session_[A-Za-z0-9_-]{43}$/)
  t.is(Buffer.from(secret.slice('session_'.length), 'base64url').length, 32)

  const hash = createHash('sha256').update(secret).digest('hex')
  const session = await Session.collection.findOne({ hash })
  t.truthy(session)
  t.false(JSON.stringify(session).includes(secret))

  const { json: protectedResponse } = await api(base, domains, secret)
  t.deepEqual(protectedResponse.data.domains, [{ id: t.context.domain.id }])
})

test.serial('clear the login cookie and revoke the authenticated session on sign-out', async (t) => {
  const secret = t.context.session.id
  const anotherSession = await sessions.add()

  for (const [bearer, message] of [
    [undefined, 'Token missing'],
    [anotherSession.id, 'Token invalid'],
    [t.context.tokenSecret, 'Login session required'],
  ]) {
    const { json, headers } = await api(base, logout(secret), bearer)
    t.falsy(headers.get('Set-Cookie'))
    t.is(json.errors[0].message, message)
  }

  const { json, headers } = await api(base, logout(secret), secret, {
    Host: 'ackee.example.com',
  })

  t.true(headers.get('Set-Cookie').includes('ackee_ignore=0'))
  t.true(json.data.deleteSession.success)

  const { json: revoked } = await api(base, domains, secret)
  t.is(revoked.errors[0].message, 'Token invalid')

  const { json: stillActive } = await api(base, domains, anotherSession.id)
  t.truthy(stillActive.data.domains)
})

test.serial('renew an active login session and reject an expired one', async (t) => {
  const restore = mockedEnv({ ACKEE_TTL: '60000' })
  t.teardown(restore)

  const lastUsed = new Date(Date.now() - 30000)
  await Session.updateOne({}, { updated: lastUsed })

  const { json } = await api(base, domains, t.context.session.id)
  t.truthy(json.data.domains)
  t.true((await Session.findOne()).updated > lastUsed)

  const expired = new Date(Date.now() - 120000)
  await Session.updateOne({}, { updated: expired })

  const { json: rejected } = await api(base, domains, t.context.session.id)
  t.is(rejected.errors[0].message, 'Token invalid')
  t.deepEqual((await Session.findOne()).updated, expired)
})

test.serial('reject legacy credentials and distinguish sessions from tokens in serverless context', async (t) => {
  const id = randomUUID()
  await Session.db.collection('tokens').insertOne({ id, created: new Date(), updated: new Date() })

  const { json } = await api(base, domains, id)
  t.is(json.errors[0].message, 'Token invalid')

  const context = (secret) =>
    createServerlessContext(
      new Request('https://ackee.example.com/api', {
        headers: { authorization: `Bearer ${secret}` },
      }),
    )

  t.is((await context(t.context.session.id)).authentication.type, 'session')
  t.is((await context(t.context.tokenSecret)).authentication.type, 'token')
  t.is((await context(id)).authentication.message, 'Token invalid')
})

test.serial('reject login with incorrect username or password', async (t) => {
  const restore = mockedEnv({
    ACKEE_USERNAME: 'admin',
    ACKEE_PASSWORD: '123456',
  })

  const login = (username, password) =>
    api(base, {
      query: gql`
        mutation createSession($input: CreateSessionInput!) {
          createSession(input: $input) {
            success
          }
        }
      `,
      variables: {
        input: {
          username,
          password,
        },
      },
    })

  for (const [username, password] of [
    ['admin', 'wrong'],
    ['wrong', '123456'],
    ['admin', '1234567'],
    ['admin', ''],
  ]) {
    const { json } = await login(username, password)

    t.is(json.data, null)
    t.is(json.errors[0].message, 'Username or password incorrect')
  }

  restore()
})

test.serial('reject login with malformed Unicode credentials', async (t) => {
  const replacementCharacter = '\u{FFFD}'
  const unpairedHighSurrogate = '\u{D800}'
  const restore = mockedEnv({
    ACKEE_USERNAME: replacementCharacter,
    ACKEE_PASSWORD: '123456',
  })

  const { json } = await api(base, {
    query: gql`
      mutation createSession($input: CreateSessionInput!) {
        createSession(input: $input) {
          success
        }
      }
    `,
    variables: {
      input: {
        username: unpairedHighSurrogate,
        password: '123456',
      },
    },
  })

  t.is(json.data, null)
  t.is(json.errors[0].message, 'Username or password incorrect')

  restore()
})
