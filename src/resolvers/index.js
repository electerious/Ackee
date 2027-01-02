import { mergeResolvers } from '@graphql-tools/merge'

import actions from './actions.js'
import domainStatistics from './domain-statistics.js'
import domains from './domains.js'
import eventStatistics from './event-statistics.js'
import events from './events.js'
import facts from './facts.js'
import records from './records.js'
import sessions from './sessions.js'
import tokens from './tokens.js'

export default mergeResolvers([
  sessions,
  tokens,
  records,
  domains,
  events,
  actions,
  facts,
  domainStatistics,
  eventStatistics,
])
