import { Radar } from 'lucide-react'

export default function App() {
  return (
    <main className="grid min-h-dvh place-items-center bg-slate-950 px-6 text-center text-white">
      <section>
        <Radar aria-hidden="true" className="mx-auto mb-8 size-16 text-teal-300" />
        <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">
          Welcome to <span className="text-teal-300">ReturnRadar</span>
        </h1>
        <p className="mt-5 text-lg text-slate-300">
          Keep track of your purchases and their return deadlines.
        </p>
      </section>
    </main>
  )
}
