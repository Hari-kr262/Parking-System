import { CalendarCheck, Car, MapPin, RefreshCw } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { io } from 'socket.io-client'
import StatusPill from '../components/StatusPill.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import api, { getErrorMessage, SOCKET_URL } from '../lib/api.js'
import { formatCurrency, getDefaultParkingWindow } from '../lib/time.js'

const fallbackImage =
  'https://images.unsplash.com/photo-1573348722427-f1d6819fdf98?auto=format&fit=crop&w=1200&q=80'

function LocationBooking() {
  const { id } = useParams()
  const [searchParams] = useSearchParams()
  const defaultWindow = getDefaultParkingWindow()
  const [filters, setFilters] = useState({
    date: searchParams.get('date') || defaultWindow.date,
    startTime: searchParams.get('startTime') || defaultWindow.startTime,
    endTime: searchParams.get('endTime') || defaultWindow.endTime,
  })
  const [location, setLocation] = useState(null)
  const [slots, setSlots] = useState([])
  const [selectedSlotId, setSelectedSlotId] = useState('')
  const [vehicleNumber, setVehicleNumber] = useState('')
  const [vehicleType, setVehicleType] = useState('car')
  const [confirmation, setConfirmation] = useState(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const { user } = useAuth()
  const navigate = useNavigate()

  const selectedSlot = useMemo(
    () => slots.find((slot) => slot._id === selectedSlotId),
    [slots, selectedSlotId]
  )

  const fetchLocation = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const { data } = await api.get(`/locations/${id}`, { params: filters })
      setLocation(data.location)
      setSlots(data.slots || [])

      const firstOpenSlot = data.slots?.find((slot) => slot.availabilityStatus === 'available')
      setSelectedSlotId((current) => {
        const stillOpen = data.slots?.some(
          (slot) => slot._id === current && slot.availabilityStatus === 'available'
        )
        return stillOpen ? current : firstOpenSlot?._id || ''
      })
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [filters, id])

  useEffect(() => {
    fetchLocation()
  }, [fetchLocation])

  useEffect(() => {
    const socket = io(SOCKET_URL, { transports: ['websocket'] })
    socket.on('availability:changed', fetchLocation)

    return () => {
      socket.disconnect()
    }
  }, [fetchLocation])

  const updateFilter = (field, value) => {
    setFilters((current) => ({ ...current, [field]: value }))
  }

  const handleBooking = async (event) => {
    event.preventDefault()

    if (!user) {
      navigate('/login', { state: { from: { pathname: `/locations/${id}`, search: '' } } })
      return
    }

    if (!selectedSlotId) {
      setError('Choose an available slot')
      return
    }

    setSubmitting(true)
    setError('')

    try {
      const { data } = await api.post('/bookings', {
        locationId: id,
        slotId: selectedSlotId,
        date: filters.date,
        startTime: filters.startTime,
        endTime: filters.endTime,
        vehicleNumber,
        vehicleType,
      })
      setConfirmation(data.booking)
      setVehicleNumber('')
      fetchLocation()
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setSubmitting(false)
    }
  }

  if (loading && !location) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10">
        <div className="h-96 animate-pulse rounded-lg bg-[#e7efeb]" />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      {error && (
        <div className="mb-5 rounded-lg border border-[#f3b9c8] bg-[#fde8ee] p-4 font-semibold text-[#9f2945]">
          {error}
        </div>
      )}

      {location && (
        <section className="grid gap-6 lg:grid-cols-[1fr_380px]">
          <div className="min-w-0">
            <div className="surface overflow-hidden">
              <img
                className="h-72 w-full object-cover"
                src={location.imageUrl || fallbackImage}
                alt={location.name}
              />
              <div className="p-5">
                <p className="mb-2 inline-flex rounded-lg bg-[#dff4eb] px-3 py-1 text-sm font-bold text-[#0c684f]">
                  {location.availableSlots} slots open
                </p>
                <h1 className="break-words text-4xl font-black text-[#17211d]">
                  {location.name}
                </h1>
                <p className="mt-3 flex items-start gap-2 text-[#4d5b55]">
                  <MapPin className="mt-1 shrink-0" size={18} />
                  <span className="break-words">{location.address}</span>
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {location.amenities?.map((amenity) => (
                    <span
                      className="rounded-lg border border-[#dbe3df] px-2 py-1 text-sm font-semibold text-[#4d5b55]"
                      key={amenity}
                    >
                      {amenity}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="surface mt-6 p-5">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-2xl font-black text-[#17211d]">Choose Slot</h2>
                  <p className="text-sm text-[#5d6a65]">Green slots can be booked now.</p>
                </div>
                <button
                  className="button-secondary text-sm"
                  onClick={fetchLocation}
                  type="button"
                >
                  <RefreshCw size={16} />
                  Refresh
                </button>
              </div>

              <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6">
                {slots.map((slot) => {
                  const isAvailable = slot.availabilityStatus === 'available'
                  const isSelected = selectedSlotId === slot._id
                  return (
                    <button
                      className={`aspect-[5/4] rounded-lg border p-2 text-left text-sm font-bold transition ${
                        isSelected
                          ? 'border-[#0f8a6a] bg-[#dff4eb] text-[#0c684f]'
                          : isAvailable
                            ? 'border-[#cbd8d2] bg-white text-[#31413a] hover:border-[#0f8a6a]'
                            : 'cursor-not-allowed border-[#dbe3df] bg-[#eef1f0] text-[#7a8580]'
                      }`}
                      disabled={!isAvailable}
                      key={slot._id}
                      onClick={() => setSelectedSlotId(slot._id)}
                      type="button"
                    >
                      <span className="block">{slot.slotNumber}</span>
                      <span className="mt-1 block text-xs font-semibold">{slot.level}</span>
                      <span className="mt-2 block">
                        <StatusPill status={slot.availabilityStatus} />
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

          <aside className="surface p-5 lg:sticky lg:top-24 lg:self-start">
            <h2 className="text-2xl font-black text-[#17211d]">Booking Details</h2>
            <div className="mt-4 grid gap-3">
              <label className="grid gap-1 text-sm font-bold text-[#31413a]">
                Date
                <input
                  className="field"
                  min={defaultWindow.date}
                  onChange={(event) => updateFilter('date', event.target.value)}
                  type="date"
                  value={filters.date}
                />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="grid gap-1 text-sm font-bold text-[#31413a]">
                  Start
                  <input
                    className="field"
                    onChange={(event) => updateFilter('startTime', event.target.value)}
                    type="time"
                    value={filters.startTime}
                  />
                </label>
                <label className="grid gap-1 text-sm font-bold text-[#31413a]">
                  End
                  <input
                    className="field"
                    onChange={(event) => updateFilter('endTime', event.target.value)}
                    type="time"
                    value={filters.endTime}
                  />
                </label>
              </div>
            </div>

            <form className="mt-5 grid gap-4" onSubmit={handleBooking}>
              <label className="grid gap-1 text-sm font-bold text-[#31413a]">
                Vehicle Number
                <input
                  className="field uppercase"
                  onChange={(event) => setVehicleNumber(event.target.value)}
                  placeholder="MH12AB1234"
                  required
                  type="text"
                  value={vehicleNumber}
                />
              </label>
              <label className="grid gap-1 text-sm font-bold text-[#31413a]">
                Vehicle Type
                <select
                  className="field"
                  onChange={(event) => setVehicleType(event.target.value)}
                  value={vehicleType}
                >
                  <option value="car">Car</option>
                  <option value="bike">Bike</option>
                  <option value="ev">EV</option>
                </select>
              </label>

              <div className="border border-[#dbe3df] bg-[#f8fbfa] p-4">
                <p className="text-sm font-bold text-[#5d6a65]">Selected Slot</p>
                <p className="mt-1 text-2xl font-black text-[#17211d]">
                  {selectedSlot?.slotNumber || 'None'}
                </p>
                <p className="mt-1 text-sm text-[#5d6a65]">
                  Rate: {formatCurrency(location.hourlyRate)} per hour
                </p>
              </div>

              <button
                className="button-accent"
                disabled={submitting || !selectedSlotId}
                type="submit"
              >
                {submitting ? (
                  'Booking...'
                ) : (
                  <>
                    <Car size={18} />
                    Confirm Booking
                  </>
                )}
              </button>
            </form>

            {confirmation && (
              <div className="mt-5 rounded-lg border border-[#a7dccb] bg-[#dff4eb] p-4 text-[#0c684f]">
                <p className="flex items-center gap-2 font-black">
                  <CalendarCheck size={18} />
                  Booking Confirmed
                </p>
                <p className="mt-2 break-words text-sm font-bold">
                  ID: {confirmation.bookingId}
                </p>
                <p className="mt-1 text-sm">
                  Slot {confirmation.slotId?.slotNumber} is reserved for {filters.startTime} -{' '}
                  {filters.endTime}.
                </p>
              </div>
            )}
          </aside>
        </section>
      )}
    </div>
  )
}

export default LocationBooking
