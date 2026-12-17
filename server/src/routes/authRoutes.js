import { Router } from 'express'
import { body, validationResult } from 'express-validator'
import { rateLimit } from 'express-rate-limit'
import { authController } from '../controllers/authController.js'
import { requireUser } from '../middleware/auth.js'
import { validName } from '../models/User.js'

export function authRouter(config, users) {
  const router = Router()
  const controller = authController(config, users)
  const limit = rateLimit({
    windowMs: 15 * 60 * 1000, limit: 20,
    message: { success: false, message: 'Too many attempts' }
  })
  const credentials = [
    limit,
    body('email').isString().bail().trim().isLength({ max: 254 }).isEmail().toLowerCase(),
    body('password').isString().bail().isLength({ min: 8 }).isByteLength({ max: 72 }),
    (req, res, next) => {
      if (!validationResult(req).isEmpty()) {
        return res.status(400).json({ success: false, message: 'Invalid account details' })
      }
      next()
    }
  ]

  router.post('/register',
    body('name').isString().bail().trim().custom(validName),
    credentials, controller.register)
  router.post('/login', credentials, controller.login)
  router.get('/me', requireUser(config, users), controller.me)
  router.post('/logout', controller.logout)
  return router
}
