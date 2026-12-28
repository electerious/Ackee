import { schedule } from 'node-cron'
import crypto from 'node:crypto'

const generate = () => crypto.randomBytes(16).toString('hex')
let salt = generate()

// Generate a new salt at local midnight.
const task = schedule('0 0 * * *', () => {
  salt = generate()
})

export const job = { cancel: () => task.destroy() }

export default () => salt
