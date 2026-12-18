import test from 'node:test'
import assert from 'node:assert/strict'
import { dashboard, money, greeting, nextMidnight } from './src/utils/dashboardUtils.js'
import { notifications, saveRead, loadRead } from './src/utils/notificationUtils.js'
import { platformOptions, platforms } from './src/utils/products.js'

test('platform filters keep suggested capitalization and ignore case duplicates', () => {
  const options = platformOptions(['amazon', 'AMAZON', 'Amazon', 'reliance digital'])
  assert.deepEqual(options, platforms)
  assert.deepEqual(options.filter(name => name.toLowerCase() === 'amazon'), ['Amazon'])
})

test('platform filters keep distinct custom stores and their first spelling', () => {
  const options = platformOptions(['ShopLocal', 'shoplocal', 'My Market', 'SHOPLOCAL'])
  assert.deepEqual(options, [...platforms, 'ShopLocal', 'My Market'])
})

function item(id, returns = null, warranty = null) {
  return {
    _id: String(id), name: 'Item', platform: 'Store', purchasePrice: 0.1,
    createdAt: new Date(id * 1000).toISOString(),
    returnDeadline: returns === null ? null : '2026-01-01',
    warrantyExpiry: warranty === null ? null : '2026-01-01',
    returnDaysRemaining: returns, warrantyDaysRemaining: warranty,
  }
}

test('empty account', () => {
  const stats = dashboard([])
  assert.equal(stats.count, 0)
  assert.equal(stats.total, 0)
  assert.deepEqual(notifications(stats.events), [])
})

test('integer paise and case-insensitive platforms', () => {
  const stats = dashboard([item(1), { ...item(2), platform: 'STORE', purchasePrice: 0.2 }])
  assert.equal(stats.total, 30)
  assert.deepEqual(stats.platforms, [{ name: 'Store', amount: 30 }])
  assert.equal(money(12345600), '₹1,23,456')
})

test('returned purchases count only in inventory and recent history', () => {
  const stats = dashboard([{ ...item(1, 0, 2), isReturned: true }])
  assert.equal(stats.count, 1)
  assert.equal(stats.owned, 0)
  assert.equal(stats.total, 0)
  assert.equal(stats.warranties, 0)
  assert.deepEqual(stats.events, [])
  assert.deepEqual(stats.platforms, [])
  assert.equal(stats.recent.length, 1)
})

test('zero periods and expired deadlines', () => {
  const stats = dashboard([{ ...item(1), returnPeriodDays: 0, warrantyPeriodMonths: 0 }, item(2, -1, -1)])
  assert.equal(stats.returns, 0)
  assert.equal(stats.warranties, 0)
  assert.deepEqual(stats.events, [])
})

test('today, inclusive cutoffs, separate events and urgency ordering', () => {
  const stats = dashboard([item(1, 7, 31), item(2, 0, 30), item(3, 3, 0), item(4, 8, 1)])
  assert.equal(stats.returns, 2)
  assert.equal(stats.today, 1)
  assert.equal(stats.warranties, 4)
  assert.equal(stats.expiring, 3)
  assert.deepEqual(stats.events.map(e => e.days), [0, 0, 1, 3, 7, 30])
  const alerts = notifications(stats.events)
  assert.equal(alerts.length, 5)
  assert.match(alerts[0].message, /today/)
  assert.match(alerts[2].message, /tomorrow/)
})

test('deduplication and reminder milestones', () => {
  const events = dashboard([item(1, 3, 3)]).events
  assert.equal(notifications([...events, ...events]).length, 2)
  const id = days => notifications([{ ...events[0], days }])[0].id
  assert.equal(id(3), id(2))
  assert.notEqual(id(2), id(1))
  assert.notEqual(id(1), id(0))
  assert.notEqual(id(3), notifications([{ ...events[0], date: '2026-02-01' }])[0].id)
})

test('read state is scoped by account and contains identifiers only', () => {
  const data = new Map()
  const storage = { setItem: (k, v) => data.set(k, v), getItem: k => data.get(k) }
  const ids = new Set(notifications(dashboard([item(1, 1)]).events).map(a => a.id))
  saveRead('a', ids, storage)
  assert.deepEqual(loadRead('a', storage), ids)
  assert.deepEqual(loadRead('b', storage), new Set())
  assert.deepEqual([...data.values()], ['["1:return:2026-01-01:1"]'])
})

test('five most recent by creation time', () => {
  assert.deepEqual(dashboard([2, 4, 1, 6, 5, 3].map(n => item(n))).recent.map(p => p._id), ['6', '5', '4', '3', '2'])
})

test('Kolkata greeting and midnight rollover', () => {
  assert.equal(greeting(new Date('2026-01-01T06:30:00Z')), 'Good afternoon')
  assert.equal(greeting(new Date('2026-01-01T11:30:00Z')), 'Good evening')
  assert.equal(greeting(new Date('2026-01-01T18:30:00Z')), 'Good morning')
  assert.equal(nextMidnight(Date.parse('2026-01-01T18:29:59Z')), 1000)
})
