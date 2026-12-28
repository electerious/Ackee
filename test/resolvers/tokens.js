import test from 'ava'
import mockedEnv from 'mocked-env'
import listen from 'test-listen'

import server from '../../src/server.js'
import { api } from '../_utils.js'
import { cleanup, cleanupDatabase, connectToDatabase, fillDatabase, gql } from './_utils.js'

const base = listen(server)

let validToken

test.before(connectToDatabase)
test.after.always(cleanup(server))
test.beforeEach(fillDatabase)
test.afterEach.always(cleanupDatabase)

test.serial('return token and cookie after successful login', async (t) => {
  const username = 'admin'
  const password = '123456'

  const body = {
    query: gql`
      mutation createToken($input: CreateTokenInput!) {
        createToken(input: $input) {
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

  const { headers, json } = await api(base, body, undefined, {
    Host: 'ackee.example.com',
  })

  t.true(headers.get('Set-Cookie').includes('ackee_ignore=1'))
  t.true(json.data.createToken.success)
  t.is(typeof json.data.createToken.payload.id, 'string')

  // Save token for the next test
  validToken = json.data.createToken.payload

  restore()
})

test.serial('clear login cookie after successful logout', async (t) => {
  const body = {
    query: gql`
      mutation deleteToken($id: ID!) {
        deleteToken(id: $id) {
          success
        }
      }
    `,
    variables: {
      id: validToken.id,
    },
  }

  const { json, headers } = await api(base, body, undefined, {
    Host: 'ackee.example.com',
  })

  t.true(headers.get('Set-Cookie').includes('ackee_ignore=0'))
  t.true(json.data.deleteToken.success)
})

test.serial('reject login with incorrect username or password', async (t) => {
  const restore = mockedEnv({
    ACKEE_USERNAME: 'admin',
    ACKEE_PASSWORD: '123456',
  })

  const login = (username, password) =>
    api(base, {
      query: gql`
        mutation createToken($input: CreateTokenInput!) {
          createToken(input: $input) {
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
      mutation createToken($input: CreateTokenInput!) {
        createToken(input: $input) {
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
