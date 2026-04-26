import { CalendarCheck, RefreshCw, XCircle } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import StatusPill from '../components/StatusPill.jsx'
import api, { getErrorMessage } from '../lib/api.js'
import { formatBookingDate, formatCurrency } from '../lib/time.js'

const fallbackImage =
  'https://images.unsplash.com/photo-1573348722427-f1d6819fdf98?auto=format&fit=crop&w=1200&q=80'

function Dashboard() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const activeBookings = useMemo(
    () => bookings.filter((booking) => booking.status === 'booked').length,
    [bookings]
  )

  const fetchBookings = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const { data } = await api.get('/bookings/my')
      setBookings(data.bookings || [])
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchBookings()
  }, [fetchBookings])

  const cancelBooking = async (bookingId) => {
    setError('')

    try {
      const { data } = await api.patch(`/bookings/${bookingId}/cancel`)
      setBookings((current) =>
        current.map((booking) => (booking._id === bookingId ? data.booking : booking))
      )
    } catch (err) {
      setError(getErrorMessage(err))
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <section className="mb-6 grid gap-4 sm:grid-cols-3">
        <div className="stat-tile">
          <p className="text-sm font-bold text-[#5d6a65]">Total Bookings</p>
          <p className="mt-1 text-3xl font-black text-[#17211d]">{bookings.length}</p>
        </div>
        <div className="stat-tile">
          <p className="text-sm font-bold text-[#5d6a65]">Active</p>
          <p className="mt-1 text-3xl font-black text-[#0f8a6a]">{activeBookings}</p>
        </div>
        <div className="stat-tile">
          <p className="text-sm font-bold text-[#5d6a65]">Latest ID</p>
          <p className="mt-1 break-words text-lg font-black text-[#17211d]">
            {bookings[0]?.bookingId || 'None'}
          </p>
        </div>
      </section>

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="eyebrow mb-2 bg-[#dff4eb] text-[#0c684f]">
            Driver dashboard
          </p>
          <h1 className="text-4xl font-black text-[#17211d]">Your Bookings</h1>
        </div>
        <button
          className="button-secondary text-sm"
          onClick={fetchBookings}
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
        <div className="h-80 animate-pulse rounded-lg bg-[#e7efeb]" />
      ) : bookings.length === 0 ? (
        <div className="surface p-8 text-center">
          <CalendarCheck className="mx-auto text-[#0f8a6a]" size={38} />
          <h2 className="mt-3 text-2xl font-black text-[#17211d]">No bookings yet</h2>
          <p className="mt-2 text-[#5d6a65]">Book a slot from the locations page.</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {bookings.map((booking) => (
            <article
              className="grid gap-4 rounded-lg border border-[#dbe3df] bg-white p-4 shadow-[0_14px_34px_rgba(35,50,43,0.07)] transition hover:-translate-y-0.5 hover:shadow-[0_20px_42px_rgba(35,50,43,0.11)] md:grid-cols-[180px_1fr_auto]"
              key={booking._id}
            >
              <img
                className="h-36 w-full rounded-lg object-cover md:h-full"
                src={booking.locationId?.imageUrl || fallbackImage}
                alt={booking.locationId?.name || 'Parking location'}
              />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusPill status={booking.status} />
                  <span className="rounded-lg bg-[#dceff6] px-2 py-1 text-xs font-bold text-[#087c9b]">
                    {booking.vehicleType}
                  </span>
                </div>
                <h2 className="mt-3 break-words text-2xl font-black text-[#17211d]">
                  {booking.locationId?.name}
                </h2>
                <p className="mt-1 break-words text-sm text-[#5d6a65]">
                  {booking.locationId?.address}
                </p>
                <div className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
                  <p>
                    <span className="font-bold text-[#31413a]">Booking ID:</span>{' '}
                    <span className="break-words">{booking.bookingId}</span>
                  </p>
                  <p>
                    <span className="font-bold text-[#31413a]">Slot:</span>{' '}
                    {booking.slotId?.slotNumber}
                  </p>
                  <p>
                    <span className="font-bold text-[#31413a]">Time:</span>{' '}
                    {formatBookingDate(booking)}
                  </p>
                  <p>
                    <span className="font-bold text-[#31413a]">Amount:</span>{' '}
                    {formatCurrency(booking.totalAmount)}
                  </p>
                </div>
              </div>
              <div className="flex items-start md:justify-end">
                {booking.status === 'booked' && (
                  <button
                    className="inline-flex items-center gap-2 rounded-lg border border-[#f3b9c8] bg-[#fde8ee] px-3 py-2 text-sm font-bold text-[#9f2945] hover:bg-[#fad6e0]"
                    onClick={() => cancelBooking(booking._id)}
                    type="button"
                  >
                    <XCircle size={16} />
                    Cancel
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}

export default Dashboard
