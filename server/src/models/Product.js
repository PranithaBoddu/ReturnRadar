import mongoose from 'mongoose'
import { deadlines, today } from '../utils/deadlineUtils.js'

export const categories = ['Electronics', 'Fashion', 'Home & Kitchen', 'Appliances',
  'Beauty', 'Sports', 'Books', 'Furniture', 'Other']

const period = { type: Number, required: true, min: 0, validate: Number.isSafeInteger }
const schema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, immutable: true, index: true },
  name: { type: String, required: true, trim: true, validate: value => {
    const length = Array.from(value).length
    return length >= 2 && length <= 100
  } },
  category: { type: String, required: true, enum: categories },
  platform: { type: String, required: true, trim: true },
  purchasePrice: { type: Number, required: true, min: 0,
    validate: price => Number.isSafeInteger(Math.round(price * 100)) && Math.round(price * 100) / 100 === price },
  purchaseDate: { type: Date, required: true, validate: date => date <= today() && date % 86400000 === 0 },
  returnPeriodDays: { ...period },
  warrantyPeriodMonths: { ...period },
  returnDeadline: Date,
  warrantyExpiry: Date,
  orderId: { type: String, trim: true },
  notes: { type: String, validate: value => Array.from(value).length <= 500 },
  isReturned: { type: Boolean, default: false },
  returnedAt: { type: Date, default: null }
}, { timestamps: true, optimisticConcurrency: true })

schema.pre('validate', function () {
  if (this.purchaseDate) {
    this.set(deadlines(this.purchaseDate, this.returnPeriodDays, this.warrantyPeriodMonths))
  }
})

export default mongoose.model('Product', schema)
