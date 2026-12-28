import { schedule } from 'node-cron'
import crypto from 'node:crypto'

const generate = () => crypto.randomBytes(16).toString('hex')
let salt = generate()

const rotate = () => {
  salt = generate()
}

// Rotate at local midnight, including when the process wakes up late.
const task = schedule('0 0 * * *', rotate)
task.on('execution:missed', rotate)

export const job = { cancel: () => task.destroy() }

export default () => salt
