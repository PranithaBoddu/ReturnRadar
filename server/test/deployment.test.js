import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import test from 'node:test'
import request from 'supertest'
import { createApp } from '../src/app.js'
import { readConfig } from '../src/startup.js'

const env = {
  NODE_ENV: 'production',
  PORT: '10000',
  MONGODB_URI: 'mongodb://localhost/test',
  JWT_SECRET: 'x'.repeat(32),
  RENDER_EXTERNAL_URL: 'https://example.onrender.com/'
}
const config = readConfig(env)

test('Render defaults respect explicit origins and HTTPS validation', () => {
  assert.equal(config.port, 10000)
  assert.equal(config.origin, 'https://example.onrender.com')
  const CLIENT_URL = 'https://app.example.com'
  assert.equal(readConfig({ ...env, CLIENT_URL }).origin, CLIENT_URL)
  assert.throws(() => readConfig({ ...env, RENDER_EXTERNAL_URL: 'http://example.com' }))
  assert.throws(() => readConfig({ ...env, CLIENT_URL: 'http://example.com' }))
})

test('production keeps API errors separate from browser navigation', async () => {
  const app = createApp(config)
  assert.equal(app.get('trust proxy'), 1)
  const api = request(app)
  await api.get('/api/health').expect(200).expect('Content-Type', /json/)
  for (const path of ['/api', '/api/missing', '/api/auth/missing']) {
    await api.get(path).set('Accept', 'text/html').expect(404, { success: false, message: 'Not found' })
  }
  await api.post('/dashboard').expect(404)
  await api.get('/api/health').set('Origin', 'https://other.example').expect(403)
})

test('development leaves routing to Vite', async () => {
  const app = createApp(readConfig({ ...env, NODE_ENV: 'development' }))
  assert.equal(app.get('trust proxy'), false)
  await request(app).get('/dashboard').expect(404)
})

test('production serves the built SPA and JavaScript assets', {
  skip: !existsSync(new URL('../../client/dist/index.html', import.meta.url))
}, async () => {
  const api = request(createApp(config))
  const home = await api.get('/').expect(200).expect('Content-Type', /html/)
  await api.get('/dashboard').expect(200, home.text)
  await api.get('/products').expect(200, home.text)
  const script = home.text.match(/src="(\/assets\/[^"]+\.js)"/)
  assert.ok(script)
  await api.get(script[1]).expect(200).expect('Content-Type', /javascript/)
})
