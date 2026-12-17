import { PackageOpen, Plus, SearchX, WifiOff } from 'lucide-react'
import ProductCard from './ProductCard'

const grid = 'grid gap-4 md:grid-cols-2 xl:grid-cols-3'

export default function ProductResults({ products, error, filtered, clear, retry, open }) {
  if (error) return (
    <section className="panel text-center" role="alert">
      <WifiOff className="mx-auto text-slate-500" />
      <h2>Couldn’t load products</h2>
      <p className="mx-auto">{error}</p>
      <button className="primary mx-auto" onClick={retry}>Retry</button>
    </section>
  )
  if (!products) return (
    <div className={grid} role="status">
      <span className="sr-only">Loading products…</span>
      {[1, 2, 3].map(key => (
        <div key={key} className="animate-pulse space-y-5 rounded-2xl border border-slate-200 bg-white p-5">
          <div className="size-11 rounded-xl bg-slate-100" />
          <div className="h-4 w-2/3 rounded bg-slate-100" />
          <div className="h-24 rounded-xl bg-slate-100" />
          <div className="h-4 w-1/3 rounded bg-slate-100" />
        </div>
      ))}
    </div>
  )
  if (!products.length) return (
    <section className="panel flex flex-col items-center text-center">
      <div className="rounded-full bg-indigo-50 p-5 text-primary ring-8 ring-indigo-50/50">
        {filtered ? <SearchX size={40} /> : <PackageOpen size={48} strokeWidth={1.5} />}
      </div>
      <h2>{filtered ? 'No matching products' : 'Start tracking your purchases'}</h2>
      <p>{filtered ? 'Try a different search or remove some filters.' : 'Add a purchase to see its return deadline and warranty in one place.'}</p>
      {filtered ? <button className="primary" onClick={clear}>Clear filters</button>
        : <button className="primary" onClick={() => open('add')}><Plus size={18} />Add Your First Product</button>}
    </section>
  )
  return (
    <div className={grid}>
      {products.map(product => <ProductCard key={product._id} product={product} open={open} />)}
    </div>
  )
}
