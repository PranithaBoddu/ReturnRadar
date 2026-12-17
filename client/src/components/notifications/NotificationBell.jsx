import { useEffect, useRef, useState } from 'react'
import { Bell, Check } from 'lucide-react'
import { useProducts } from '../../context/ProductsContext'
import { loadRead, notifications, readKey, saveRead } from '../../utils/notificationUtils'

export default function NotificationBell({ userId }) {
  const { stats, error, refresh, open } = useProducts()
  const [expanded, setExpanded] = useState(false)
  const [read, setRead] = useState(() => loadRead(userId))
  const root = useRef(null)
  const trigger = useRef(null)
  const alerts = notifications(stats?.events ?? [])
  const unread = alerts.filter(item => !read.has(item.id)).length

  useEffect(() => {
    function sync(event) {
      if (event.key === readKey(userId) || event.key === null) setRead(loadRead(userId))
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [userId])

  useEffect(() => {
    if (!expanded) return
    const outside = event => {
      if (!root.current.contains(event.target)) setExpanded(false)
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
    }
  }, [expanded])

  function mark(items) {
    const next = new Set([...read, ...items.map(item => item.id)])
    setRead(next)
    saveRead(userId, next)
  }

  function close() {
    setExpanded(false)
    trigger.current.focus()
  }

  return (
    <div className="relative ml-auto" ref={root} onKeyDown={e => { if (e.key === 'Escape') close() }}>
      <button ref={trigger} aria-label={'Notifications, ' + unread + ' unread'} aria-expanded={expanded}
        onClick={() => setExpanded(!expanded)} className="relative rounded-full p-2 text-slate-600 hover:bg-indigo-50 hover:text-primary">
        <Bell size={21} />
        {unread > 0 && <span className="absolute -top-1 -right-1 min-w-5 rounded-full bg-red-600 px-1 text-xs leading-5 font-semibold text-white">{unread}</span>}
      </button>
      {expanded && (
        <section aria-label="Notifications" className="absolute top-12 -right-12 z-30 max-h-[70dvh] w-[min(23rem,90vw)] overflow-auto rounded-2xl border border-slate-200 bg-white text-sm shadow-xl sm:right-0">
          <div className="sticky top-0 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-white p-4">
            <h2 className="font-semibold">Notifications</h2>
            {alerts.length > 0 && <button disabled={!unread} onClick={() => mark(alerts)}
              className="text-xs font-semibold text-primary disabled:cursor-default disabled:text-slate-500">Mark all as read</button>}
          </div>
          {error ? <div className="p-4">{error} <button className="font-semibold text-primary" onClick={refresh}>Retry</button></div>
            : !stats ? <p role="status" className="p-4">Checking deadlines…</p>
              : !alerts.length && <p className="p-4 text-slate-600">No deadline reminders right now.</p>}
          <ul className="divide-y divide-slate-100">
            {alerts.map(item => (
              <li key={item.id} className={'flex items-center gap-2 p-3 ' + (read.has(item.id) ? 'text-slate-600' : 'bg-indigo-50 font-medium')}>
                <button className="min-w-0 flex-1 p-1 text-left wrap-anywhere hover:text-primary"
                  onClick={() => { mark([item]); close(); open('details', item.product) }}>{item.message}</button>
                {!read.has(item.id) && (
                  <button className="rounded-full p-2 text-primary hover:bg-indigo-100" title="Mark as read"
                    aria-label={'Mark as read. ' + item.message} onClick={event => {
                      event.currentTarget.previousElementSibling.focus()
                      mark([item])
                    }}><Check size={18} /></button>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
