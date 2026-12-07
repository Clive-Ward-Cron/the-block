import { Link, Route, Routes } from 'react-router'
import { InventoryPage } from './pages/InventoryPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { VehiclePage } from './pages/VehiclePage'

export default function App() {
  return (
    <>
      <header className="border-b-4 border-accent bg-white">
        <div className="mx-auto max-w-7xl px-4 py-1">
          <Link to="/" className="inline-flex min-h-11 items-center text-xl font-extrabold tracking-tight">
            The Block
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-3">
        <Routes>
          <Route path="/" element={<InventoryPage />} />
          <Route path="/vehicles/:id" element={<VehiclePage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
    </>
  )
}
