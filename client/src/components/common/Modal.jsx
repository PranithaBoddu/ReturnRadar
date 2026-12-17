import { useLayoutEffect, useRef } from 'react'
import { X } from 'lucide-react'

export default function Modal({ title, children, close, busy, wide }) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    const dialog = ref.current
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    dialog.showModal()
    return () => {
      dialog.close()
      document.body.style.overflow = overflow
    }
  }, [])

  return (
    <dialog ref={ref} aria-labelledby="modal-title" aria-busy={busy}
      onCancel={event => { event.preventDefault(); if (!busy) close() }}
      className={'m-auto max-h-[90dvh] w-[94vw] overflow-y-auto rounded-2xl bg-white text-slate-900 shadow-xl backdrop:bg-slate-950/45 ' +
        (wide ? 'max-w-2xl' : 'max-w-lg')}>
      <header className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white px-5 py-3">
        <h2 id="modal-title" className="text-lg font-semibold">{title}</h2>
        <button className="rounded-lg p-2 hover:bg-slate-100" disabled={busy} onClick={close} aria-label="Close">
          <X size={18} />
        </button>
      </header>
      <div className="p-5 text-sm">{children}</div>
    </dialog>
  )
}
