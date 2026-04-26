const styles = {
  available: 'bg-[#dff4eb] text-[#0c684f] border-[#a7dccb]',
  booked: 'bg-[#fde8ee] text-[#9f2945] border-[#f3b9c8]',
  maintenance: 'bg-[#fff3c4] text-[#725c08] border-[#e8d275]',
  cancelled: 'bg-[#eef1f0] text-[#5b6762] border-[#d2d9d6]',
  completed: 'bg-[#dceff6] text-[#087c9b] border-[#abd7e5]',
}

function StatusPill({ status }) {
  const label = status ? status.charAt(0).toUpperCase() + status.slice(1) : 'Unknown'

  return (
    <span
      className={`inline-flex rounded-lg border px-2 py-1 text-xs font-bold ${
        styles[status] || styles.cancelled
      }`}
    >
      {label}
    </span>
  )
}

export default StatusPill
