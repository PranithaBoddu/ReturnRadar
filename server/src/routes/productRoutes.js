import { Router } from 'express'
import { requireUser } from '../middleware/auth.js'
import { productController } from '../controllers/productController.js'

export function productRouter(config, users, products) {
  const router = Router()
  const controller = productController(products)
  router.use(requireUser(config, users))
  router.param('id', (req, res, next, id) => {
    if (!/^[a-f\d]{24}$/i.test(id)) return next({ status: 400 })
    next()
  })
  router.route('/').post(controller.create).get(controller.list)
  router.route('/:id').get(controller.get).patch(controller.update).delete(controller.remove)
  router.patch('/:id/return', controller.markReturned)
  return router
}
