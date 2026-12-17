import jwt from 'jsonwebtoken'
import cors from 'cors'
import cookieParser from 'cookie-parser'

export function browserPolicy(origin) {
  return [
    (req, res, next) => {
      const source = req.get('Origin')
      if (source !== undefined && source !== origin) {
        return res.status(403).json({ success: false, message: 'Origin denied' })
      }
      next()
    },
    cors({ origin, credentials: true }),
    cookieParser()
  ]
}

export function requireUser({ secret }, users) {
  const deny = res => res.status(401).json({ success: false, message: 'Authentication required' })

  return async function protect(req, res, next) {
    let payload
    try {
      payload = jwt.verify(req.cookies.token, secret, { algorithms: ['HS256'] })
    } catch {
      return deny(res)
    }
    if (!/^[a-f0-9]{24}$/.test(payload.sub)) return deny(res)
    req.user = await users.byId(payload.sub)
    if (!req.user) return deny(res)
    next()
  }
}
