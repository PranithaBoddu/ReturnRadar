import { useState } from 'react'
import { CategoryIcon } from '../products/ProductSummary'
import { dateLabel } from '../../utils/products'

export default function UpcomingDeadlines({ events, view }) {
  const [all, setAll] = useState(false)
  return (
    <section className="dashboard-panel">
      <div className="flex items-center justify-between gap-2">
        <h2>Upcoming deadlines</h2>
        {events.length > 5 && <button className="font-semibold text-primary" aria-expanded={all}
          onClick={() => setAll(!all)}>{all ? 'Show less' : 'View All'}</button>}
      </div>
      {!events.length && <p className="py-10 text-center text-slate-600">No returns due within 7 days or warranties expiring within 30 days.</p>}
      <div className="mt-2 max-h-96 divide-y divide-slate-100 overflow-auto">
        {(all ? events : events.slice(0, 5)).map(({ product, type, date, days }) => (
          <button key={product._id + type} onClick={() => view(product)}
            className="flex w-full items-center gap-3 py-3 text-left hover:bg-slate-50 focus-visible:-outline-offset-2">
            <CategoryIcon category={product.category} />
            <span className="min-w-0 flex-1">
              <strong className="block truncate font-semibold">{product.name}</strong>
              <span className="text-xs text-slate-600">{type === 'return' ? 'Return by ' : 'Warranty ends '}{dateLabel(date)}</span>
            </span>
            <span className={'rounded-full px-2 py-1 text-xs font-semibold ' + (days === 0 ? 'bg-red-100 text-red-800'
              : days <= 3 ? 'bg-amber-100 text-amber-900' : 'bg-indigo-50 text-indigo-800')}>
              {days === 0 ? 'Today' : days === 1 ? '1 day' : days + ' days'}
            </span>
          </button>
        ))}
      </div>
    </section>
  )
}
