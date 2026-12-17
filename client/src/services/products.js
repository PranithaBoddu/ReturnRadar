import api from './api'

const path = id => '/products/' + id

export async function listProducts(params, signal) {
  const { data } = await api.get('/products', { params, signal })
  if (!Array.isArray(data.products)) throw new Error('Invalid product list')
  return data.products
}

export async function getProduct(id, signal) {
  const { data } = await api.get(path(id), { signal })
  if (!data.product) throw new Error('Invalid product response')
  return data.product
}

export const createProduct = fields => api.post('/products', fields)
export const updateProduct = (id, fields) => api.patch(path(id), fields)
export const deleteProduct = id => api.delete(path(id))
export const returnProduct = id => api.patch(path(id) + '/return')
