import { Search } from 'lucide-react'
import { categories, platforms } from '../../utils/products'

const deadlines = ['Expiring Soon', 'Expires Today', 'Expired']
const sorts = {
  '-purchaseDate': 'Newest first', purchaseDate: 'Oldest first',
  purchasePrice: 'Price: low to high', '-purchasePrice': 'Price: high to low',
  nearestDeadline: 'Nearest deadline',
}

export default function ProductFilters({ filters, setFilters, stores, clear }) {
  const bind = name => ({
    value: filters[name] ?? '',
    onChange: event => setFilters({ ...filters, [name]: event.target.value }),
  })
  return (
    <section aria-label="Search and filter products" className="my-5 grid grid-cols-2 gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-sm sm:grid-cols-4">
      <div className="relative col-span-2">
        <Search size={17} className="absolute top-3 left-3 text-slate-500" />
        <input type="search" aria-label="Search by product name or platform" placeholder="Search by name or platform"
          className="product-input pl-10" {...bind('search')} />
      </div>
      <select aria-label="Sort products" className="product-input" {...bind('sort')} value={filters.sort || '-purchaseDate'}>
        {Object.entries(sorts).map(([key, text]) => <option key={key} value={key}>{text}</option>)}
      </select>
      <button className="font-semibold text-primary hover:underline disabled:cursor-default disabled:text-slate-500"
        disabled={!Object.values(filters).some(Boolean)} onClick={clear}>Clear filters</button>
      {[
        ['category', 'All categories', categories],
        ['platform', 'All platforms', [...new Set([...platforms, ...stores])]],
        ['returnStatus', 'Return status', ['Safe', ...deadlines, 'Returned', 'Non-returnable']],
        ['warrantyStatus', 'Warranty status', ['Active', ...deadlines, 'No Warranty']],
      ].map(([key, label, options]) => (
        <select key={key} className="product-input" aria-label={label} {...bind(key)}>
          <option value="">{label}</option>
          {options.map(option => <option key={option} value={option}>{option}</option>)}
        </select>
      ))}
    </section>
  )
}
