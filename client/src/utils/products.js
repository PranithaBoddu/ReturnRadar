export const categories = ['Electronics', 'Fashion', 'Home & Kitchen', 'Appliances',
  'Beauty', 'Sports', 'Books', 'Furniture', 'Other']
export const platforms = ['Amazon', 'Flipkart', 'Myntra', 'Ajio', 'Meesho', 'Croma',
  'Reliance Digital', 'Offline Store', 'Other']

export function platformOptions(stores) {
  const options = new Map()
  for (const name of [...platforms, ...stores]) {
    const key = name.toLowerCase()
    if (!options.has(key)) options.set(key, name)
  }
  return [...options.values()]
}

const currency = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' })
export const price = value => currency.format(value)
export const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' })
export const dateLabel = (date, timeZone = 'UTC') => date
  ? new Date(date).toLocaleDateString('en-IN', { dateStyle: 'medium', timeZone })
  : '—'

export function initialFields(product = {}) {
  return {
    name: product.name ?? '',
    category: product.category ?? '',
    platform: product.platform ?? '',
    purchasePrice: product.purchasePrice ?? '',
    purchaseDate: product.purchaseDate?.slice(0, 10) ?? today(),
    returnPeriodDays: product.returnPeriodDays ?? '',
    warrantyPeriodMonths: product.warrantyPeriodMonths ?? '',
    orderId: product.orderId ?? '',
    notes: product.notes ?? '',
  }
}

export function validateProduct(values) {
  const errors = {}
  const fields = initialFields(values)
  fields.name = fields.name.trim()
  fields.platform = fields.platform.trim()
  fields.orderId = fields.orderId.trim()
  if ([...fields.name].length < 2 || [...fields.name].length > 100)
    errors.name = 'Enter 2 to 100 characters.'
  if (!categories.includes(fields.category)) errors.category = 'Choose a category.'
  if (!fields.platform) errors.platform = 'Enter a store or platform.'
  if ([...fields.notes].length > 500) errors.notes = 'Use 500 characters or fewer.'

  const amount = Number(fields.purchasePrice)
  const paise = Math.round(amount * 100)
  if (fields.purchasePrice === '' || amount < 0 || !Number.isSafeInteger(paise) || paise / 100 !== amount)
    errors.purchasePrice = 'Enter a non-negative price with up to two decimal places.'
  fields.purchasePrice = amount

  const date = new Date(values.purchaseDate)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(values.purchaseDate) || !Number.isFinite(+date) ||
      !date.toISOString().startsWith(values.purchaseDate) || values.purchaseDate > today())
    errors.purchaseDate = 'Choose a valid purchase date up to today.'

  const preview = {}
  for (const key of ['returnPeriodDays', 'warrantyPeriodMonths']) {
    const period = Number(fields[key])
    if (fields[key] === '' || !Number.isSafeInteger(period) || period < 0) {
      errors[key] = 'Enter a whole number of zero or more.'
      continue
    }
    fields[key] = period
    if (errors.purchaseDate) continue
    if (!period) {
      preview[key] = key === 'returnPeriodDays' ? 'Non-returnable' : 'No Warranty'
      continue
    }
    const end = new Date(date)
    if (key === 'returnPeriodDays') end.setUTCDate(date.getUTCDate() + period)
    else {
      // Clamp to the final day of the target month, including leap years.
      end.setUTCMonth(date.getUTCMonth() + period + 1, 0)
      end.setUTCDate(Math.min(date.getUTCDate(), end.getUTCDate()))
    }
    if (!Number.isFinite(+end)) errors[key] = 'This period exceeds the calendar range.'
    else preview[key] = dateLabel(end)
  }
  return { fields, errors, preview }
}
