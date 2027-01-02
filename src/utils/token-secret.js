import { createHash, randomBytes } from 'node:crypto'

export const secretType = (secret) => /^(session|token)_[A-Za-z0-9_-]{43}$/.exec(secret)?.[1]

export const createSecret = (prefix) => `${prefix}_${randomBytes(32).toString('base64url')}`
export const hashSecret = (secret) => createHash('sha256').update(secret).digest('hex')
