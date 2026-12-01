import crypto from 'node:crypto'

import * as tokens from '../database/tokens.js'
import config from '../utils/config.js'
import { off as ignoreCookieOff, on as ignoreCookieOn } from '../utils/ignore-cookie.js'
import KnownError from '../utils/known-error.js'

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

const response = (entry) => ({
  id: entry.id,
  created: entry.created,
  updated: entry.updated,
})

export default {
  Mutation: {
    createToken: async (parent, { input }, { setCookies }) => {
      const { username, password } = input

      if (config.username == null) throw new KnownError('Ackee username missing in environment')
      if (config.password == null) throw new KnownError('Ackee password missing in environment')

      const usernameMatches = safeEqual(username, config.username)
      const passwordMatches = safeEqual(password, config.password)

      if (!usernameMatches || !passwordMatches) throw new KnownError('Username or password incorrect')

      const entry = await tokens.add()

      // Set cookie to avoid reporting your own visits
      setCookies.push(ignoreCookieOn)

      return {
        success: true,
        payload: response(entry),
      }
    },
    deleteToken: async (parent, { id }, { setCookies }) => {
      await tokens.del(id)

      // Remove cookie to report your own visits, again
      setCookies.push(ignoreCookieOff)

      return {
        success: true,
      }
    },
  },
}
