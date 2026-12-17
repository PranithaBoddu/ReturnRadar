import mongoose from 'mongoose'
import bcrypt from 'bcrypt'

export function validName(name) {
  const length = Array.from(name.trim()).length
  return length >= 2 && length <= 50
}

const schema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, validate: validName },
  email: { type: String, required: true, trim: true, lowercase: true, unique: true, maxlength: 254 },
  password: { type: String, required: true, select: false, match: /^\$2[ab]\$\d{2}\$[./A-Za-z0-9]{53}$/ }
}, {
  timestamps: true,
  toJSON: { transform(_doc, obj) { delete obj.password } }
})

schema.methods.matchesPassword = function (password) {
  return bcrypt.compare(password, this.password)
}

const User = mongoose.model('User', schema)
export default User

// Registration hashes the password before handing it to the store.
export const userStore = {
  create: fields => User.create(fields),
  byEmail: email => User.findOne({ email }).select('+password'),
  byId: id => User.findById(id)
}
