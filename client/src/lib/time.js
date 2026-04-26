const pad = (value) => String(value).padStart(2, '0')

export const toDateInput = (date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`

export const toTimeInput = (date) => `${pad(date.getHours())}:${pad(date.getMinutes())}`

export const getDefaultParkingWindow = () => {
  const start = new Date()
  start.setMinutes(0, 0, 0)
  start.setHours(start.getHours() + 1)

  const end = new Date(start)
  end.setHours(end.getHours() + 2)

  return {
    date: toDateInput(start),
    startTime: toTimeInput(start),
    endTime: toTimeInput(end),
  }
}

export const formatCurrency = (amount = 0) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount)

export const formatBookingDate = (booking) => {
  if (!booking?.startsAt) {
    return `${booking?.date || ''} ${booking?.startTime || ''} - ${booking?.endTime || ''}`
  }

  const date = new Date(booking.startsAt)
  return `${date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })}, ${booking.startTime} - ${booking.endTime}`
}
