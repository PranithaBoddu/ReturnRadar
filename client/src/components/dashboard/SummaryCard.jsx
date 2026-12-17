export default function SummaryCard({ icon: Icon, tone, title, value, detail }) {
  return (
    <section className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-center gap-2 text-sm font-medium text-slate-600">
        <span className={'rounded-lg p-2 ' + tone}><Icon size={18} /></span>{title}
      </div>
      <p className="mt-3 text-xl font-bold tracking-tight wrap-anywhere sm:text-2xl">{value}</p>
      <p className="mt-1 text-xs text-slate-600">{detail}</p>
    </section>
  )
}
