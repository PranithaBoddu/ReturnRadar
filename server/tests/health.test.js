import test from 'node:test'
import request from 'supertest'
import app from '../src/app.js'

test('GET /api/health reports a running API', async () => {
  await request(app)
    .get('/api/health')
    .expect('Content-Type', /json/)
    .expect(200, { success: true, message: 'ReturnRadar API is running' })
})
