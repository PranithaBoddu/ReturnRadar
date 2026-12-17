import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Eye, EyeOff, LoaderCircle, LockKeyhole, Mail, UserRound } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '../../context/AuthContext'
import { apiMessage } from '../../services/api'
import AuthLayout from '../layout/AuthLayout'

function validate({ name, email, password, confirm }) {
  const errors = {}
  if (name !== undefined && ([...name].length < 2 || [...name].length > 50))
    errors.name = 'Use 2 to 50 characters for your name.'
  if (email.length > 254 || !/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(email))
    errors.email = 'Enter a valid email address of up to 254 characters.'
  if ([...password].length < 8)
    errors.password = 'Use at least 8 characters.'
  else if (new TextEncoder().encode(password).length > 72)
    errors.password = 'Use at most 72 bytes. Some characters take more than one byte.'
  if (confirm !== undefined && confirm !== password)
    errors.confirm = 'Passwords do not match.'
  return errors
}

function Field({ name, label, icon: Icon, type = 'text', autoComplete, error }) {
  const [visible, setVisible] = useState(false)
  const Toggle = visible ? EyeOff : Eye
  return (
    <div>
      <label htmlFor={name} className="mb-1.5 block text-sm font-medium">{label}</label>
      <div className="flex items-center rounded-xl border border-slate-300 focus-within:border-primary focus-within:ring-3 focus-within:ring-indigo-100">
        <Icon aria-hidden="true" size={18} className="ml-3 text-slate-500" />
        <input className="min-w-0 flex-1 p-3 outline-none" id={name} name={name}
          type={visible ? 'text' : type} autoComplete={autoComplete} required
          aria-invalid={!!error} aria-describedby={error ? name + '-error' : undefined} />
        {type === 'password' && (
          <button type="button" aria-label={(visible ? 'Hide ' : 'Show ') + label.toLowerCase()}
            className="p-3 text-slate-500 hover:text-primary" onClick={() => setVisible(!visible)}>
            <Toggle size={18} aria-hidden="true" />
          </button>
        )}
      </div>
      {error && <p id={name + '-error'} className="mt-1 text-sm text-red-700">{error}</p>}
    </div>
  )
}

export default function AuthForm({ registering = false }) {
  const { login, register } = useAuth()
  const [errors, setErrors] = useState({})
  const [pending, setPending] = useState(false)
  const locked = useRef(false)
  const action = registering ? 'Create account' : 'Sign in'

  async function submit(event) {
    event.preventDefault()
    if (locked.current) return
    const form = event.currentTarget
    const fields = Object.fromEntries(new FormData(form))
    fields.email = fields.email.trim()
    if (registering) fields.name = fields.name.trim()
    const issues = validate(fields)
    setErrors(issues)
    const first = Object.keys(issues)[0]
    if (first) return form.elements.namedItem(first).focus()

    locked.current = true
    setPending(true)
    try {
      const { email, password, name } = fields
      if (registering) await register({ name, email, password })
      else await login({ email, password })
      toast.success(registering ? 'Account created' : 'Signed in')
    } catch (err) {
      setErrors({ api: apiMessage(err) })
    } finally {
      locked.current = false
      setPending(false)
    }
  }

  return (
    <AuthLayout>
      <h1 className="text-3xl font-bold tracking-tight">{registering ? 'Create your account' : 'Welcome back'}</h1>
      <p className="mt-2 mb-6 text-sm text-slate-600">
        {registering ? 'Keep your returns and warranties in one place.' : 'Sign in to track your returns and warranties.'}
      </p>
      <form noValidate onSubmit={submit} aria-busy={pending}>
        <fieldset disabled={pending} className="space-y-4">
          {registering && <Field name="name" label="Full name" icon={UserRound} autoComplete="name" error={errors.name} />}
          <Field name="email" label="Email" type="email" icon={Mail} autoComplete="username" error={errors.email} />
          <Field name="password" label="Password" type="password" icon={LockKeyhole}
            autoComplete={registering ? 'new-password' : 'current-password'} error={errors.password} />
          {registering && <Field name="confirm" label="Confirm password" type="password"
            icon={LockKeyhole} autoComplete="new-password" error={errors.confirm} />}
          {errors.api && <p role="alert" className="text-sm text-red-700">{errors.api}</p>}
          <button type="submit" className="primary w-full">
            {pending ? <><LoaderCircle className="animate-spin" size={18} />Please wait…</> : <>{action}<ArrowRight size={18} /></>}
          </button>
        </fieldset>
      </form>
      <p className="mt-6 text-center text-sm text-slate-600">
        {registering ? 'Already have an account?' : 'New to ReturnRadar?'}{' '}
        <Link className={pending ? 'pointer-events-none' : ''} onClick={event => pending && event.preventDefault()}
          to={registering ? '/login' : '/register'}>{registering ? 'Sign in' : 'Create an account'}</Link>
      </p>
    </AuthLayout>
  )
}
