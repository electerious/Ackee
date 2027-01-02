import { mergeTypeDefs } from '@graphql-tools/merge'

import actions from './actions.js'
import domainStatistics from './domain-statistics.js'
import domains from './domains.js'
import eventStatistics from './event-statistics.js'
import events from './events.js'
import facts from './facts.js'
import miscellaneous from './miscellaneous.js'
import records from './records.js'
import sessions from './sessions.js'
import tokens from './tokens.js'

export default mergeTypeDefs(
  [sessions, tokens, records, domains, events, actions, facts, miscellaneous, domainStatistics, eventStatistics],
  { all: true },
)
