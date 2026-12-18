import { useEffect, useRef, useState } from 'react'
import { LogOut } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '../../context/AuthContext'
import { apiMessage } from '../../services/api'
import Modal from '../common/Modal'

export default function ProfileMenu() {
  const { user, logout } = useAuth()
  const [expanded, setExpanded] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const [pending, setPending] = useState(false)
  const root = useRef(null)
  const trigger = useRef(null)
  const initials = user.name.split(/\s+/).slice(0, 2).map(word => [...word][0]).join('').toUpperCase()

  function closeMenu() {
    setExpanded(false)
    trigger.current.focus()
  }

  useEffect(() => {
    if (!expanded) return
    function outside(event) {
      if (!root.current?.contains(event.target)) setExpanded(false)
    }
    function escape(event) {
      if (event.key === 'Escape') closeMenu()
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
      document.removeEventListener('keydown', escape)
    }
  }, [expanded])

  async function signOut() {
    if (pending) return
    setPending(true)
    try {
      await logout()
      toast.success('Signed out')
    } catch (err) {
      setConfirming(false)
      toast.error(apiMessage(err))
    } finally {
      setPending(false)
    }
  }

  return (
    <>
      <div ref={root} className="relative">
        <button ref={trigger} title={user.name} aria-label={'Profile, ' + user.name}
          aria-expanded={expanded} onClick={() => setExpanded(!expanded)}
          className="grid size-10 place-items-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-800">
          {initials}
        </button>
        {expanded && (
          <section aria-label="Profile" className="absolute top-12 right-0 z-30 max-h-[70dvh] w-[min(18rem,90vw)] overflow-auto rounded-2xl border border-slate-200 bg-white text-sm shadow-xl">
            <div className="border-b border-slate-100 p-4 wrap-anywhere">
              <p className="font-semibold">{user.name}</p>
              <p className="text-slate-600">{user.email}</p>
            </div>
            <button aria-haspopup="dialog" onClick={() => { closeMenu(); setConfirming(true) }}
              className="flex w-full items-center gap-2 px-4 py-3 hover:bg-indigo-50 hover:text-primary focus-visible:-outline-offset-2">
              <LogOut size={18} aria-hidden="true" />Logout
            </button>
          </section>
        )}
      </div>
      {confirming && (
        <Modal title="Log out of ReturnRadar?" busy={pending} close={() => setConfirming(false)}>
          <div className="flex flex-wrap justify-end gap-3">
            <button className="rounded-xl px-5 py-3 font-semibold hover:bg-slate-100"
              disabled={pending} onClick={() => setConfirming(false)}>Cancel</button>
            <button className="primary" disabled={pending} onClick={signOut}>
              {pending ? 'Signing out…' : 'Logout'}
            </button>
          </div>
        </Modal>
      )}
    </>
  )
}
