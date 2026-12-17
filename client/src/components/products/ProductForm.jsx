import { useState } from 'react'
import { categories, initialFields, platforms, today, validateProduct } from '../../utils/products'

const inputs = [
  ['name', 'Product name'],
  ['category', 'Category'],
  ['platform', 'Shopping platform', { list: 'stores', placeholder: 'Select or type a store' }],
  ['purchasePrice', 'Purchase price (₹)', { type: 'number', min: 0, step: '0.01' }],
  ['purchaseDate', 'Purchase date', { type: 'date' }],
  ['orderId', 'Order ID'],
  ['returnPeriodDays', 'Return period (days)', { type: 'number', min: 0, step: 1 }],
  ['warrantyPeriodMonths', 'Warranty period (months)', { type: 'number', min: 0, step: 1 }],
  ['notes', 'Notes', { rows: 2, placeholder: 'Up to 500 characters' }],
]

export default function ProductForm({ product, save, busy, close }) {
  const [values, setValues] = useState(() => initialFields(product))
  const [submitted, setSubmitted] = useState(false)
  const { errors, fields, preview } = validateProduct(values)

  function submit(event) {
    event.preventDefault()
    setSubmitted(true)
    const first = inputs.find(([key]) => errors[key])
    if (first) return event.currentTarget.elements.namedItem(first[0]).focus()
    save(fields)
  }

  return (
    <form noValidate onSubmit={submit}>
      <datalist id="stores">{platforms.map(store => <option key={store} value={store} />)}</datalist>
      <fieldset disabled={busy} className="grid min-w-0 gap-4 sm:grid-cols-2">
        {inputs.map(([key, label, options]) => {
          const required = !['notes', 'orderId'].includes(key)
          const error = submitted && errors[key]
          const props = {
            ...options, name: key, id: key, required, value: values[key],
            max: key === 'purchaseDate' ? today() : undefined,
            className: 'product-input mt-1 scroll-mt-24',
            'aria-invalid': !!error,
            'aria-describedby': error ? key + '-error' : undefined,
            onChange: event => setValues({ ...values, [key]: event.target.value }),
          }
          return (
            <div key={key} className={key === 'notes' ? 'sm:col-span-2' : 'min-w-0'}>
              <label htmlFor={key} className="font-medium">{label}{required && <span className="text-primary"> *</span>}</label>
              {key === 'category' ? (
                <select {...props}>
                  <option value="">Choose category</option>
                  {categories.map(item => <option key={item}>{item}</option>)}
                </select>
              ) : key === 'notes' ? <textarea {...props} /> : <input {...props} />}
              {error && <p className="mt-1 text-xs text-red-700" id={key + '-error'}>{error}</p>}
            </div>
          )
        })}
      </fieldset>
      <p className="mt-2 text-xs text-slate-600">Enter 0 for no returns or no warranty.</p>
      <div aria-live="polite" className="mt-3 grid grid-cols-2 gap-3 rounded-xl bg-indigo-50 p-3 text-indigo-950">
        <p>Return deadline<strong className="block">{preview.returnPeriodDays ?? '—'}</strong></p>
        <p>Warranty expiry<strong className="block">{preview.warrantyPeriodMonths ?? '—'}</strong></p>
      </div>
      <div className="mt-5 flex justify-end gap-4">
        <button type="button" disabled={busy} onClick={close}>Cancel</button>
        <button className="primary" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button>
      </div>
    </form>
  )
}
