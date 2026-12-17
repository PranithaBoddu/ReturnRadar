const hour = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', hourCycle: 'h23' })

export function greeting(now = new Date()) {
  const time = Number(hour.format(now))
  return time < 12 ? 'Good morning' : time < 17 ? 'Good afternoon' : 'Good evening'
}

export function nextMidnight(now = Date.now()) {
  const day = 86400000
  return day - (now + 330 * 60000) % day // Kolkata is UTC+05:30 year-round.
}

const inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0 })
export const money = paise => inr.format(paise / 100)

function valid(date, days) {
  return !!date && Number.isInteger(days) && days >= 0
}

export function dashboard(products) {
  const platforms = new Map()
  const events = []
  let owned = 0
  let total = 0
  let warranties = 0
  for (const product of products) {
    if (product.isReturned) continue
    owned++
    const paise = Math.round(product.purchasePrice * 100)
    total += paise
    const name = product.platform.trim()
    const key = name.toLowerCase()
    const group = platforms.get(key) ?? { name, amount: 0 }
    group.amount += paise
    platforms.set(key, group)

    const { returnDeadline, returnDaysRemaining, warrantyExpiry, warrantyDaysRemaining } = product
    if (valid(returnDeadline, returnDaysRemaining) && returnDaysRemaining <= 7)
      events.push({ product, type: 'return', date: returnDeadline, days: returnDaysRemaining })
    if (valid(warrantyExpiry, warrantyDaysRemaining)) {
      warranties++
      if (warrantyDaysRemaining <= 30)
        events.push({ product, type: 'warranty', date: warrantyExpiry, days: warrantyDaysRemaining })
    }
  }
  events.sort((a, b) => a.days - b.days)
  const returns = events.filter(event => event.type === 'return' && event.days <= 3)
  return {
    count: products.length, owned, total, warranties, events,
    returns: returns.length,
    today: returns.filter(event => event.days === 0).length,
    expiring: events.filter(event => event.type === 'warranty').length,
    platforms: [...platforms.values()].sort((a, b) => b.amount - a.amount),
    recent: [...products].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)).slice(0, 5),
  }
}
