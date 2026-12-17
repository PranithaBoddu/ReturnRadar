const milestones = { return: [0, 1, 3], warranty: [0, 1, 3, 7, 30] }

export function notifications(events) {
  const unique = new Map()
  for (const { product, type, date, days } of events) {
    const threshold = milestones[type].find(limit => days <= limit)
    if (threshold === undefined) continue
    const id = [product._id, type, date.slice(0, 10), threshold].join(':')
    const when = days === 0 ? 'today' : days === 1 ? 'tomorrow' : 'in ' + days + ' days'
    const action = type === 'return' ? 'return window closes' : 'warranty expires'
    unique.set(id, { id, product, message: 'Your ' + product.name + ' ' + action + ' ' + when + '.' })
  }
  return [...unique.values()]
}

export const readKey = userId => 'returnradar:read:' + userId

export function loadRead(userId, storage) {
  try {
    const ids = JSON.parse((storage ?? window.localStorage).getItem(readKey(userId)))
    if (Array.isArray(ids)) return new Set(ids.filter(id => typeof id === 'string'))
  } catch {
    // Private browsing or damaged storage should not block the application.
  }
  return new Set()
}

export function saveRead(userId, ids, storage) {
  try {
    (storage ?? window.localStorage).setItem(readKey(userId), JSON.stringify([...ids]))
  } catch {
    // Read state remains available in memory for this session.
  }
}
