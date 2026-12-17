import { defaultLifetime } from './utils/generateToken.js'

function parseLifetime(value) {
  if (value === undefined) return defaultLifetime
  const match = /^([1-9]\d*)([smhd]?)$/.exec(value)
  if (!match) throw new Error('Invalid JWT_EXPIRES_IN')
  const units = { '': 1, s: 1, m: 60, h: 3600, d: 86400 }
  const seconds = Number(match[1]) * units[match[2]]
  if (!Number.isSafeInteger(seconds) || seconds > 2147483647) throw new Error('Invalid JWT_EXPIRES_IN')
  return seconds
}

export function readConfig(env) {
  const lifetime = parseLifetime(env.JWT_EXPIRES_IN)
  const port = Number(env.PORT || 5000)
  const production = env.NODE_ENV === 'production'
  const uri = env.MONGODB_URI
  const secret = env.JWT_SECRET
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Invalid PORT')
  if (!/^mongodb(\+srv)?:\/\/.+/.test(uri)) throw new Error('Invalid MONGODB_URI')
  if (!secret || secret.trim().length < 32) throw new Error('Invalid JWT_SECRET')
  const url = new URL(env.CLIENT_URL || (production ? env.RENDER_EXTERNAL_URL : 'http://localhost:5173'))
  if (!['http:', 'https:'].includes(url.protocol) || (production && url.protocol !== 'https:') ||
      url.username || url.password || url.pathname !== '/' || url.search || url.hash) {
    throw new Error('Invalid CLIENT_URL')
  }
  return { lifetime, port, production, uri, secret, origin: url.origin }
}

export async function start(env, connect, listen) {
  const { uri, port, ...config } = readConfig(env)
  await connect(uri)
  return listen(config, port)
}
