import { BookOpen, CalendarClock, CookingPot, Dumbbell, Laptop, Package, ShieldCheck,
  Shirt, Sofa, Sparkles, WashingMachine } from 'lucide-react'
import { dateLabel, price } from '../../utils/products'

const icons = {
  Electronics: [Laptop, 'bg-indigo-50 text-indigo-700'],
  Fashion: [Shirt, 'bg-pink-50 text-pink-700'],
  'Home & Kitchen': [CookingPot, 'bg-orange-50 text-orange-700'],
  Appliances: [WashingMachine, 'bg-cyan-50 text-cyan-700'],
  Beauty: [Sparkles, 'bg-fuchsia-50 text-fuchsia-700'],
  Sports: [Dumbbell, 'bg-teal-50 text-teal-700'],
  Books: [BookOpen, 'bg-amber-50 text-amber-800'],
  Furniture: [Sofa, 'bg-violet-50 text-violet-700'],
  Other: [Package, 'bg-slate-100 text-slate-700'],
}

const tones = {
  Safe: 'bg-emerald-50 text-emerald-800',
  Active: 'bg-emerald-50 text-emerald-800',
  'Expiring Soon': 'bg-amber-50 text-amber-800',
  'Expires Today': 'bg-red-600 text-white',
  Expired: 'bg-rose-50 text-rose-800',
  Returned: 'bg-blue-50 text-blue-800',
}

export function CategoryIcon({ category }) {
  const [Icon, color] = icons[category] ?? icons.Other
  return <div className={'shrink-0 rounded-xl p-2.5 ' + color}><Icon size={20} /></div>
}

export function StatusBadge({ status }) {
  return (
    <span className={'inline-block rounded-full px-2 py-1 text-xs font-semibold ' + (tones[status] ?? 'bg-slate-100 text-slate-600')}>
      {status}
    </span>
  )
}

function Deadline({ icon: Icon, label, date, days, status }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-1">
      <div>
        <p className="flex items-center gap-1.5 font-medium"><Icon size={15} />{label}</p>
        <p className="mt-1 text-xs text-slate-600">
          {dateLabel(date)}{date && days > 0 && ' · ' + days + (days === 1 ? ' day left' : ' days left')}
        </p>
      </div>
      <StatusBadge status={status} />
    </div>
  )
}

export default function ProductSummary({ product: p, actions }) {
  return (
    <>
      <div className="flex items-start gap-3">
        <CategoryIcon category={p.category} />
        <div className="min-w-0 flex-1">
          <h3 className={'text-base font-semibold wrap-anywhere ' + (actions ? 'line-clamp-2' : '')}>{p.name}</h3>
          <p className={'text-xs text-slate-600 ' + (actions ? 'truncate' : 'wrap-anywhere')}>{p.platform} · {p.category}</p>
        </div>
        {actions}
      </div>
      <div className="my-4 flex flex-wrap items-center justify-between gap-1">
        <strong className="text-lg tracking-tight">{price(p.purchasePrice)}</strong>
        <span className="text-xs text-slate-600">Bought {dateLabel(p.purchaseDate)}</span>
      </div>
      <div className="space-y-3 border-y border-slate-100 py-4">
        <Deadline icon={CalendarClock} label="Return deadline" date={p.returnDeadline}
          days={p.isReturned ? null : p.returnDaysRemaining} status={p.returnStatus} />
        <Deadline icon={ShieldCheck} label="Warranty expiry" date={p.warrantyExpiry}
          days={p.isReturned ? null : p.warrantyDaysRemaining} status={p.warrantyStatus} />
      </div>
    </>
  )
}
