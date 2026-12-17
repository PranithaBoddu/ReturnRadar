export function notFound(_req, res) {
  res.status(404).json({ success: false, message: 'Not found' })
}

export function errorHandler(error, _req, res, next) {
  if (res.headersSent) return next(error)
  if (error.code === 11000) return res.status(409).json({ success: false, message: 'Email already registered' })
  const status = [400, 413, 415].includes(error.status) ? error.status : 500
  res.status(status).json({ success: false, message: status === 500 ? 'Internal server error' : 'Invalid request' })
}
