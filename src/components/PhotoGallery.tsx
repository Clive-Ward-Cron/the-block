import { useState } from 'react'
import { VehicleImage } from './VehicleImage'

/** One large photo, with thumbnails to choose which. */
export function PhotoGallery({ images, name }: { images: string[]; name: string }) {
  const [selected, setSelected] = useState(0)

  return (
    <div className="space-y-2">
      <div className="overflow-hidden rounded-lg">
        {/* The key gives each photo a fresh component, so one failed photo doesn't hide the rest. */}
        <VehicleImage key={selected} src={images[selected]} alt={`Photo ${selected + 1} of ${name}`} />
      </div>

      {images.length > 1 && (
        <div className="flex gap-2 overflow-x-auto p-1">
          {images.map((src, index) => (
            <button
              key={src}
              type="button"
              onClick={() => setSelected(index)}
              aria-label={`Show photo ${index + 1}`}
              aria-pressed={index === selected}
              className="w-24 shrink-0 overflow-hidden rounded-md border-2 border-transparent aria-pressed:border-accent"
            >
              <VehicleImage src={src} alt="" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
