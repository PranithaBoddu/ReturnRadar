import { useState } from 'react'
import { Pie, PieChart, ResponsiveContainer, Sector } from 'recharts'
import { money } from '../../utils/dashboardUtils'

const colors = ['#4f46e5', '#047857', '#b45309', '#be185d', '#0369a1', '#7e22ce', '#475569']
const compact = new Intl.NumberFormat('en-IN', {
  style: 'currency', currency: 'INR', notation: 'compact', maximumFractionDigits: 1,
})

function Centre({ row, total }) {
  const amount = row?.amount ?? total
  const exact = money(amount)
  const label = row?.name ?? 'Total spent'
  return (
    <div role="status" aria-atomic="true"
      className="pointer-events-none absolute inset-0 m-auto flex h-[46%] w-[54%] flex-col justify-center overflow-hidden text-center leading-snug">
      <span className="truncate text-[6.25cqw] text-slate-600">{label}</span>
      <strong className="truncate text-[7.3cqw]">
        <span className="sr-only">{exact}</span>
        <span aria-hidden="true">{exact.length > 11 ? compact.format(amount / 100) : exact}</span>
      </strong>
      {row && <span className="text-[6.25cqw] font-medium text-primary">{row.share}</span>}
    </div>
  )
}

export default function SpendingChart({ platforms, total }) {
  const [hovered, setHovered] = useState(null)
  const [selected, setSelected] = useState(null)
  const data = platforms.map((item, index) => ({
    ...item, fill: colors[index % colors.length],
    share: total ? (100 * item.amount / total).toFixed(1) + '%' : '0%',
  }))
  const active = data.find(row => row.name === (hovered ?? selected))
  function toggle(name) {
    setHovered(null)
    setSelected(current => current === name ? null : name)
  }

  function segment(props) {
    const name = props.payload.name
    return (
      <g className="cursor-pointer transition-opacity duration-150 motion-reduce:transition-none"
        opacity={active && active.name !== name ? 0.45 : 1}
        onPointerEnter={event => {
          if (event.pointerType === 'mouse') setHovered(name)
        }}
        onPointerLeave={() => setHovered(null)}
        onClick={event => {
          if (event.nativeEvent.pointerType !== 'mouse') toggle(name)
        }}>
        <Sector {...props} />
      </g>
    )
  }

  return (
    <section className="dashboard-panel" onKeyDown={event => {
      if (event.key === 'Escape') {
        setSelected(null)
        setHovered(null)
      }
    }}>
      <div className="flex items-center justify-between gap-2">
        <h2>Spending by platform</h2>
        {selected && <button className="text-xs font-semibold text-primary hover:underline"
          onClick={() => setSelected(null)}>Reset</button>}
      </div>
      {!total ? <p className="py-10 text-center text-slate-600">No spending on currently owned products.</p> : (
        <>
          <div className="relative mx-auto aspect-square w-full max-w-48 [container-type:inline-size]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart accessibilityLayer={false}>
                <Pie data={data} dataKey="amount" nameKey="name" innerRadius="74%" outerRadius="96%"
                  shape={segment} isAnimationActive={false} />
              </PieChart>
            </ResponsiveContainer>
            <Centre row={active} total={total} />
          </div>
          <ul className="max-h-40 overflow-y-auto" aria-label="Platform spending and share">
            {data.map(row => (
              <li key={row.name}>
                <button aria-pressed={selected === row.name} onClick={() => toggle(row.name)}
                  className="flex w-full items-center gap-2 rounded-lg py-1.5 text-left transition-colors hover:bg-slate-50 focus-visible:-outline-offset-2 aria-pressed:bg-indigo-50">
                  <span className="size-2.5 shrink-0 rounded-full" style={{ background: row.fill }} />
                  <span className="min-w-0 flex-1 wrap-anywhere">{row.name}</span>
                  <span className="text-xs text-slate-600">{row.share}</span>
                  <strong className="max-w-[46%] wrap-anywhere">{money(row.amount)}</strong>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  )
}
