import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { listProducts } from '../services/products'
import { apiMessage } from '../services/api'
import { dashboard, nextMidnight } from '../utils/dashboardUtils'
import ProductDialog from '../components/products/ProductDialog'

const ProductsContext = createContext(null)
export const useProducts = () => useContext(ProductsContext)

export function ProductsProvider({ children, userId }) {
  const [products, setProducts] = useState(null)
  const [error, setError] = useState('')
  const [revision, setRevision] = useState(0)
  const [dialog, setDialog] = useState(null)
  const stats = useMemo(() => products && dashboard(products), [products])
  const refresh = () => setRevision(value => value + 1)
  const open = (action, selected) => setDialog({ action, selected })

  function afterMutation() {
    refresh()
    // The triggering row may no longer exist after the collection refresh.
    requestAnimationFrame(() => document.querySelector('main h2[tabindex], header h1[tabindex]')?.focus())
  }

  useEffect(() => {
    const midnight = setTimeout(refresh, nextMidnight() + 250)
    window.addEventListener('focus', refresh)
    return () => {
      clearTimeout(midnight)
      window.removeEventListener('focus', refresh)
    }
  }, [revision])

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    setError('')
    setProducts(null)
    const timer = setTimeout(async () => {
      try {
        const items = await listProducts({}, signal)
        if (signal.aborted) return
        if (items.some(item => item.user !== userId)) {
          setError('The account has changed. Reload this page to continue.')
          return
        }
        setProducts(items)
      } catch (err) {
        if (!signal.aborted) setError(apiMessage(err))
      }
    }, 0)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [revision, userId])

  return (
    <ProductsContext.Provider value={{ products, stats, error, revision, refresh, open }}>
      {children}
      {dialog && <ProductDialog {...dialog} close={() => setDialog(null)} refresh={afterMutation} />}
    </ProductsContext.Provider>
  )
}
