import { Clock, IndianRupee, Package, Plus, ShieldCheck } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useProducts } from '../context/ProductsContext'
import { greeting, money } from '../utils/dashboardUtils'
import SummaryCard from '../components/dashboard/SummaryCard'
import SpendingChart from '../components/dashboard/SpendingChart'
import UpcomingDeadlines from '../components/dashboard/UpcomingDeadlines'
import RecentProducts from '../components/dashboard/RecentProducts'

function Overview({ stats, view }) {
  return (
    <>
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <SummaryCard icon={Package} tone="bg-indigo-50 text-primary" title="Total Products"
          value={stats.count} detail={stats.owned + ' currently owned'} />
        <SummaryCard icon={IndianRupee} tone="bg-emerald-50 text-emerald-700" title="Total Purchase Value"
          value={money(stats.total)} detail="Excludes returned products" />
        <SummaryCard icon={Clock} tone="bg-amber-50 text-amber-800" title="Returns Expiring Soon"
          value={stats.returns} detail={stats.today + ' due today'} />
        <SummaryCard icon={ShieldCheck} tone="bg-sky-50 text-sky-700" title="Active Warranties"
          value={stats.warranties} detail={stats.expiring + ' ending within 30 days'} />
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <SpendingChart platforms={stats.platforms} total={stats.total} />
        <UpcomingDeadlines events={stats.events} view={view} />
      </div>
      <RecentProducts products={stats.recent} view={view} />
    </>
  )
}

export default function Dashboard() {
  const { user } = useAuth()
  const { stats, open, error, refresh } = useProducts()
  return (
    <div className="mx-auto max-w-[1500px] space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-xl font-bold tracking-tight wrap-anywhere sm:text-2xl">
            {greeting()}, {user.name.trim().split(/\s+/)[0]}!
          </h2>
          <p className="mt-1 text-sm text-slate-600">Here's an overview of your purchases and upcoming deadlines.</p>
        </div>
        <button className="primary text-sm" onClick={() => open('add')}><Plus size={18} />Add Product</button>
      </div>
      {error ? (
        <section className="dashboard-panel text-center">
          <p role="alert">{error}</p>
          <button className="primary mx-auto mt-4" onClick={refresh}>Retry</button>
        </section>
      ) : !stats ? (
        <div role="status" className="grid animate-pulse grid-cols-2 gap-4 xl:grid-cols-4">
          <span className="sr-only">Loading purchases…</span>
          {[1, 2, 3, 4].map(i => <div key={i} className="h-32 rounded-2xl bg-slate-200" />)}
          <div className="col-span-full h-72 rounded-2xl bg-slate-200" />
        </div>
      ) : !stats.count ? (
        <section className="panel flex flex-col items-center text-center">
          <Package size={44} className="text-primary" />
          <h2>Track your first purchase</h2>
          <p>Add a purchase to see spending, return reminders and warranty coverage here.</p>
          <button className="primary" onClick={() => open('add')}>Add Your First Product</button>
        </section>
      ) : <Overview stats={stats} view={product => open('details', product)} />}
    </div>
  )
}
