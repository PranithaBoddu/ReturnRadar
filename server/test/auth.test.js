import test from 'node:test'
import assert from 'node:assert/strict'
import request from 'supertest'
import { createApp } from '../src/app.js'
import jwt from 'jsonwebtoken'
import User from '../src/models/User.js'
import { readConfig, start } from '../src/startup.js'

const origin = 'http://localhost:5173'
const config = { origin, secret: 'a'.repeat(48), production: false }
const account = { name: 'Ada', email: 'Ada@example.com', password: 'strong-pass-123' }

function fixture(settings = config) {
  let saved
  const users = {
    async create(fields) {
      if (saved) throw Object.assign(new Error('duplicate'), { code: 11000 })
      const user = new User(fields)
      await user.validate()
      saved = user
      return user
    },
    async byEmail(email) { return saved?.email === email ? saved : null },
    async byId(id) { return saved?.id === id ? saved : null }
  }
  const api = request.agent(createApp(settings, users))
  const post = (route, body) => api.post('/api/auth/' + route).set('Origin', origin).send(body)
  return { api, post, saved: () => saved }
}

test('registration normalizes email, hashes passwords and sets a private session', async () => {
  const { api, post, saved } = fixture()
  const result = await post('register', { ...account, role: 'admin' }).expect(201)
  assert.deepEqual(result.body.user, { id: saved().id, name: 'Ada', email: 'ada@example.com' })
  assert.ok(saved().password.startsWith('$2'))
  assert.ok(await saved().matchesPassword(account.password))
  assert.equal(saved().toJSON().password, undefined)
  const cookie = result.headers['set-cookie'][0]
  assert.match(cookie, /HttpOnly/i)
  assert.match(cookie, /SameSite=Strict/i)
  assert.equal(result.headers['access-control-allow-credentials'], 'true')
  const me = await api.get('/api/auth/me').expect(200)
  assert.deepEqual(me.body.user, result.body.user)
  await post('register', { ...account, email: 'ada@example.com' }).expect(409)
  await post('logout', {}).expect(200)
  await api.get('/api/auth/me').expect(401)
  await post('login', account).expect(200)
  await api.get('/api/auth/me').expect(200)
})

test('invalid credentials give identical errors and forged sessions fail', async () => {
  const { api, post } = fixture()
  const unknown = await post('login', account).expect(401)
  await api.get('/api/auth/me').set('Cookie', 'token=bad').expect(401)
  await post('register', account).expect(201)
  const wrong = await post('login', { ...account, password: 'incorrect' }).expect(401)
  assert.deepEqual(unknown.body, wrong.body)
})

test('rejects hostile origins, malformed input and oversized bcrypt inputs', async () => {
  const { api, post, saved } = fixture()
  await api.post('/api/auth/register').set('Origin', 'https://other.example').send(account).expect(403)
  for (const fields of [{ email: { $ne: null } }, { name: ' ' }, { email: 'bad' },
    { password: 'short' }, { password: 'é'.repeat(37) }]) {
    await post('register', { ...account, ...fields }).expect(400)
  }
  await api.post('/api/auth/login').type('json').send('{').expect(400)
  assert.equal(saved(), undefined)
  await api.get('/api/health').expect(200, { success: true, message: 'ReturnRadar API is running' })
})

test('failed Mongo connection prevents listening and missing settings fail early', async () => {
  assert.throws(() => readConfig({}))
  let listened = false
  const env = { MONGODB_URI: 'mongodb://localhost/test', CLIENT_URL: origin, JWT_SECRET: config.secret }
  assert.throws(() => readConfig({ ...env, PORT: '65536' }))
  await assert.rejects(start(env, async () => { throw new Error('offline') },
    () => { listened = true }), /offline/)
  assert.equal(listened, false)
})

test('production sets Secure and database failures stay private', async () => {
  const users = {
    create: fields => new User(fields),
    byEmail() { throw new Error('private database details') }
  }
  const api = request(createApp({ ...config, production: true }, users))
  const result = await api.post('/api/auth/register').send(account).expect(201)
  assert.match(result.headers['set-cookie'][0], /; Secure/i)
  const failure = await api.post('/api/auth/login').send(account).expect(500)
  assert.doesNotMatch(failure.text, /private database details/)
})

test('repeated login attempts are limited', async () => {
  const { post } = fixture()
  for (let i = 0; i < 20; i++) await post('login', {}).expect(400)
  await post('login', {}).expect(429)
})

test('API and schema count trimmed Unicode names consistently', async () => {
  for (const size of [1, 2, 50, 51]) {
    const name = '  ' + '🚀'.repeat(size) + '  '
    const valid = size === 2 || size === 50
    const user = new User({ name })
    if (valid) await user.validate(['name'])
    else await assert.rejects(user.validate(['name']), error => Boolean(error.errors.name))
    const { post } = fixture()
    const result = await post('register', { ...account, name }).expect(valid ? 201 : 400)
    if (valid) assert.equal(result.body.user.name, name.trim())
  }
})

const env = { MONGODB_URI: 'mongodb://localhost/test', JWT_SECRET: config.secret, CLIENT_URL: origin }

test('expiry defaults to one day and rejects invalid durations at startup', () => {
  assert.equal(readConfig(env).lifetime, 86400)
  for (const [value, seconds] of [['90', 90], ['5s', 5], ['2h', 7200], ['7d', 604800]]) {
    assert.equal(readConfig({ ...env, JWT_EXPIRES_IN: value }).lifetime, seconds)
  }
  for (const value of ['', '0', '0m', '-5', '1.5h', '3ms', '1h junk', '999999999999999d']) {
    assert.throws(() => readConfig({ ...env, JWT_EXPIRES_IN: value }), /JWT_EXPIRES_IN/)
  }
})

test('registration and login cookies match JWT lifetime and expired tokens fail', async () => {
  const settings = readConfig({ ...env, JWT_EXPIRES_IN: '15m' })
  const { post, saved } = fixture(settings)
  for (const route of ['register', 'login']) {
    const response = await post(route, account)
    const cookie = response.headers['set-cookie'][0]
    const token = cookie.match(/^token=([^;]+)/)[1]
    const claims = jwt.verify(token, settings.secret)
    assert.equal(claims.exp - claims.iat, 900)
    assert.match(cookie, /Max-Age=900;/)
  }
  const expired = jwt.sign({}, settings.secret, { subject: saved().id, expiresIn: -1 })
  const api = request(createApp(settings, { byId: async () => saved() }))
  await api.get('/api/auth/me').set('Cookie', 'token=' + expired).expect(401)
})
