import Product, { categories } from '../models/Product.js'
import { deadlineInfo, today, validDate } from '../utils/deadlineUtils.js'

const strings = ['name', 'platform', 'category', 'purchaseDate', 'orderId', 'notes']
const numbers = ['purchasePrice', 'returnPeriodDays', 'warrantyPeriodMonths']
const filters = {
  category: categories,
  returnStatus: ['Returned', 'Non-returnable', 'Safe', 'Expiring Soon', 'Expires Today', 'Expired'],
  warrantyStatus: ['No Warranty', 'Active', 'Expiring Soon', 'Expires Today', 'Expired'],
  sort: ['purchasePrice', '-purchasePrice', 'purchaseDate', '-purchaseDate', 'nearestDeadline']
}

function invalid() {
  throw Object.assign(new Error('Invalid product request'), { status: 400 })
}

function fields(body) {
  if (!body || Array.isArray(body) || !Object.keys(body).length) invalid()
  for (const [key, value] of Object.entries(body)) {
    if (strings.includes(key) ? typeof value !== 'string' : !numbers.includes(key) || !Number.isFinite(value)) invalid()
    if (key === 'purchaseDate' && !validDate(value)) invalid()
  }
  return body
}

function validateQuery(query) {
  for (const [key, value] of Object.entries(query)) {
    if (typeof value !== 'string' || !value.trim()) invalid()
    if (key === 'search' || key === 'platform') continue
    if (!Object.hasOwn(filters, key) || !filters[key].includes(value)) invalid()
  }
}

function matches(product, query) {
  const { search, category, platform, returnStatus, warrantyStatus } = query
  return (!search || [product.name, product.platform].some(s => s.toLowerCase().includes(search.trim().toLowerCase()))) &&
    (!platform || product.platform.toLowerCase() === platform.trim().toLowerCase()) &&
    (!category || product.category === category) &&
    (!returnStatus || product.returnStatus === returnStatus) &&
    (!warrantyStatus || product.warrantyStatus === warrantyStatus)
}

function present(doc, date = today()) {
  return { ...doc.toObject({ versionKey: false }), ...deadlineInfo(doc, date) }
}

function respond(res, doc, code = 200) {
  if (!doc) return res.status(404).json({ success: false, message: 'Product not found' })
  res.status(code).json({ success: true, product: present(doc) })
}

async function save(res, doc, code) {
  try {
    await doc.save()
    respond(res, doc, code)
  } catch (error) {
    if (error.name === 'ValidationError') invalid()
    if (error.name === 'VersionError') {
      return res.status(409).json({ success: false, message: 'Product changed. Reload and retry.' })
    }
    throw error
  }
}

const scope = req => ({ user: req.user._id, _id: req.params.id })

export function productController(Products = Product) {
  return {
    async create(req, res) {
      const doc = new Products({ ...fields(req.body), user: req.user._id })
      await save(res, doc, 201)
    },

    async list(req, res) {
      const query = req.query
      validateQuery(query)
      const docs = await Products.find({ user: req.user._id })
      const date = today()
      const products = docs.map(doc => present(doc, date)).filter(item => matches(item, query))
      const sort = query.sort || '-purchaseDate'
      const key = sort.replace(/^-/, '')
      const direction = sort.startsWith('-') ? -1 : 1
      products.sort((a, b) => {
        if (a[key] == null || b[key] == null) return Number(a[key] == null) - Number(b[key] == null)
        return direction * (a[key] - b[key])
      })
      res.json({ success: true, products })
    },

    async get(req, res) {
      respond(res, await Products.findOne(scope(req)))
    },

    async update(req, res) {
      const doc = await Products.findOne(scope(req))
      if (!doc) return respond(res, null)
      doc.set(fields(req.body))
      doc.$where = { user: req.user._id }
      await save(res, doc)
    },

    async remove(req, res) {
      respond(res, await Products.findOneAndDelete(scope(req)))
    },

    async markReturned(req, res) {
      if (req.body !== undefined && (Array.isArray(req.body) || Object.keys(req.body).length)) invalid()
      const filter = scope(req)
      const updated = await Products.findOneAndUpdate({ ...filter, isReturned: false },
        { $set: { isReturned: true, returnedAt: new Date() }, $inc: { __v: 1 } },
        { returnDocument: 'after' })
      respond(res, updated ?? await Products.findOne(filter))
    }
  }
}
