import { useEffect, useRef, useState } from 'react'
import { NavLink, Outlet, useMatch } from 'react-router-dom'
import { LayoutDashboard, LogOut, Menu, Package, X } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '../../context/AuthContext'
import { apiMessage } from '../../services/api'
import Brand from '../common/Brand'
import { ProductsProvider } from '../../context/ProductsContext'
import NotificationBell from '../notifications/NotificationBell'

const links = [
  { to: '/dashboard', title: 'Dashboard', icon: LayoutDashboard },
  { to: '/products', title: 'My Products', icon: Package },
]

export default function AppLayout() {
  const { user, logout } = useAuth()
  const [pending, setPending] = useState(false)
  const drawer = useRef(null)
  const title = useMatch('/products') ? links[1].title : links[0].title
  const initials = user.name.split(/\s+/).slice(0, 2).map(word => [...word][0]).join('').toUpperCase()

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

  async function signOut() {
    drawer.current.close()
    setPending(true)
    try {
      await logout()
      toast.success('Signed out')
    } catch (err) {
      toast.error(apiMessage(err))
    } finally {
      setPending(false)
    }
  }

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
      <div className="mt-auto pt-8 text-sm">
        <p className="truncate border-t border-slate-200 pt-5 font-semibold">{user.name}</p>
        <p className="truncate text-slate-600">{user.email}</p>
        <button className="mt-4 flex w-full items-center gap-2 rounded-lg py-3 hover:text-primary" disabled={pending} onClick={signOut}>
          <LogOut size={18} />{pending ? 'Signing out…' : 'Logout'}
        </button>
      </div>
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
        <span title={user.name} className="grid size-10 place-items-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-800">{initials}</span>
      </header>
      <main className="p-5 sm:p-8"><Outlet /></main>
    </div>
    </ProductsProvider>
  )
}
