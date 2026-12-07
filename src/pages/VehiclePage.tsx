import { useLayoutEffect } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router'
import { BidPanel } from '../components/BidPanel'
import { getVehicleName } from '../components/listingText'
import { PhotoGallery } from '../components/PhotoGallery'
import { TitleWarning } from '../components/TitleWarning'
import { useNow } from '../components/useNow'
import { VehicleDetails } from '../components/VehicleDetails'
import { vehicles } from '../data/vehicles'
import { getListing, useActivity } from '../state/store'

const backClassName = 'inline-flex h-11 items-center text-sm font-medium text-accent underline'

/** Goes back in history if the buyer came from the list, which keeps their filters and place in it. */
function BackToInventory() {
  const location = useLocation()
  const navigate = useNavigate()

  if (location.state?.fromInventory) {
    return (
      <button type="button" onClick={() => navigate(-1)} className={backClassName}>
        Back to inventory
      </button>
    )
  }
  return (
    <Link to="/" className={backClassName}>
      Back to inventory
    </Link>
  )
}

export function VehiclePage() {
  const { id } = useParams()
  const location = useLocation()
  const activity = useActivity()
  const now = useNow()

  // Without this the page opens at the list's scroll position.
  // The braces matter: some browsers return a Promise from scrollTo, which React rejects as a cleanup.
  useLayoutEffect(() => {
    window.scrollTo(0, 0)
  }, [id])

  const vehicle = vehicles.find((candidate) => candidate.id === id)
  if (!vehicle) {
    return (
      <div className="py-12 text-center">
        <h1 className="font-semibold">Vehicle not found</h1>
        <BackToInventory />
      </div>
    )
  }

  const name = getVehicleName(vehicle)

  return (
    <article>
      <BackToInventory />

      <div className="mb-4 space-y-3">
        <div>
          <h1 className="text-2xl font-bold">{name}</h1>
          <p className="text-slate-600">
            {vehicle.trim}, lot {vehicle.lot}
          </p>
        </div>
        <TitleWarning vehicle={vehicle} />
      </div>

      {/* Small screens: photos, auction, details. Large screens: the auction panel moves to the right. */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_22rem] lg:grid-rows-[auto_1fr]">
        <PhotoGallery key={vehicle.id} images={vehicle.images} name={name} />
        <div className="lg:sticky lg:top-4 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-start">
          <BidPanel
            key={vehicle.id}
            listing={getListing(vehicle, now, activity)}
            now={now}
            action={location.state?.action}
          />
        </div>
        <VehicleDetails vehicle={vehicle} />
      </div>
    </article>
  )
}
