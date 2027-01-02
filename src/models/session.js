import mongoose from 'mongoose'

const schema = new mongoose.Schema({
  hash: {
    type: String,
    required: true,
    unique: true,
  },
  created: {
    type: Date,
    required: true,
    default: Date.now,
  },
  updated: {
    type: Date,
    required: true,
    default: Date.now,
  },
})

export default mongoose.model('Session', schema)
