import test from 'node:test'
import assert from 'node:assert/strict'
import request from 'supertest'
import jwt from 'jsonwebtoken'
import { createApp } from '../src/app.js'
import Product from '../src/models/Product.js'
import { today, deadlines, deadlineInfo } from '../src/utils/deadlineUtils.js'

const base = '/api/products'
const item = {
  name: '  Phone  ', platform: '  Local Shop ', category: 'Electronics',
  purchasePrice: 120.99, purchaseDate: '2024-01-31', returnPeriodDays: 3, warrantyPeriodMonths: 1
}
const now = new Date('2024-02-01T18:30:00Z')

function fixture(t) {
  t.mock.timers.enable({ apis: ['Date'], now: now.getTime() })
  const rows = new Map()
  const find = filter => [...rows.values()].filter(doc =>
    Object.entries(filter).every(([key, value]) => String(doc[key]) === String(value)))
  class MemoryProduct extends Product {
    async save() {
      await this.validate()
      rows.set(this.id, this.toObject())
      return this
    }
    static find(filter) { return find(filter).map(row => new MemoryProduct(row)) }
    static findOne(filter) { return this.find(filter)[0] }
    static findOneAndDelete(filter) {
      const doc = this.findOne(filter)
      if (doc) rows.delete(doc.id)
      return doc
    }
    static findOneAndUpdate(filter, update) {
      const row = find(filter)[0]
      if (row) return new MemoryProduct(Object.assign(row, update.$set))
    }
  }
  const config = { origin: 'http://localhost:5173', secret: 't'.repeat(48) }
  const api = request(createApp(config, { byId: id => ({ _id: id }) }, MemoryProduct))
  const client = subject => (method, path = '') => api[method](base + path)
    .set('Cookie', 'token=' + jwt.sign({ sub: subject }, config.secret))
  const own = client('a'.repeat(24))
  const create = async (changes = {}) =>
    (await own('post').send({ ...item, ...changes }).expect(201)).body.product
  return { own, other: client('b'.repeat(24)), create, api }
}

test('Kolkata midnight, month ends, leap year and zero periods', () => {
  assert.deepEqual(today(now), new Date('2024-02-02'))
  assert.deepEqual(today(new Date(+now - 1)), new Date('2024-02-01'))
  for (const [start, months, end] of [['2024-01-31', 1, '2024-02-29'],
    ['2024-02-29', 12, '2025-02-28'], ['2023-12-31', 2, '2024-02-29'],
    ['2023-03-31', 1, '2023-04-30']]) {
    assert.deepEqual(deadlines(new Date(start), 0, months).warrantyExpiry, new Date(end))
  }
  assert.deepEqual(deadlines(now, 0, 0), { returnDeadline: null, warrantyExpiry: null })
  assert.deepEqual(deadlines(new Date('2024-02-28'), 2, 0).returnDeadline, new Date('2024-03-01'))
})

test('status thresholds include today and exclude expired deadlines', () => {
  for (const [days, returns, warranty] of [[-1, 'Expired', 'Expired'], [0, 'Expires Today', 'Expires Today'],
    [1, 'Expiring Soon', 'Expiring Soon'], [3, 'Expiring Soon', 'Expiring Soon'],
    [4, 'Safe', 'Expiring Soon'], [30, 'Safe', 'Expiring Soon'], [31, 'Safe', 'Active']]) {
    const end = new Date(+now + days * 86400000)
    const info = deadlineInfo({ returnDeadline: end, warrantyExpiry: end }, now)
    assert.equal(info.returnStatus, returns)
    assert.equal(info.warrantyStatus, warranty)
    assert.equal(info.nearestDeadline, days < 0 ? null : end)
  }
})

test('CRUD persists computed deadlines and recalculates edits', async t => {
  const { create, own } = fixture(t)
  const product = await create({ notes: 'gift', orderId: '42' })
  const path = '/' + product._id
  assert.equal(product.name, 'Phone')
  assert.equal(product.platform, 'Local Shop')
  assert.equal(product.returnDaysRemaining, 1)
  assert.equal(product.warrantyExpiry, '2024-02-29T00:00:00.000Z')
  await own('patch', path).send({ purchaseDate: '2024-02-01', returnPeriodDays: 5 }).expect(200)
  const result = (await own('get', path).expect(200)).body.product
  assert.equal(result.returnDeadline, '2024-02-06T00:00:00.000Z')
  assert.equal(result.warrantyExpiry, '2024-03-01T00:00:00.000Z')
  const zero = (await own('patch', path).send({ returnPeriodDays: 0, warrantyPeriodMonths: 0 }).expect(200)).body.product
  assert.equal(zero.returnStatus, 'Non-returnable')
  assert.equal(zero.warrantyStatus, 'No Warranty')
  assert.equal(zero.nearestDeadline, null)
  await own('delete', path).expect(200)
  await own('get', path).expect(404)
})

test('rejects bad types, values, IDs, protected fields and malformed queries', async t => {
  const { create, own } = fixture(t)
  const path = '/' + (await create())._id
  for (const change of [{ name: ' a ' }, { name: 'x'.repeat(101) }, { platform: ' ' },
    { category: 'Invalid' }, { purchasePrice: -1 }, { purchasePrice: 1.001 }, { purchasePrice: '1' },
    { purchaseDate: '2024-02-03' }, { purchaseDate: '2023-02-29' }, { returnPeriodDays: -1 },
    { warrantyPeriodMonths: 1.2 }, { notes: 'a'.repeat(501) }, { orderId: {} }, { user: 'b'.repeat(24) },
    { isReturned: true }, { returnedAt: null }, { returnDeadline: null }, { warrantyExpiry: null },
    { $set: { name: 'bad' } }]) {
    await own('post').send({ ...item, ...change }).expect(400)
    await own('patch', path).send(change).expect(400)
  }
  await own('post').send({ name: 'Only' }).expect(400)
  await own('get', '/bad').expect(400)
  await own('get').query({ sort: 'unknown' }).expect(400)
  await own('get').query({ category: ['Other', 'Books'] }).expect(400)
})

test('origin and JWT checks and owner isolation on every operation', async t => {
  const { create, api, other } = fixture(t)
  const path = '/' + (await create())._id
  await api.post(base).set('Origin', 'https://other.example').send(item).expect(403)
  for (const [method, suffix] of [['get', path], ['patch', path], ['delete', path], ['patch', path + '/return']]) {
    await api[method](base + suffix).expect(401)
    await other(method, suffix).expect(404)
  }
  await api.get(base).expect(401)
  await api.post(base).send(item).expect(401)
  assert.deepEqual((await other('get').expect(200)).body.products, [])
})

test('return preserves first timestamp and removes active deadlines', async t => {
  const { create, own } = fixture(t)
  const path = '/' + (await create())._id + '/return'
  await own('patch', path).send({ returnedAt: null }).expect(400)
  const first = (await own('patch', path).expect(200)).body.product
  t.mock.timers.tick(86400000)
  const second = (await own('patch', path).expect(200)).body.product
  assert.equal(first.returnedAt, now.toISOString())
  assert.equal(second.returnedAt, first.returnedAt)
  assert.equal(second.returnStatus, 'Returned')
  assert.equal(second.warrantyStatus, 'No Warranty')
  assert.equal(second.warrantyDaysRemaining, null)
  assert.equal(second.returnDaysRemaining, null)
  assert.equal(second.nearestDeadline, null)
})

test('literal search, combined filters and sorting with unavailable dates last', async t => {
  const { create, own } = fixture(t)
  await create()
  await create({ name: 'Desk', platform: 'Market', category: 'Furniture', purchasePrice: 300,
    purchaseDate: '2024-02-02', returnPeriodDays: 0, warrantyPeriodMonths: 0 })
  await create({ name: 'Book', purchasePrice: 20, purchaseDate: '2024-01-02', returnPeriodDays: 1 })
  const names = async query => (await own('get').query(query).expect(200)).body.products.map(p => p.name)
  assert.deepEqual(await names({ search: 'HON' }), ['Phone'])
  assert.deepEqual(await names({ search: 'market' }), ['Desk'])
  assert.deepEqual(await names({ search: '.*' }), [])
  assert.deepEqual(await names({ platform: 'local shop', category: 'Electronics',
    returnStatus: 'Expired', warrantyStatus: 'Expires Today' }), ['Book'])
  assert.deepEqual(await names({ sort: '-purchasePrice' }), ['Desk', 'Phone', 'Book'])
  assert.deepEqual(await names({ sort: 'purchaseDate' }), ['Book', 'Phone', 'Desk'])
  assert.deepEqual(await names({ sort: 'nearestDeadline' }), ['Book', 'Phone', 'Desk'])
})
