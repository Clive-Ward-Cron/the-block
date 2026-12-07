import { Link, Route, Routes } from 'react-router'
import { InventoryPage } from './pages/InventoryPage'
import { VehiclePage } from './pages/VehiclePage'

export default function App() {
  return (
    <>
      <header className="border-b-4 border-accent bg-white">
        <div className="mx-auto max-w-7xl px-4 py-3">
          <Link to="/" className="text-xl font-extrabold tracking-tight">
            The Block
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-3">
        <Routes>
          <Route path="/" element={<InventoryPage />} />
          <Route path="/vehicles/:id" element={<VehiclePage />} />
        </Routes>
      </main>
    </>
  )
}
