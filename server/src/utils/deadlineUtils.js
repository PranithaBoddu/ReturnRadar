const day = 86400000
const kolkata = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit'
})

// UTC midnight encodes a calendar date independently of the server's timezone.
export function today(now = new Date()) {
  return new Date(kolkata.format(now) + 'T00:00:00Z')
}

export function validDate(value) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    Number.isFinite(Date.parse(value)) && new Date(value).toISOString().startsWith(value)
}

export function deadlines(purchase, days, months) {
  const returnDeadline = days ? new Date(purchase.getTime() + days * day) : null
  let warrantyExpiry = null
  if (months) {
    // Day zero of the following month is the target month's last day.
    warrantyExpiry = new Date(purchase)
    warrantyExpiry.setUTCMonth(purchase.getUTCMonth() + months + 1, 0)
    warrantyExpiry.setUTCDate(Math.min(purchase.getUTCDate(), warrantyExpiry.getUTCDate()))
  }
  return { returnDeadline, warrantyExpiry }
}

function status(days, threshold, active) {
  if (days < 0) return 'Expired'
  if (days === 0) return 'Expires Today'
  return days <= threshold ? 'Expiring Soon' : active
}

export function deadlineInfo(product, date = today()) {
  const { isReturned, returnDeadline, warrantyExpiry } = product
  const remaining = end => end && !isReturned ? (end - date) / day : null
  const returnDaysRemaining = remaining(returnDeadline)
  const warrantyDaysRemaining = remaining(warrantyExpiry)
  const upcoming = [returnDeadline, warrantyExpiry].filter(end => end && !isReturned && end >= date)
  return {
    returnDaysRemaining,
    warrantyDaysRemaining,
    returnStatus: isReturned ? 'Returned' : !returnDeadline ? 'Non-returnable'
      : status(returnDaysRemaining, 3, 'Safe'),
    warrantyStatus: isReturned || !warrantyExpiry ? 'No Warranty'
      : status(warrantyDaysRemaining, 30, 'Active'),
    nearestDeadline: upcoming.sort((a, b) => a - b)[0] ?? null
  }
}
