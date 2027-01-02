import crypto from 'node:crypto'

import * as sessions from '../database/sessions.js'
import { requireSession } from '../middlewares/require-auth.js'
import config from '../utils/config.js'
import { off as ignoreCookieOff, on as ignoreCookieOn } from '../utils/ignore-cookie.js'
import KnownError from '../utils/known-error.js'
import pipe from '../utils/pipe.js'

// Compare via fixed-length digests so the comparison runs in constant time
// and inputs of different lengths can't make timingSafeEqual throw
const safeEqual = (a, b) => {
  const hash = (value) =>
    crypto
      .createHash('sha256')
      .update(Buffer.from(String(value), 'utf16le'))
      .digest()

  return crypto.timingSafeEqual(hash(a), hash(b))
}

export default {
  Mutation: {
    createSession: async (parent, { input }, { setCookies }) => {
      const { username, password } = input

      if (config.username == null) throw new KnownError('Ackee username missing in environment')
      if (config.password == null) throw new KnownError('Ackee password missing in environment')

      const usernameMatches = safeEqual(username, config.username)
      const passwordMatches = safeEqual(password, config.password)

      if (!usernameMatches || !passwordMatches) throw new KnownError('Username or password incorrect')

      const entry = await sessions.add()

      // Set cookie to avoid reporting your own visits
      setCookies.push(ignoreCookieOn)

      return {
        success: true,
        payload: entry,
      }
    },
    deleteSession: pipe(requireSession, async (parent, { id }, { authentication, setCookies }) => {
      const { deletedCount } = await sessions.revoke(id, authentication.sessionId)

      if (deletedCount === 0) {
        throw new KnownError('Token invalid')
      }

      // Remove cookie to report your own visits, again
      setCookies.push(ignoreCookieOff)

      return {
        success: true,
      }
    }),
  },
}
