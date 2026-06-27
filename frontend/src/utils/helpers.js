// Format Rupiah
export const formatRupiah = (amount) => {
  if (!amount && amount !== 0) return '-'
  return new Intl.NumberFormat('id-ID', {
    style: 'currency', currency: 'IDR', minimumFractionDigits: 0
  }).format(amount)
}

// Format date
export const formatDate = (dateStr) => {
  if (!dateStr) return '-'
  return new Date(dateStr).toLocaleDateString('id-ID', {
    day: '2-digit', month: 'long', year: 'numeric'
  })
}

// Format datetime
export const formatDateTime = (dateStr) => {
  if (!dateStr) return '-'
  return new Date(dateStr).toLocaleString('id-ID', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  })
}

// Status badge color mapping
export const statusColor = {
  // bill
  unpaid:  'bg-yellow-50 text-yellow-700 border border-yellow-200',
  paid:    'bg-green-50 text-green-700 border border-green-200',
  overdue: 'bg-red-50 text-red-700 border border-red-200',
  cancelled: 'bg-red-50 text-red-700 border border-red-200',
  // payment
  pending: 'bg-yellow-50 text-yellow-700 border border-yellow-200',
  success: 'bg-green-50 text-green-700 border border-green-200',
  failed:  'bg-red-50 text-red-700 border border-red-200',
  // subscription
  active:    'bg-green-50 text-green-700 border border-green-200',
  pending:   'bg-yellow-50 text-yellow-700 border border-yellow-200',
  inactive:  'bg-slate-50 text-slate-600 border border-slate-200',
  expired:   'bg-red-50 text-red-700 border border-red-200',
  cancelled: 'bg-red-50 text-red-700 border border-red-200',
  // ticket
  OPEN:        'bg-blue-50 text-blue-700 border border-blue-200',
  ASSIGNED:    'bg-purple-50 text-purple-700 border border-purple-200',
  IN_PROGRESS: 'bg-orange-50 text-orange-700 border border-orange-200',
  RESOLVED:    'bg-green-50 text-green-700 border border-green-200',
  CLOSED:      'bg-slate-50 text-slate-600 border border-slate-200',
  // priority
  LOW:      'bg-slate-50 text-slate-600 border border-slate-200',
  MEDIUM:   'bg-blue-50 text-blue-700 border border-blue-200',
  HIGH:     'bg-orange-50 text-orange-700 border border-orange-200',
  CRITICAL: 'bg-red-50 text-red-700 border border-red-200',
  // installation
  scheduled:  'bg-blue-50 text-blue-700 border border-blue-200',
  completed:  'bg-green-50 text-green-700 border border-green-200',
}

export const getError = (err) =>
  err?.response?.data?.message || err?.message || 'Terjadi kesalahan'
