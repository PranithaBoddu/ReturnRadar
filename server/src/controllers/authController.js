import bcrypt from 'bcrypt'
import { sessionCookies } from '../utils/generateToken.js'

function publicUser({ id, name, email }) {
  return { success: true, user: { id, name, email } }
}

export function authController(config, users) {
  const session = sessionCookies(config)

  async function register(req, res) {
    const { name, email, password } = req.body
    const user = await users.create({ name, email, password: await bcrypt.hash(password, 12) })
    session.issue(res, user)
    res.status(201).json(publicUser(user))
  }

  async function login(req, res) {
    const { email, password } = req.body
    const user = await users.byEmail(email)
    const valid = user ? await user.matchesPassword(password) : false
    if (!user) await bcrypt.hash(password, 12)
    if (!valid) return res.status(401).json({ success: false, message: 'Invalid email or password' })
    session.issue(res, user)
    res.json(publicUser(user))
  }

  function me(req, res) {
    res.json(publicUser(req.user))
  }

  function logout(_req, res) {
    session.clear(res)
    res.json({ success: true })
  }

  return { register, login, me, logout }
}
