import Token from '../models/token.js'

export default async (connection) => {
  // The tokens collection now holds integration tokens. Remove only legacy login rows.
  await Token.deleteMany({ hash: { $exists: false } })

  try {
    await connection.db.dropCollection('permanenttokens')
  } catch (error) {
    // The collection is already absent on new installations and after the first upgrade.
    if (error.code !== 26) throw error
  }
}
