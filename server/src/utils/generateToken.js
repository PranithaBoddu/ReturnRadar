import jwt from 'jsonwebtoken'

export const defaultLifetime = 86400

export function sessionCookies({ secret, production, lifetime = defaultLifetime }) {
  const options = { httpOnly: true, secure: production, sameSite: 'strict', path: '/' }

  return {
    issue(res, user) {
      const token = jwt.sign({}, secret, { subject: user.id, algorithm: 'HS256', expiresIn: lifetime })
      res.cookie('token', token, { ...options, maxAge: lifetime * 1000 })
    },
    clear(res) {
      res.clearCookie('token', options)
    }
  }
}
