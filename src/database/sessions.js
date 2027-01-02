import Session from '../models/session.js'
import { createSecret, hashSecret } from '../utils/token-secret.js'

export const add = async () => {
  const secret = createSecret('session')
  const entry = await Session.create({ hash: hashSecret(secret) })

  return {
    id: secret,
    created: entry.created,
    updated: entry.updated,
  }
}

export const authenticate = (secret, ttl) => {
  const now = new Date()
  const cutoff = new Date(now.getTime() - ttl)

  return Number.isFinite(cutoff.getTime())
    ? Session.findOneAndUpdate(
        { hash: hashSecret(secret), updated: { $gte: cutoff } },
        { $max: { updated: now } },
      ).select('_id')
    : null
}

export const revoke = (secret, sessionId) => {
  return Session.deleteOne({ _id: sessionId, hash: hashSecret(secret) })
}
