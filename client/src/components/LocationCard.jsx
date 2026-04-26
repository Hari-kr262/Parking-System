import { CalendarCheck, MapPin, ParkingCircle } from 'lucide-react'
import { Link } from 'react-router-dom'
import { formatCurrency } from '../lib/time.js'

const fallbackImage =
  'https://images.unsplash.com/photo-1573348722427-f1d6819fdf98?auto=format&fit=crop&w=1200&q=80'

function LocationCard({ location, filters }) {
  const params = new URLSearchParams(filters).toString()
  const availabilityPercent = location.totalSlots
    ? Math.round((location.availableSlots / location.totalSlots) * 100)
    : 0
  const isFull = location.availableSlots <= 0

  return (
    <article className="group overflow-hidden rounded-lg border border-[#dbe3df] bg-white shadow-[0_18px_42px_rgba(35,50,43,0.08)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_24px_54px_rgba(35,50,43,0.14)]">
      <div className="relative h-44 overflow-hidden">
        <img
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          src={location.imageUrl || fallbackImage}
          alt={location.name}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#17211d]/64 via-transparent to-transparent" />
        <span className="absolute left-3 top-3 rounded-lg bg-white/92 px-2 py-1 text-xs font-black text-[#0f8a6a] shadow-sm">
          {location.zone}
        </span>
        <span className="absolute bottom-3 left-3 rounded-lg bg-[#17211d]/82 px-3 py-1 text-sm font-black text-white">
          {location.availableSlots} open
        </span>
      </div>
      <div className="space-y-4 p-4">
        <div className="flex min-w-0 items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="break-words text-xl font-bold text-[#17211d]">{location.name}</h3>
            <p className="mt-1 flex items-start gap-2 text-sm text-[#4d5b55]">
              <MapPin className="mt-0.5 shrink-0" size={16} />
              <span className="break-words">{location.address}</span>
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="rounded-lg border border-[#e3ebe7] bg-[#f8fbfa] p-3">
            <p className="text-lg font-black text-[#17211d]">{location.availableSlots}</p>
            <p className="text-[#5d6a65]">Available</p>
          </div>
          <div className="rounded-lg border border-[#e3ebe7] bg-[#fffaf0] p-3">
            <p className="text-lg font-black text-[#17211d]">{formatCurrency(location.hourlyRate)}</p>
            <p className="text-[#5d6a65]">Per hour</p>
          </div>
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between text-xs font-bold text-[#4d5b55]">
            <span>{location.totalSlots} slots</span>
            <span>{availabilityPercent}% open</span>
          </div>
          <div className="h-2 overflow-hidden rounded-lg bg-[#e7efeb]">
            <div
              className={`h-full ${isFull ? 'bg-[#be3455]' : 'bg-[#0f8a6a]'}`}
              style={{ width: `${availabilityPercent}%` }}
            />
          </div>
        </div>

        {location.amenities?.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {location.amenities.slice(0, 3).map((amenity) => (
              <span
                key={amenity}
                className="rounded-lg border border-[#dbe3df] px-2 py-1 text-xs font-semibold text-[#4d5b55]"
              >
                {amenity}
              </span>
            ))}
          </div>
        )}

        <Link
          to={`/locations/${location._id}?${params}`}
          className={isFull ? 'button-accent w-full' : 'button-primary w-full'}
        >
          {isFull ? <ParkingCircle size={18} /> : <CalendarCheck size={18} />}
          {isFull ? 'Check Slots' : 'Book Slot'}
        </Link>
      </div>
    </article>
  )
}

export default LocationCard
