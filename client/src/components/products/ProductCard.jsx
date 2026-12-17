import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Ellipsis, Pencil, Trash2, Undo2 } from 'lucide-react'
import ProductSummary from './ProductSummary'

function Actions({ product, open }) {
  const [expanded, setExpanded] = useState(false)
  const root = useRef(null)
  const trigger = useRef(null)
  useEffect(() => {
    if (!expanded) return
    function dismiss(event) {
      if (!root.current.contains(event.target)) setExpanded(false)
    }
    document.addEventListener('pointerdown', dismiss)
    return () => document.removeEventListener('pointerdown', dismiss)
  }, [expanded])

  function select(action) {
    trigger.current.focus()
    setExpanded(false)
    if (action) open(action, product)
  }

  return (
    <div ref={root} className="relative" onKeyDown={e => { if (e.key === 'Escape') select() }}
      onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setExpanded(false) }}>
      <button ref={trigger} className="rounded-lg p-1.5 hover:bg-slate-100" aria-expanded={expanded}
        aria-label={'Actions for ' + product.name} onClick={() => setExpanded(!expanded)}><Ellipsis size={20} /></button>
      {expanded && (
        <div className="product-actions absolute right-0 z-10 w-48 rounded-xl border border-slate-200 bg-white p-1 shadow-lg">
          <button onClick={() => select('edit')}><Pencil />Edit</button>
          <button disabled={product.isReturned} onClick={() => select('return')}><Undo2 />Mark as Returned</button>
          <button className="text-red-700" onClick={() => select('delete')}><Trash2 />Delete</button>
        </div>
      )}
    </div>
  )
}

export default function ProductCard({ product, open }) {
  return (
    <article className="flex min-w-0 flex-col rounded-2xl border border-slate-200 bg-white p-4 text-sm shadow-sm transition-shadow hover:shadow-md">
      <ProductSummary product={product} actions={<Actions product={product} open={open} />} />
      <button className="mt-auto flex items-center justify-between pt-3 font-semibold text-primary hover:text-indigo-800"
        onClick={() => open('details', product)}>View Details<ArrowUpRight size={17} /></button>
    </article>
  )
}
