import { useState } from 'react'

interface Props {
  src: string | undefined
  alt: string
}

/** Photos are external placeholders, so show a plain fallback if one fails. */
export function VehicleImage({ src, alt }: Props) {
  const [failed, setFailed] = useState(false)

  if (!src || failed) {
    return (
      <div className="flex aspect-video w-full items-center justify-center bg-slate-200 text-sm text-slate-600">
        Photo unavailable
      </div>
    )
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className="aspect-video w-full object-cover"
    />
  )
}
