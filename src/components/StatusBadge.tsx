import type { AuctionStatus } from '../domain/types'

const badges: Record<AuctionStatus, { label: string; className: string }> = {
  // motion-safe: no pulse for people who have asked their device to reduce motion.
  live: { label: 'Live', className: 'bg-emerald-700 text-white motion-safe:animate-live-pulse' },
  upcoming: { label: 'Upcoming', className: 'bg-white text-slate-800' },
  ended: { label: 'Ended', className: 'bg-slate-700 text-white' },
  sold: { label: 'Sold', className: 'bg-slate-900 text-white' },
}

export function StatusBadge({ status }: { status: AuctionStatus }) {
  const { label, className } = badges[status]
  return <span className={`rounded-full px-2.5 py-1 text-xs font-semibold shadow-sm ${className}`}>{label}</span>
}
