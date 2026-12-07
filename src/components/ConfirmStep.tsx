import { useEffect, useRef, type ReactNode } from 'react'

interface Props {
  title: string
  /** What happens next. */
  children: ReactNode
  confirmLabel: string
  onConfirm: () => void
  onCancel: () => void
}

/** Asks the buyer to confirm before anything is placed or bought. */
export function ConfirmStep({ title, children, confirmLabel, onConfirm, onCancel }: Props) {
  const box = useRef<HTMLDivElement>(null)

  // Focus the box, not the confirm button, so a repeated Enter key can't confirm by accident.
  useEffect(() => {
    box.current!.focus()
    // Focus alone can leave the buttons off a small screen.
    box.current!.scrollIntoView({ block: 'nearest' })
  }, [])

  return (
    <div
      ref={box}
      tabIndex={-1}
      role="group"
      aria-labelledby="confirm-title"
      aria-describedby="confirm-text"
      className="space-y-3 rounded-md border-2 border-accent p-3"
    >
      <h2 id="confirm-title" className="text-lg font-semibold">
        {title}
      </h2>
      <p id="confirm-text" className="text-sm">
        {children}
      </p>
      <button type="button" onClick={onConfirm} className="h-12 w-full rounded-md bg-accent px-4 font-semibold text-white">
        {confirmLabel}
      </button>
      <button type="button" onClick={onCancel} className="h-12 w-full rounded-md border border-slate-300 px-4 font-medium">
        Cancel
      </button>
    </div>
  )
}
