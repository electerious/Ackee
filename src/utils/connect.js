import mongoose from 'mongoose'

import upgradeTokens from './upgrade-tokens.js'

const connect = (dbUrl) =>
  mongoose.connect(dbUrl, {
    connectTimeoutMS: 60000,
  })

export const connectForServer = async (dbUrl) => {
  const { connection } = await connect(dbUrl)
  await upgradeTokens(connection)
}

export default connect
