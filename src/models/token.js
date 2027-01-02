import mongoose from 'mongoose'
import { randomUUID as uuid } from 'node:crypto'

import { READ_ONLY, READ_WRITE } from '../constants/token-permissions.js'

const schema = new mongoose.Schema({
  id: {
    type: String,
    required: true,
    unique: true,
    default: uuid,
  },
  hash: {
    type: String,
    required: true,
    unique: true,
    sparse: true,
  },
  permission: {
    type: String,
    required: true,
    enum: [READ_ONLY, READ_WRITE],
    default: READ_ONLY,
  },
  lastUsed: {
    type: Date,
    default: null,
  },
  title: {
    type: String,
    required: true,
    maxlength: 500,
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

export default mongoose.model('Token', schema)
