import { useEffect, useRef, useState } from 'react'
import toast from 'react-hot-toast'
import { apiMessage } from '../../services/api'
import { createProduct, deleteProduct, getProduct, returnProduct, updateProduct } from '../../services/products'
import { dateLabel } from '../../utils/products'
import Modal from '../common/Modal'
import ProductForm from './ProductForm'
import ProductSummary from './ProductSummary'

const titles = { add: 'Add Product', edit: 'Edit Product', details: 'Product Details',
  delete: 'Delete Product', return: 'Mark as Returned' }
const messages = { add: 'Product added', edit: 'Product updated', delete: 'Product deleted', return: 'Product marked as returned' }

function Details({ product, change }) {
  return (
    <>
      <ProductSummary product={product} />
      <dl className="my-5 grid grid-cols-2 gap-3 wrap-anywhere">
        {[
          ['Return period', product.returnPeriodDays + ' days'],
          ['Warranty period', product.warrantyPeriodMonths + ' months'],
          ['Order ID', product.orderId || '—'],
          ['Returned on', dateLabel(product.returnedAt, 'Asia/Kolkata')],
          ['Notes', product.notes || '—'],
        ].map(([label, value]) => (
          <div key={label} className="last:col-span-2">
            <dt className="text-xs text-slate-600">{label}</dt>
            <dd className="mt-1 whitespace-pre-wrap">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="flex flex-wrap justify-end gap-4">
        <button className="font-semibold text-primary" onClick={() => change('edit')}>Edit</button>
        {!product.isReturned && <button className="primary" onClick={() => change('return')}>Mark as Returned</button>}
      </div>
    </>
  )
}

export default function ProductDialog({ action, selected, close, refresh }) {
  const [mode, setMode] = useState(action)
  const [product, setProduct] = useState(selected)
  const [attempt, setAttempt] = useState(0)
  const [loading, setLoading] = useState(action === 'details')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const locked = useRef(false)

  useEffect(() => {
    if (action !== 'details') return
    const controller = new AbortController()
    const { signal } = controller
    setLoading(true)
    setError('')
    getProduct(selected._id, signal)
      .then(item => { if (!signal.aborted) setProduct(item) })
      .catch(err => { if (!signal.aborted) setError(apiMessage(err)) })
      .finally(() => { if (!signal.aborted) setLoading(false) })
    return () => controller.abort()
  }, [action, selected, attempt])

  async function save(fields) {
    if (locked.current || (mode === 'return' && product.isReturned)) return
    locked.current = true
    setBusy(true)
    setError('')
    try {
      const operations = {
        add: () => createProduct(fields),
        edit: () => updateProduct(product._id, fields),
        delete: () => deleteProduct(product._id),
        return: () => returnProduct(product._id),
      }
      const { data } = await operations[mode]()
      if (!data.success) throw new Error('Invalid response')
      toast.success(messages[mode])
      close()
      refresh()
    } catch (err) {
      const message = apiMessage(err)
      setError(message)
      toast.error(message)
    } finally {
      locked.current = false
      setBusy(false)
    }
  }

  const form = mode === 'add' || mode === 'edit'
  const deleting = mode === 'delete'
  return (
    <Modal key={mode} title={titles[mode]} close={close} busy={busy} wide={form}>
      {error && <p role="alert" className="mb-3 text-red-700">{error}</p>}
      {form ? <ProductForm product={product} save={save} close={close} busy={busy} />
        : mode === 'details' ? (
          loading ? <p role="status">Loading details…</p>
            : error ? <button className="primary" onClick={() => setAttempt(attempt + 1)}>Retry</button>
              : <Details product={product} change={setMode} />
        ) : (
          <>
            <p className="wrap-anywhere">
              {deleting ? 'Permanently delete ' : 'Mark '}<strong>{product.name}</strong>
              {deleting ? '? This cannot be undone.' : ' as returned? This will stop both countdowns and cannot be undone.'}
            </p>
            <div className="mt-6 flex flex-wrap justify-end gap-4">
              <button disabled={busy} onClick={close}>Cancel</button>
              <button disabled={busy} className={'primary ' + (deleting ? 'bg-red-700 hover:bg-red-800' : '')}
                onClick={() => save()}>{busy ? 'Please wait…' : deleting ? 'Delete' : titles[mode]}</button>
            </div>
          </>
        )}
    </Modal>
  )
}
