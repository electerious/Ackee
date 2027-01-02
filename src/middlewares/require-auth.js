import { READ_WRITE } from '../constants/token-permissions.js'
import KnownError from '../utils/known-error.js'

const assertAuthenticated = (authentication) => {
  if (authentication?.type == null) {
    throw authentication ?? new KnownError('Token missing')
  }
}

export default (parent, args, { authentication }) => {
  assertAuthenticated(authentication)
}

export const requireSession = (parent, args, { authentication }) => {
  assertAuthenticated(authentication)

  if (authentication.type !== 'session') {
    throw new KnownError('Login session required')
  }
}

export const requireWrite = (parent, args, { authentication }) => {
  assertAuthenticated(authentication)

  const { type, permission } = authentication

  if (type !== 'session' && permission !== READ_WRITE) {
    throw new KnownError('Write permission required')
  }
}
