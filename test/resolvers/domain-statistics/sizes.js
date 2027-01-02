import test from 'ava'
import listen from 'test-listen'

import server from '../../../src/server.js'
import { cleanup, cleanupDatabase, connectToDatabase, fillDatabase } from '../_utils.js'
import { getStats } from './_utils.js'

const base = listen(server)

test.before(connectToDatabase)
test.after.always(cleanup(server))
test.beforeEach(fillDatabase)
test.afterEach.always(cleanupDatabase)

const macro = async (t, variables, assertions) => {
  const limit = variables.limit == null ? '' : `, limit: ${variables.limit}`

  const statistics = await getStats({
    base,
    sessionSecret: t.context.session.id,
    domainId: t.context.domain.id,
    fragment: `
			sizes(sorting: ${variables.sorting}, type: ${variables.type}, range: ${variables.range}${limit}) {
				value
				count
				created
			}
		`,
  })

  assertions(t, statistics.sizes)
}

macro.title = (providedTitle, options) => `fetch ${Object.values(options).join(' and ')} sizes`

test(
  macro,
  {
    sorting: 'TOP',
    type: 'BROWSER_WIDTH',
    range: 'LAST_6_MONTHS',
  },
  (t, sizes) => {
    t.is(sizes.length, 2)
    t.is(sizes[0].value, '414px')
  },
)

test(
  macro,
  {
    sorting: 'TOP',
    type: 'BROWSER_HEIGHT',
    range: 'LAST_6_MONTHS',
  },
  (t, sizes) => {
    t.is(sizes.length, 2)
    t.is(sizes[0].value, '719px')
  },
)

test(
  macro,
  {
    sorting: 'TOP',
    type: 'BROWSER_RESOLUTION',
    range: 'LAST_6_MONTHS',
  },
  (t, sizes) => {
    t.is(sizes.length, 2)
    t.is(sizes[0].value, '414px x 719px')
  },
)

test(
  macro,
  {
    sorting: 'RECENT',
    type: 'BROWSER_WIDTH',
    range: 'LAST_6_MONTHS',
  },
  (t, sizes) => {
    t.is(sizes.length, 14)
    t.is(sizes[0].value, '414px')
  },
)

test(
  macro,
  {
    sorting: 'RECENT',
    type: 'BROWSER_HEIGHT',
    range: 'LAST_6_MONTHS',
  },
  (t, sizes) => {
    t.is(sizes.length, 14)
    t.is(sizes[0].value, '719px')
  },
)

test(
  macro,
  {
    sorting: 'RECENT',
    type: 'BROWSER_RESOLUTION',
    range: 'LAST_6_MONTHS',
  },
  (t, sizes) => {
    t.is(sizes.length, 14)
    t.is(sizes[0].value, '414px x 719px')
  },
)

test(
  macro,
  {
    sorting: 'RECENT',
    type: 'BROWSER_RESOLUTION',
    range: 'LAST_6_MONTHS',
    limit: 1,
  },
  (t, sizes) => {
    t.is(sizes.length, 1)
    t.is(sizes[0].value, '414px x 719px')
  },
)

test(
  macro,
  {
    sorting: 'NEW',
    type: 'BROWSER_WIDTH',
    range: 'LAST_6_MONTHS',
  },
  (t, sizes) => {
    t.is(sizes.length, 2)
    t.is(sizes[0].value, '414px')
  },
)

test(
  macro,
  {
    sorting: 'NEW',
    type: 'BROWSER_HEIGHT',
    range: 'LAST_6_MONTHS',
  },
  (t, sizes) => {
    t.is(sizes.length, 2)
    t.is(sizes[0].value, '719px')
  },
)

test(
  macro,
  {
    sorting: 'NEW',
    type: 'BROWSER_RESOLUTION',
    range: 'LAST_6_MONTHS',
  },
  (t, sizes) => {
    t.is(sizes.length, 2)
    t.is(sizes[0].value, '414px x 719px')
  },
)

test(
  macro,
  {
    sorting: 'TOP',
    type: 'SCREEN_WIDTH',
    range: 'LAST_6_MONTHS',
  },
  (t, sizes) => {
    t.is(sizes.length, 2)
    t.is(sizes[0].value, '414px')
  },
)

test(
  macro,
  {
    sorting: 'TOP',
    type: 'SCREEN_HEIGHT',
    range: 'LAST_6_MONTHS',
  },
  (t, sizes) => {
    t.is(sizes.length, 2)
    t.is(sizes[0].value, '896px')
  },
)

test(
  macro,
  {
    sorting: 'TOP',
    type: 'SCREEN_RESOLUTION',
    range: 'LAST_6_MONTHS',
  },
  (t, sizes) => {
    t.is(sizes.length, 2)
    t.is(sizes[0].value, '414px x 896px')
  },
)

test(
  macro,
  {
    sorting: 'RECENT',
    type: 'SCREEN_WIDTH',
    range: 'LAST_6_MONTHS',
  },
  (t, sizes) => {
    t.is(sizes.length, 14)
    t.is(sizes[0].value, '414px')
  },
)

test(
  macro,
  {
    sorting: 'RECENT',
    type: 'SCREEN_HEIGHT',
    range: 'LAST_6_MONTHS',
  },
  (t, sizes) => {
    t.is(sizes.length, 14)
    t.is(sizes[0].value, '896px')
  },
)

test(
  macro,
  {
    sorting: 'RECENT',
    type: 'SCREEN_RESOLUTION',
    range: 'LAST_6_MONTHS',
  },
  (t, sizes) => {
    t.is(sizes.length, 14)
    t.is(sizes[0].value, '414px x 896px')
  },
)

test(
  macro,
  {
    sorting: 'RECENT',
    type: 'SCREEN_RESOLUTION',
    range: 'LAST_6_MONTHS',
    limit: 1,
  },
  (t, sizes) => {
    t.is(sizes.length, 1)
    t.is(sizes[0].value, '414px x 896px')
  },
)

test(
  macro,
  {
    sorting: 'NEW',
    type: 'SCREEN_WIDTH',
    range: 'LAST_6_MONTHS',
  },
  (t, sizes) => {
    t.is(sizes.length, 2)
    t.is(sizes[0].value, '414px')
  },
)

test(
  macro,
  {
    sorting: 'NEW',
    type: 'SCREEN_HEIGHT',
    range: 'LAST_6_MONTHS',
  },
  (t, sizes) => {
    t.is(sizes.length, 2)
    t.is(sizes[0].value, '896px')
  },
)

test(
  macro,
  {
    sorting: 'NEW',
    type: 'SCREEN_RESOLUTION',
    range: 'LAST_6_MONTHS',
  },
  (t, sizes) => {
    t.is(sizes.length, 2)
    t.is(sizes[0].value, '414px x 896px')
  },
)
