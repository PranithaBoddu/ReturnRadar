import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-content-center gap-4 p-6 text-center">
      <h1 className="text-2xl font-bold">404 · Page not found</h1>
      <Link to="/">Return to ReturnRadar</Link>
    </main>
  )
}
