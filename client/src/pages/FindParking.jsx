import { Clock3, MapPinned, RefreshCw, Search, ShieldCheck } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { io } from 'socket.io-client'
import LocationCard from '../components/LocationCard.jsx'
import api, { getErrorMessage, SOCKET_URL } from '../lib/api.js'
import { getDefaultParkingWindow } from '../lib/time.js'

function FindParking() {
  const [filters, setFilters] = useState(getDefaultParkingWindow)
  const [locations, setLocations] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const totalAvailable = useMemo(
    () => locations.reduce((sum, location) => sum + Number(location.availableSlots || 0), 0),
    [locations]
  )

  const fetchLocations = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const { data } = await api.get('/locations', { params: filters })
      setLocations(data.locations || [])
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [filters])

  useEffect(() => {
    fetchLocations()
  }, [fetchLocations])

  useEffect(() => {
    const socket = io(SOCKET_URL, { transports: ['websocket'] })
    socket.on('availability:changed', fetchLocations)

    return () => {
      socket.disconnect()
    }
  }, [fetchLocations])

  const updateFilter = (field, value) => {
    setFilters((current) => ({ ...current, [field]: value }))
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <section className="hero-panel">
        <img
          className="absolute inset-0 h-full w-full object-cover opacity-35"
          src="https://images.unsplash.com/photo-1506521781263-d8422e82f27a?auto=format&fit=crop&w=1600&q=80"
          alt="Parking garage"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#102e29] via-[#102e29]/88 to-[#102e29]/42" />
        <div className="relative grid gap-6 p-5 sm:p-7 lg:grid-cols-[1fr_360px] lg:items-end lg:p-8">
          <div className="min-w-0 py-5">
            <p className="eyebrow mb-4 bg-white/14 text-white ring-1 ring-white/20">
              Live parking availability
            </p>
            <h1 className="max-w-3xl break-words text-4xl font-black leading-tight text-white sm:text-5xl">
              Reserve a parking slot before you arrive.
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-[#dce9e4]">
              Choose a location, time window, and slot. Your booking ID is ready at the gate.
            </p>
            <div className="mt-6 flex flex-wrap gap-3 text-sm font-bold text-[#e8f2ee]">
              <span className="inline-flex items-center gap-2 rounded-lg bg-white/12 px-3 py-2 ring-1 ring-white/18">
                <MapPinned size={16} />
                Malls, hospitals, colleges
              </span>
              <span className="inline-flex items-center gap-2 rounded-lg bg-white/12 px-3 py-2 ring-1 ring-white/18">
                <ShieldCheck size={16} />
                Confirmed slot ID
              </span>
            </div>
          </div>

          <div className="rounded-lg border border-white/25 bg-white/95 p-4 shadow-[0_18px_36px_rgba(0,0,0,0.20)]">
            <div className="mb-3 flex items-center gap-2 text-[#17211d]">
              <Clock3 size={18} className="text-[#0f8a6a]" />
              <p className="font-black">Find your time window</p>
            </div>
            <div className="grid gap-3">
            <label className="grid gap-1 text-sm font-bold text-[#31413a]">
              Date
              <input
                className="field"
                min={getDefaultParkingWindow().date}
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
            <button
              className="button-primary"
              onClick={fetchLocations}
              type="button"
            >
              <Search size={18} />
              Check Availability
            </button>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-4 py-6 sm:grid-cols-3">
        <div className="stat-tile">
          <p className="text-sm font-bold text-[#5d6a65]">Locations</p>
          <p className="mt-1 text-3xl font-black text-[#17211d]">{locations.length}</p>
        </div>
        <div className="stat-tile">
          <p className="text-sm font-bold text-[#5d6a65]">Open Slots</p>
          <p className="mt-1 text-3xl font-black text-[#0f8a6a]">{totalAvailable}</p>
        </div>
        <div className="stat-tile">
          <p className="text-sm font-bold text-[#5d6a65]">Window</p>
          <p className="mt-1 break-words text-lg font-black text-[#17211d]">
            {filters.startTime} - {filters.endTime}
          </p>
        </div>
      </section>

      {error && (
        <div className="mb-6 rounded-lg border border-[#f3b9c8] bg-[#fde8ee] p-4 font-semibold text-[#9f2945]">
          {error}
        </div>
      )}

      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-2xl font-black text-[#17211d]">Parking Locations</h2>
        <button
          className="button-secondary text-sm"
          onClick={fetchLocations}
          type="button"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div key={item} className="h-96 animate-pulse rounded-lg bg-[#e7efeb]" />
          ))}
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {locations.map((location) => (
            <LocationCard key={location._id} filters={filters} location={location} />
          ))}
        </div>
      )}
    </div>
  )
}

export default FindParking
