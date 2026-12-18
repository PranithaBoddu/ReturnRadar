import { useEffect, useRef } from 'react'
import { NavLink, Outlet, useMatch } from 'react-router-dom'
import { LayoutDashboard, Menu, Package, X } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import ProfileMenu from './ProfileMenu'
import Brand from '../common/Brand'
import { ProductsProvider } from '../../context/ProductsContext'
import NotificationBell from '../notifications/NotificationBell'

const links = [
  { to: '/dashboard', title: 'Dashboard', icon: LayoutDashboard },
  { to: '/products', title: 'My Products', icon: Package },
]

export default function AppLayout() {
  const { user } = useAuth()
  const drawer = useRef(null)
  const title = useMatch('/products') ? links[1].title : links[0].title

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 64rem)')
    const close = () => drawer.current?.close()
    desktop.addEventListener('change', close)
    window.addEventListener('popstate', close)
    return () => {
      desktop.removeEventListener('change', close)
      window.removeEventListener('popstate', close)
    }
  }, [])

  const sidebar = (
    <div className="flex min-h-full flex-col bg-white p-5">
      <div className="flex items-center justify-between text-primary">
        <Brand />
        <button className="p-2 lg:hidden" aria-label="Close navigation" onClick={() => drawer.current.close()}><X /></button>
      </div>
      <nav className="mt-10 space-y-2" aria-label="Main">
        {links.map(({ to, title, icon: Icon }) => (
          <NavLink key={to} to={to} onClick={() => drawer.current.close()}
            className="flex items-center gap-3 rounded-xl p-3 font-medium text-slate-600 hover:bg-slate-50 aria-[current=page]:bg-indigo-50 aria-[current=page]:text-primary">
            <Icon size={20} aria-hidden="true" />{title}
          </NavLink>
        ))}
      </nav>
    </div>
  )

  return (
    <ProductsProvider key={user.id} userId={user.id}>
    <div className="min-h-dvh lg:pl-68">
      <aside className="fixed inset-y-0 left-0 hidden w-68 overflow-auto border-r border-slate-200 lg:block">{sidebar}</aside>
      <dialog ref={drawer} aria-label="Navigation" className="m-0 h-dvh max-h-none w-76 max-w-full backdrop:bg-slate-950/40">
        {sidebar}
      </dialog>
      <header className="flex items-center gap-3 border-b border-slate-200 bg-white px-4 py-5 sm:px-8">
        <button aria-label="Open navigation" aria-haspopup="dialog" className="p-2 lg:hidden" onClick={() => drawer.current.showModal()}><Menu /></button>
        <h1 tabIndex={-1} className="min-w-0 text-base font-semibold sm:text-xl">{title}</h1>
        <NotificationBell userId={user.id} />
        <ProfileMenu />
      </header>
      <main className="p-5 sm:p-8"><Outlet /></main>
    </div>
    </ProductsProvider>
  )
}
