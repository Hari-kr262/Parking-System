import { Building2, Plus, RefreshCw, Wrench } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import StatusPill from '../components/StatusPill.jsx'
import api, { getErrorMessage } from '../lib/api.js'
import { formatBookingDate, formatCurrency, getDefaultParkingWindow } from '../lib/time.js'

const emptyLocation = {
  name: '',
  address: '',
  zone: 'Mall',
  hourlyRate: 40,
  totalSlots: 10,
  imageUrl: '',
  amenities: 'Security, CCTV',
}

function AdminPanel() {
  const [metrics, setMetrics] = useState(null)
  const [locations, setLocations] = useState([])
  const [bookings, setBookings] = useState([])
  const [selectedLocationId, setSelectedLocationId] = useState('')
  const [selectedDetails, setSelectedDetails] = useState(null)
  const [form, setForm] = useState(emptyLocation)
  const [slotCount, setSlotCount] = useState(1)
  const [slotType, setSlotType] = useState('standard')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchAdmin = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const [metricsResponse, locationsResponse, bookingsResponse] = await Promise.all([
        api.get('/admin/metrics'),
        api.get('/admin/locations'),
        api.get('/admin/bookings'),
      ])
      setMetrics(metricsResponse.data.metrics)
      setLocations(locationsResponse.data.locations || [])
      setBookings(bookingsResponse.data.bookings || [])

      if (!selectedLocationId && locationsResponse.data.locations?.[0]) {
        setSelectedLocationId(locationsResponse.data.locations[0]._id)
      }
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [selectedLocationId])

  const fetchSelectedDetails = useCallback(async () => {
    if (!selectedLocationId) {
      setSelectedDetails(null)
      return
    }

    try {
      const { data } = await api.get(`/locations/${selectedLocationId}`, {
        params: getDefaultParkingWindow(),
      })
      setSelectedDetails(data)
    } catch (err) {
      setError(getErrorMessage(err))
    }
  }, [selectedLocationId])

  useEffect(() => {
    fetchAdmin()
  }, [fetchAdmin])

  useEffect(() => {
    fetchSelectedDetails()
  }, [fetchSelectedDetails])

  const updateForm = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }))
  }

  const createLocation = async (event) => {
    event.preventDefault()
    setError('')

    try {
      const payload = {
        ...form,
        hourlyRate: Number(form.hourlyRate),
        totalSlots: Number(form.totalSlots),
        amenities: form.amenities
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean),
      }
      await api.post('/admin/locations', payload)
      setForm(emptyLocation)
      fetchAdmin()
    } catch (err) {
      setError(getErrorMessage(err))
    }
  }

  const addSlots = async () => {
    if (!selectedLocationId) return

    try {
      await api.post(`/admin/locations/${selectedLocationId}/slots`, {
        count: Number(slotCount),
        type: slotType,
      })
      fetchAdmin()
      fetchSelectedDetails()
    } catch (err) {
      setError(getErrorMessage(err))
    }
  }

  const toggleSlotStatus = async (slot) => {
    try {
      await api.patch(`/admin/slots/${slot._id}`, {
        status: slot.status === 'maintenance' ? 'available' : 'maintenance',
      })
      fetchAdmin()
      fetchSelectedDetails()
    } catch (err) {
      setError(getErrorMessage(err))
    }
  }

  const changeBookingStatus = async (bookingId, status) => {
    try {
      const { data } = await api.patch(`/admin/bookings/${bookingId}/status`, { status })
      setBookings((current) =>
        current.map((booking) => (booking._id === bookingId ? data.booking : booking))
      )
      fetchAdmin()
    } catch (err) {
      setError(getErrorMessage(err))
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="eyebrow mb-2 bg-[#fff3c4] text-[#725c08]">
            Admin management
          </p>
          <h1 className="text-4xl font-black text-[#17211d]">Parking Operations</h1>
        </div>
        <button
          className="button-secondary text-sm"
          onClick={fetchAdmin}
          type="button"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="mb-5 rounded-lg border border-[#f3b9c8] bg-[#fde8ee] p-4 font-semibold text-[#9f2945]">
          {error}
        </div>
      )}

      {loading ? (
        <div className="h-96 animate-pulse rounded-lg bg-[#e7efeb]" />
      ) : (
        <>
          <section className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {[
              ['Locations', metrics?.locations],
              ['Slots', metrics?.totalSlots],
              ['Active', metrics?.activeBookings],
              ['Bookings', metrics?.totalBookings],
              ['Users', metrics?.users],
            ].map(([label, value]) => (
                <div className="stat-tile" key={label}>
                <p className="text-sm font-bold text-[#5d6a65]">{label}</p>
                <p className="mt-1 text-3xl font-black text-[#17211d]">{value || 0}</p>
              </div>
            ))}
          </section>

          <section className="grid gap-6 lg:grid-cols-[380px_1fr]">
            <form
              className="surface p-5"
              onSubmit={createLocation}
            >
              <div className="mb-4 flex items-center gap-2">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#0f8a6a] text-white shadow-[0_10px_20px_rgba(15,138,106,0.25)]">
                  <Building2 size={20} />
                </span>
                <h2 className="text-2xl font-black text-[#17211d]">Add Location</h2>
              </div>

              <div className="grid gap-3">
                <label className="grid gap-1 text-sm font-bold text-[#31413a]">
                  Name
                  <input
                    className="field"
                    onChange={(event) => updateForm('name', event.target.value)}
                    required
                    type="text"
                    value={form.name}
                  />
                </label>
                <label className="grid gap-1 text-sm font-bold text-[#31413a]">
                  Address
                  <textarea
                    className="field min-h-20"
                    onChange={(event) => updateForm('address', event.target.value)}
                    required
                    value={form.address}
                  />
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <label className="grid gap-1 text-sm font-bold text-[#31413a]">
                    Zone
                    <input
                      className="field"
                      onChange={(event) => updateForm('zone', event.target.value)}
                      value={form.zone}
                    />
                  </label>
                  <label className="grid gap-1 text-sm font-bold text-[#31413a]">
                    Slots
                    <input
                      className="field"
                      min="1"
                      onChange={(event) => updateForm('totalSlots', event.target.value)}
                      type="number"
                      value={form.totalSlots}
                    />
                  </label>
                </div>
                <label className="grid gap-1 text-sm font-bold text-[#31413a]">
                  Hourly Rate
                  <input
                    className="field"
                    min="0"
                    onChange={(event) => updateForm('hourlyRate', event.target.value)}
                    type="number"
                    value={form.hourlyRate}
                  />
                </label>
                <label className="grid gap-1 text-sm font-bold text-[#31413a]">
                  Image URL
                  <input
                    className="field"
                    onChange={(event) => updateForm('imageUrl', event.target.value)}
                    type="url"
                    value={form.imageUrl}
                  />
                </label>
                <label className="grid gap-1 text-sm font-bold text-[#31413a]">
                  Amenities
                  <input
                    className="field"
                    onChange={(event) => updateForm('amenities', event.target.value)}
                    value={form.amenities}
                  />
                </label>
              </div>

              <button
                className="button-primary mt-4 w-full"
                type="submit"
              >
                <Plus size={18} />
                Add Location
              </button>
            </form>

            <div className="grid gap-6">
              <section className="surface p-5">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-2xl font-black text-[#17211d]">Slots</h2>
                  <select
                    className="field"
                    onChange={(event) => setSelectedLocationId(event.target.value)}
                    value={selectedLocationId}
                  >
                    {locations.map((location) => (
                      <option key={location._id} value={location._id}>
                        {location.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="mb-4 grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
                  <input
                    className="field"
                    min="1"
                    onChange={(event) => setSlotCount(event.target.value)}
                    type="number"
                    value={slotCount}
                  />
                  <select
                    className="field"
                    onChange={(event) => setSlotType(event.target.value)}
                    value={slotType}
                  >
                    <option value="standard">Standard</option>
                    <option value="ev">EV</option>
                    <option value="accessible">Accessible</option>
                  </select>
                  <button
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#087c9b] px-4 py-2 font-bold text-white shadow-[0_10px_22px_rgba(8,124,155,0.18)] transition hover:bg-[#05677f]"
                    onClick={addSlots}
                    type="button"
                  >
                    <Plus size={16} />
                    Add
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
                  {selectedDetails?.slots?.map((slot) => (
                    <button
                      className="aspect-[5/4] rounded-lg border border-[#dbe3df] bg-[#f8fbfa] p-2 text-left text-sm shadow-sm transition hover:-translate-y-0.5 hover:border-[#0f8a6a] hover:shadow-md"
                      key={slot._id}
                      onClick={() => toggleSlotStatus(slot)}
                      type="button"
                    >
                      <span className="font-black text-[#17211d]">{slot.slotNumber}</span>
                      <span className="mt-1 block text-xs text-[#5d6a65]">{slot.type}</span>
                      <span className="mt-2 block">
                        <StatusPill status={slot.status === 'maintenance' ? 'maintenance' : 'available'} />
                      </span>
                    </button>
                  ))}
                </div>
              </section>

              <section className="surface p-5">
                <div className="mb-4 flex items-center gap-2">
                  <Wrench size={20} className="text-[#087c9b]" />
                  <h2 className="text-2xl font-black text-[#17211d]">Bookings</h2>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[760px] border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-[#dbe3df] text-[#5d6a65]">
                        <th className="py-3 pr-3">Booking</th>
                        <th className="py-3 pr-3">Driver</th>
                        <th className="py-3 pr-3">Location</th>
                        <th className="py-3 pr-3">Time</th>
                        <th className="py-3 pr-3">Amount</th>
                        <th className="py-3 pr-3">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {bookings.map((booking) => (
                        <tr className="border-b border-[#edf2ef]" key={booking._id}>
                          <td className="py-3 pr-3 font-bold text-[#17211d]">
                            {booking.bookingId}
                          </td>
                          <td className="py-3 pr-3">
                            <p className="font-semibold">{booking.userId?.name}</p>
                            <p className="text-xs text-[#5d6a65]">{booking.userId?.email}</p>
                          </td>
                          <td className="py-3 pr-3">{booking.locationId?.name}</td>
                          <td className="py-3 pr-3">{formatBookingDate(booking)}</td>
                          <td className="py-3 pr-3">{formatCurrency(booking.totalAmount)}</td>
                          <td className="py-3 pr-3">
                            <select
                              className="rounded-lg border border-[#cbd8d2] bg-white px-2 py-1 outline-none focus:border-[#0f8a6a] focus:ring-2 focus:ring-[#0f8a6a]/15"
                              onChange={(event) =>
                                changeBookingStatus(booking._id, event.target.value)
                              }
                              value={booking.status}
                            >
                              <option value="booked">Booked</option>
                              <option value="completed">Completed</option>
                              <option value="cancelled">Cancelled</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </div>
          </section>
        </>
      )}
    </div>
  )
}

export default AdminPanel
