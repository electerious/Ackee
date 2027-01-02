import * as tokens from '../database/tokens.js'
import blockDemoMode from '../middlewares/block-demo-mode.js'
import { requireSession } from '../middlewares/require-auth.js'
import KnownError from '../utils/known-error.js'
import messages from '../utils/messages.js'
import pipe from '../utils/pipe.js'

const handleValidationError = (error) => {
  if (error.name === 'ValidationError') {
    throw new KnownError(messages(error.errors))
  }

  throw error
}

export default {
  Query: {
    token: pipe(requireSession, (parent, { id }) => {
      return tokens.get(id)
    }),
    tokens: pipe(requireSession, () => {
      return tokens.all()
    }),
  },
  Mutation: {
    createToken: pipe(requireSession, blockDemoMode, async (parent, { input }, { setHeaders }) => {
      const { token, secret } = await tokens.add(input).catch(handleValidationError)

      setHeaders.push({ key: 'cache-control', value: 'no-store' })

      return {
        payload: token,
        secret,
        success: true,
      }
    }),
    updateToken: pipe(requireSession, blockDemoMode, async (parent, { id, input }) => {
      const token = await tokens.update(id, input).catch(handleValidationError)

      if (token == null) {
        throw new KnownError('Unknown token')
      }

      return {
        payload: token,
        success: true,
      }
    }),
    deleteToken: pipe(requireSession, blockDemoMode, async (parent, { id }) => {
      await tokens.del(id)

      return {
        success: true,
      }
    }),
  },
}
