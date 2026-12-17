import { Navigate, Outlet, Route, Routes } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider, useAuth } from './context/AuthContext'
import AppLayout from './components/layout/AppLayout'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import Products from './pages/Products'
import NotFound from './pages/NotFound'

function SessionGate() {
  const { loading, error, restore } = useAuth()
  if (loading || error) return (
    <main className="grid min-h-dvh place-content-center gap-4 p-6 text-center">
      <p role="status">{error || 'Checking your session…'}</p>
      {error && <button className="primary" onClick={restore}>Try again</button>}
    </main>
  )
  return <Outlet />
}

function Access({ guest = false }) {
  const { user } = useAuth()
  if (guest && user) return <Navigate replace to="/dashboard" />
  if (!guest && !user) return <Navigate replace to="/login" />
  return guest ? <Outlet /> : <AppLayout />
}

export default function App() {
  return (
    <AuthProvider>
      <Toaster />
      <Routes>
        <Route element={<SessionGate />}>
          <Route element={<Access guest />}>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
          </Route>
          <Route element={<Access />}>
            <Route index element={<Navigate replace to="/dashboard" />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/products" element={<Products />} />
          </Route>
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
    </AuthProvider>
  )
}
