import { useEffect, useRef, useState } from 'react'
import { Plus } from 'lucide-react'
import { apiMessage } from '../services/api'
import { listProducts } from '../services/products'
import ProductFilters from '../components/products/ProductFilters'
import ProductResults from '../components/products/ProductResults'
import { useProducts } from '../context/ProductsContext'
import { useAuth } from '../context/AuthContext'

export default function Products() {
  const [filters, setFilters] = useState({})
  const { user } = useAuth()
  const collection = useProducts()
  const { revision, refresh, open } = collection
  const [results, setProducts] = useState(null)
  const [queryError, setError] = useState('')
  const stores = (collection.products ?? []).map(item => item.platform)
  const lastSearch = useRef('')
  const filtered = Object.entries(filters).some(([key, value]) => key !== 'sort' && value.trim())
  const clear = () => setFilters({})
  const query = filtered || (!!filters.sort && filters.sort !== '-purchaseDate')
  const products = query ? results : collection.products
  const error = query ? queryError : collection.error

  useEffect(() => {
    if (!query) {
      lastSearch.current = ''
      setProducts(null)
      return
    }
    const controller = new AbortController()
    const { signal } = controller
    const params = Object.fromEntries(Object.entries(filters).filter(([, value]) => value.trim()))
    const search = params.search?.trim() ?? ''
    setError('')
    setProducts(null)
    const timer = setTimeout(async () => {
      lastSearch.current = search
      try {
        const items = await listProducts(params, signal)
        if (signal.aborted) return
        if (items.some(item => item.user !== user.id)) setError('Account changed. Reload to continue.')
        else setProducts(items)
      } catch (err) {
        if (!signal.aborted) setError(apiMessage(err))
      }
    }, search && search !== lastSearch.current ? 300 : 0)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [filters, revision, query, user.id])

  return (
    <div className="mx-auto max-w-[1500px]">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-semibold">
            Product library
            <span aria-live="polite" className="rounded-full bg-indigo-100 px-2.5 text-sm text-indigo-800">
              {products?.length}
            </span>
          </h2>
          <p className="mt-1 text-sm text-slate-600">Track return windows and warranty coverage for your purchases.</p>
        </div>
        <button className="primary text-sm" onClick={() => open('add')}><Plus size={18} />Add Product</button>
      </div>
      <ProductFilters {...{ filters, setFilters, stores, clear }} />
      <ProductResults {...{ products, error, filtered, clear, open }} retry={refresh} />
    </div>
  )
}
