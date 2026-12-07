import { Route, Routes } from 'react-router'

export default function App() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <Routes>
        <Route path="/" element={<h1 className="text-2xl font-semibold">The Block</h1>} />
      </Routes>
    </main>
  )
}
