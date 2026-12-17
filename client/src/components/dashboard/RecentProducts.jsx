import { Link } from 'react-router-dom'
import { CategoryIcon, StatusBadge } from '../products/ProductSummary'
import { dateLabel } from '../../utils/products'
import { money } from '../../utils/dashboardUtils'

export default function RecentProducts({ products, view }) {
  return (
    <section className="dashboard-panel">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2>Recently added products</h2>
        <Link to="/products">View All Products</Link>
      </div>
      <table className="block w-full text-left md:table md:table-fixed">
        <thead className="hidden text-xs text-slate-600 md:table-header-group">
          <tr><th className="w-1/3">Product</th><th>Purchased</th><th>Price</th><th>Return status</th><th className="sr-only">Action</th></tr>
        </thead>
        <tbody className="block divide-y divide-slate-100 md:table-row-group">
          {products.map(p => (
            <tr key={p._id} className="grid grid-cols-2 items-center gap-2 py-3 md:table-row">
              <td className="col-span-2 py-2 pr-2">
                <div className="flex items-center gap-3">
                  <CategoryIcon category={p.category} />
                  <div className="min-w-0">
                    <strong className="block truncate font-semibold">{p.name}</strong>
                    <span className="block truncate text-xs text-slate-600">{p.platform}</span>
                  </div>
                </div>
              </td>
              <td className="text-slate-600">{dateLabel(p.purchaseDate)}</td>
              <td className="font-medium wrap-anywhere">{money(Math.round(p.purchasePrice * 100))}</td>
              <td><StatusBadge status={p.returnStatus} /></td>
              <td className="text-right"><button className="font-semibold text-primary hover:underline"
                onClick={() => view(p)}>View details<span className="sr-only"> for {p.name}</span></button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}
