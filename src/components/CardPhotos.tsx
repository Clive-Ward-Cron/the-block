import { useState, type UIEvent } from 'react'
import { Link } from 'react-router'
import { VehicleImage } from './VehicleImage'

interface Props {
  vehicleId: string
  images: string[]
  name: string
}

/**
 * A card's photos. On phones they can be swiped through; wider screens show the first only.
 * The swiping is the browser's own scrolling, snapping to one photo at a time.
 */
export function CardPhotos({ vehicleId, images, name }: Props) {
  const [shown, setShown] = useState(0)

  function trackShown(event: UIEvent<HTMLDivElement>) {
    const { scrollLeft, clientWidth } = event.currentTarget
    setShown(Math.round(scrollLeft / clientWidth))
  }

  if (images.length < 2) return <VehicleImage src={images[0]} alt={`Photo of ${name}`} />

  return (
    <>
      {/* On phones z-10 puts this above the card-wide link, which would otherwise take the swipe. */}
      <div
        onScroll={trackShown}
        className="flex max-sm:relative max-sm:z-10 max-sm:snap-x max-sm:snap-mandatory max-sm:overflow-x-auto max-sm:overscroll-x-contain max-sm:[scrollbar-width:none]"
      >
        {images.map((src, index) => (
          // Tapping a photo still opens the vehicle. Keyboard users have the link on its name.
          <Link
            key={src}
            to={`/vehicles/${vehicleId}`}
            state={{ fromInventory: true }}
            tabIndex={-1}
            className={`w-full shrink-0 snap-start snap-always ${index > 0 ? 'sm:hidden' : ''}`}
          >
            <VehicleImage src={src} alt={`Photo ${index + 1} of ${name}`} />
          </Link>
        ))}
      </div>

      <p className="pointer-events-none absolute right-2 bottom-2 z-10 rounded-full bg-black/70 px-2.5 py-1 text-xs font-semibold text-white tabular-nums sm:hidden">
        {shown + 1} / {images.length}
      </p>
    </>
  )
}
