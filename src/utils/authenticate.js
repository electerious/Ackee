import * as sessions from '../database/sessions.js'
import * as tokens from '../database/tokens.js'
import KnownError from './known-error.js'
import { secretType } from './token-secret.js'

export default async (authorization, ttl) => {
  const [scheme, secret] = authorization?.split(' ', 2) ?? []

  if (scheme !== 'Bearer' || !secret) {
    return new KnownError('Token missing')
  }

  const type = secretType(secret)

  if (type === 'session') {
    const session = await sessions.authenticate(secret, ttl)

    return session == null ? new KnownError('Token invalid') : { type, sessionId: session._id }
  }

  if (type === 'token') {
    const token = await tokens.authenticate(secret)

    if (token != null) {
      return { type, permission: token.permission }
    }
  }

  return new KnownError('Token invalid')
}
