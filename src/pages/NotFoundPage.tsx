import { Link } from 'react-router'

export function NotFoundPage() {
  return (
    <div className="py-12 text-center">
      <h1 className="font-semibold">Page not found</h1>
      <Link to="/" className="inline-flex h-11 items-center text-sm font-medium text-accent underline">
        Back to inventory
      </Link>
    </div>
  )
}
