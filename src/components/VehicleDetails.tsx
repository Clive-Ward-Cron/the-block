import type { ReactNode } from 'react'
import { formatOdometer } from '../domain/format'
import type { Vehicle } from '../domain/types'

const capitalize = (value: string) => value.charAt(0).toUpperCase() + value.slice(1)

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-lg border border-slate-200 bg-white p-4">
      <h2 className="mb-3 text-lg font-semibold">{title}</h2>
      {children}
    </section>
  )
}

function FieldList({ fields }: { fields: [label: string, value: string][] }) {
  return (
    <dl className="grid gap-x-8 text-sm sm:grid-cols-2">
      {fields.map(([label, value]) => (
        <div key={label} className="flex justify-between gap-3 border-b border-slate-100 py-2">
          <dt className="text-slate-600">{label}</dt>
          <dd className="min-w-0 text-right wrap-anywhere">{value}</dd>
        </div>
      ))}
    </dl>
  )
}

/** Condition, specs and seller. */
export function VehicleDetails({ vehicle }: { vehicle: Vehicle }) {
  return (
    <div className="space-y-4">
      <Section title="Condition">
        <p>
          <span className="text-2xl font-bold">{vehicle.condition_grade.toFixed(1)}</span> out of 5
        </p>
        <p className="text-sm text-slate-600">The condition grade runs up to 5. Higher is better.</p>
        <p className="mt-3">{vehicle.condition_report}</p>

        <h3 className="mt-4 mb-1 font-semibold">Damage notes</h3>
        {vehicle.damage_notes.length === 0 ? (
          <p className="text-sm text-slate-600">No damage noted.</p>
        ) : (
          <ul className="list-disc space-y-1 pl-5">
            {vehicle.damage_notes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        )}
      </Section>

      <Section title="Specifications">
        <FieldList
          fields={[
            ['Year', String(vehicle.year)],
            ['Make', vehicle.make],
            ['Model', vehicle.model],
            ['Trim', vehicle.trim],
            ['Body style', capitalize(vehicle.body_style)],
            ['Odometer', formatOdometer(vehicle.odometer_km)],
            ['Engine', vehicle.engine],
            ['Transmission', capitalize(vehicle.transmission)],
            ['Drivetrain', vehicle.drivetrain],
            ['Fuel type', capitalize(vehicle.fuel_type)],
            ['Exterior colour', vehicle.exterior_color],
            ['Interior colour', vehicle.interior_color],
            ['Title', capitalize(vehicle.title_status)],
            ['VIN', vehicle.vin],
            ['Lot', vehicle.lot],
          ]}
        />
      </Section>

      <Section title="Seller">
        <FieldList
          fields={[
            ['Dealership', vehicle.selling_dealership],
            ['Location', `${vehicle.city}, ${vehicle.province}`],
          ]}
        />
      </Section>
    </div>
  )
}
