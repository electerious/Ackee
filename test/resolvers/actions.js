import test from 'ava'
import { randomUUID as uuid } from 'node:crypto'
import listen from 'test-listen'

import server from '../../src/server.js'
import { api } from '../_utils.js'
import { cleanup, cleanupDatabase, connectToDatabase, fillDatabase, gql } from './_utils.js'

const base = listen(server)

let validAction
let ignoredAction

const defaultKey = uuid()
const defaultValue = 1
const updatedKey = uuid()
const updatedValue = null

test.before(connectToDatabase)
test.after.always(cleanup(server))
test.beforeEach(fillDatabase)
test.afterEach.always(cleanupDatabase)

test.serial('create action', async (t) => {
  const body = {
    query: gql`
      mutation createAction($eventId: ID!, $input: CreateActionInput!) {
        createAction(eventId: $eventId, input: $input) {
          success
          payload {
            id
            key
            value
          }
        }
      }
    `,
    variables: {
      eventId: t.context.event.id,
      input: {
        key: defaultKey,
        value: defaultValue,
      },
    },
  }

  const { json } = await api(base, body, t.context.session.id)

  t.true(json.data.createAction.success)
  t.is(typeof json.data.createAction.payload.id, 'string')
  t.is(json.data.createAction.payload.key, defaultKey)
  t.is(json.data.createAction.payload.value, defaultValue)

  // Save action for the next test
  validAction = json.data.createAction.payload
})

test.serial('create action without a value', async (t) => {
  const body = {
    query: gql`
      mutation createAction($eventId: ID!, $input: CreateActionInput!) {
        createAction(eventId: $eventId, input: $input) {
          success
          payload {
            value
          }
        }
      }
    `,
    variables: {
      eventId: t.context.event.id,
      input: {
        key: uuid(),
        value: null,
      },
    },
  }

  const { json } = await api(base, body)

  t.true(json.data.createAction.success)
  t.is(json.data.createAction.payload.value, null)
})

test.serial('update action', async (t) => {
  const body = {
    query: gql`
      mutation updateAction($id: ID!, $input: UpdateActionInput!) {
        updateAction(id: $id, input: $input) {
          success
        }
      }
    `,
    variables: {
      id: validAction.id,
      input: {
        key: updatedKey,
        value: updatedValue,
      },
    },
  }

  const { json } = await api(base, body, t.context.session.id)

  t.true(json.data.updateAction.success)
})

test.serial('reject oversized action update', async (t) => {
  const body = {
    query: gql`
      mutation updateAction($id: ID!, $input: UpdateActionInput!) {
        updateAction(id: $id, input: $input) {
          success
        }
      }
    `,
    variables: {
      id: validAction.id,
      input: {
        key: 'x'.repeat(501),
      },
    },
  }

  const { json } = await api(base, body)

  t.is(json.data, null)
  t.true(json.errors[0].message.includes('maximum allowed length'))
})

test.serial('ignore action creation when logged in', async (t) => {
  const body = {
    query: gql`
      mutation createAction($eventId: ID!, $input: CreateActionInput!) {
        createAction(eventId: $eventId, input: $input) {
          success
          payload {
            id
          }
        }
      }
    `,
    variables: {
      eventId: t.context.event.id,
      input: {
        key: uuid(),
      },
    },
  }

  const { json } = await api(base, body, t.context.session.id, {
    Cookie: 'ackee_ignore=1',
  })

  t.true(json.data.createAction.success)
  t.is(json.data.createAction.payload.id, '88888888-8888-8888-8888-888888888888')

  // Save action for the next test
  ignoredAction = json.data.createAction.payload
})

test.serial('ignore action update when logged in', async (t) => {
  const body = {
    query: gql`
      mutation updateAction($id: ID!, $input: UpdateActionInput!) {
        updateAction(id: $id, input: $input) {
          success
        }
      }
    `,
    variables: {
      id: ignoredAction.id,
      input: {
        key: uuid(),
      },
    },
  }

  const { json } = await api(base, body, t.context.session.id, {
    Cookie: 'ackee_ignore=1',
  })

  t.true(json.data.updateAction.success)
})
