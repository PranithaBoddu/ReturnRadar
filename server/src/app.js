import express from 'express'
import helmet from 'helmet'
import { fileURLToPath } from 'node:url'
import { browserPolicy } from './middleware/auth.js'
import { userStore } from './models/User.js'
import { authRouter } from './routes/authRoutes.js'
import { productRouter } from './routes/productRoutes.js'
import { errorHandler, notFound } from './middleware/errorHandler.js'

const clientDist = fileURLToPath(new URL('../../client/dist/', import.meta.url))

export function createApp(config, users = userStore, products) {
  const app = express()
  if (config.production) app.set('trust proxy', 1)
  app.use(helmet())
  app.use(browserPolicy(config.origin))
  app.use(express.json({ limit: '16kb' }))

  app.get('/api/health', (_req, res) => {
    res.json({ success: true, message: 'ReturnRadar API is running' })
  })
  if (config.secret) {
    app.use('/api/auth', authRouter(config, users))
    app.use('/api/products', productRouter(config, users, products))
  }

  app.use('/api', notFound)
  if (config.production) {
    app.use(express.static(clientDist))
    app.get('/{*path}', (_req, res) => {
      res.sendFile('index.html', { root: clientDist })
    })
  }
  app.use(notFound)
  app.use(errorHandler)
  return app
}

export default createApp({ origin: process.env.CLIENT_URL || 'http://localhost:5173' })
