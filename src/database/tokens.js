import Token from '../models/token.js'
import sortByProperty from '../utils/sort-by-property.js'
import { createSecret, hashSecret } from '../utils/token-secret.js'

const metadata = (entry) => ({
  id: entry.id,
  title: entry.title,
  permission: entry.permission,
  created: entry.created,
  updated: entry.updated,
  lastUsed: entry.lastUsed,
})

export const add = async ({ title, permission }) => {
  const secret = createSecret('token')
  const entry = await Token.create({ title, permission, hash: hashSecret(secret) })

  return { token: metadata(entry), secret }
}

export const all = async () => {
  const entries = await Token.find({})
  return entries.map(metadata).toSorted(sortByProperty('title'))
}

export const get = async (id) => {
  const entry = await Token.findOne({ id })
  return entry == null ? entry : metadata(entry)
}

export const update = async (id, { title }) => {
  const entry = await Token.findOneAndUpdate(
    { id },
    { $set: { title, updated: Date.now() } },
    { returnDocument: 'after', runValidators: true },
  )

  return entry == null ? entry : metadata(entry)
}

export const del = (id) => Token.findOneAndDelete({ id })

export const authenticate = (secret) =>
  Token.findOneAndUpdate({ hash: hashSecret(secret) }, { $max: { lastUsed: new Date() } }).select('permission')
