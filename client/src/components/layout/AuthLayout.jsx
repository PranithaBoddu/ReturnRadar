import { CalendarClock, ShieldCheck, ShoppingBag } from 'lucide-react'
import Brand from '../common/Brand'

export default function AuthLayout({ children }) {
  return (
    <main className="grid min-h-dvh bg-white lg:grid-cols-[46%_1fr]">
      <aside className="hidden flex-col bg-primary p-12 text-white [--beam:#4f46e5] lg:flex">
        <Brand />
        <div className="m-auto py-8">
          <div aria-hidden="true" className="radar">
            <ShoppingBag className="size-28 -rotate-6 rounded-3xl bg-white p-6 text-primary shadow-xl" />
            <span className="badge -right-4 top-[17%] rotate-6">
              <CalendarClock className="text-primary" /> Return by
            </span>
            <span className="badge -left-4 bottom-[16%] -rotate-6">
              <ShieldCheck className="text-emerald-700" /> Warranty
            </span>
          </div>
          <p className="mx-auto mt-8 max-w-sm text-center text-3xl font-semibold leading-snug tracking-tight">
            Never miss a return deadline or warranty again.
          </p>
        </div>
      </aside>
      <section className="flex items-center justify-center px-6 py-8">
        <div className="w-full max-w-sm">
          <div className="mb-8 text-primary lg:hidden"><Brand /></div>
          {children}
        </div>
      </section>
    </main>
  )
}
