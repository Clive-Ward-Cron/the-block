import { useEffect, useLayoutEffect } from 'react'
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
  const navigate = useNavigate()
  const activity = useActivity()
  const now = useNow()

  // Without this the page opens at the list's scroll position.
  // The braces matter: some browsers return a Promise from scrollTo, which React rejects as a cleanup.
  useLayoutEffect(() => {
    window.scrollTo(0, 0)
  }, [id])

  // A card button's request is for this arrival only. The auction panel has already acted on it,
  // so forget it, or a refresh would open the confirm step again.
  useEffect(() => {
    if (!location.state?.action) return
    navigate(location, { replace: true, state: { ...location.state, action: undefined } })
  }, [location, navigate])

  const vehicle = vehicles.find((candidate) => candidate.id === id)
  const name = vehicle && getVehicleName(vehicle)

  // Names the browser tab and history entry after the vehicle.
  useEffect(() => {
    if (!name) return
    document.title = `${name} | The Block`
    return () => {
      document.title = 'The Block'
    }
  }, [name])

  if (!vehicle || !name) {
    return (
      <div className="py-12 text-center">
        <h1 className="font-semibold">Vehicle not found</h1>
        <BackToInventory />
      </div>
    )
  }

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
