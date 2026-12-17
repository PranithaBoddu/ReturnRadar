import mongoose from 'mongoose'
import User from '../models/User.js'

export async function connectMongo(uri) {
  await mongoose.connect(uri)
  await User.init()
}
