import { useEffect, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { technicianApi, ticketApi, installationApi } from '../../services/api'
import { formatDate, statusColor, getError } from '../../utils/helpers'
import { PageHeader, Table, Badge, Spinner, EmptyState } from '../../components/common/UI'
import toast from 'react-hot-toast'
import { Ticket, Wrench, CheckCircle, Clock, AlertCircle } from 'lucide-react'

// ── Technician Dashboard ─────────────────────────────────────────────────────
export function TechnicianDashboard() {
  const { user } = useAuth()
  const [data, setData] = useState({ tech: null, tickets: [], installs: [] })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        const t = await technicianApi.getByUserId(user.id)
        const tid = t.data.data?.id
        const [tickets, installs] = await Promise.all([
          ticketApi.getByTech(tid),
          installationApi.getByTech(tid),
        ])
        setData({ tech: t.data.data, tickets: tickets.data.data || [], installs: installs.data.data || [] })
      } catch (_) {}
      finally { setLoading(false) }
    }
    load()
  }, [user])

  if (loading) return <div className="flex justify-center py-16"><Spinner size="lg" /></div>

  const openTickets = data.tickets.filter(t => ['OPEN','ASSIGNED','IN_PROGRESS'].includes(t.status)).length
  const doneTickets = data.tickets.filter(t => t.status === 'RESOLVED').length
  const pendingInstall = data.installs.filter(i => i.status === 'scheduled').length

  return (
    <div className="space-y-6 fade-in">
      <div>
        <h1 className="text-xl font-bold text-slate-800">Dashboard Teknisi</h1>
        <p className="text-sm text-slate-500 mt-0.5">Halo, {user?.name}! Spesialisasi: {data.tech?.specialization || '-'}</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { icon: AlertCircle, label: 'Tiket Aktif',    value: openTickets,   color: 'bg-orange-500' },
          { icon: CheckCircle, label: 'Tiket Selesai',  value: doneTickets,   color: 'bg-emerald-500' },
          { icon: Clock,       label: 'Jadwal Instalasi', value: pendingInstall, color: 'bg-primary-500' },
        ].map((s, i) => (
          <div key={i} className="stat-card">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">{s.label}</p>
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${s.color}`}>
                <s.icon className="w-4 h-4 text-white" />
              </div>
            </div>
            <p className="text-3xl font-bold text-slate-800">{s.value}</p>
          </div>
        ))}
      </div>

      {/* Recent tickets */}
      <div className="card p-5">
        <h3 className="font-semibold text-slate-800 mb-4">Tiket Terbaru</h3>
        {data.tickets.length === 0
          ? <p className="text-sm text-slate-400 text-center py-6">Tidak ada tiket yang ditugaskan</p>
          : (
            <div className="space-y-3">
              {data.tickets.slice(0, 5).map(t => (
                <div key={t.id} className="flex items-center gap-3 p-3 rounded-xl bg-slate-50">
                  <div className={`w-2 h-2 rounded-full ${t.priority === 'CRITICAL' ? 'bg-red-500' : t.priority === 'HIGH' ? 'bg-orange-500' : 'bg-slate-300'}`} />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-slate-800">{t.title}</p>
                    <p className="text-xs text-slate-400">{t.customer?.user?.name}</p>
                  </div>
                  <Badge label={t.status} className={statusColor[t.status]} />
                </div>
              ))}
            </div>
          )
        }
      </div>
    </div>
  )
}

// ── Technician Tickets ───────────────────────────────────────────────────────
export function TechnicianTicketsPage() {
  const { user } = useAuth()
  const [tickets, setTickets] = useState([])
  const [techId, setTechId] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        const t = await technicianApi.getByUserId(user.id)
        const tid = t.data.data?.id
        setTechId(tid)
        const r = await ticketApi.getByTech(tid)
        setTickets(r.data.data || [])
      } catch (_) {}
      finally { setLoading(false) }
    }
    load()
  }, [user])

  const handleStatus = async (ticketId, status) => {
    try {
      await ticketApi.updateStatus(ticketId, status)
      toast.success('Status diupdate')
      setTickets(prev => prev.map(t => t.id === ticketId ? { ...t, status } : t))
    } catch (err) { toast.error(getError(err)) }
  }

  const STATUSES = ['OPEN','ASSIGNED','IN_PROGRESS','RESOLVED','CLOSED']

  return (
    <div className="space-y-6 fade-in">
      <PageHeader title="Tiket Saya" subtitle="Tiket gangguan yang ditugaskan kepada Anda" />
      <div className="card">
        {loading ? <div className="flex justify-center py-16"><Spinner size="lg" /></div> : (
          <Table headers={['Judul', 'Pelanggan', 'Prioritas', 'Status', 'Tanggal']}
            empty={!tickets.length && <EmptyState icon={Ticket} title="Tidak ada tiket" description="Belum ada tiket yang ditugaskan" />}>
            {tickets.map(t => (
              <tr key={t.id} className="hover:bg-slate-50/50">
                <td className="table-td">
                  <p className="font-medium text-sm">{t.title}</p>
                  <p className="text-xs text-slate-400 max-w-xs truncate">{t.description}</p>
                </td>
                <td className="table-td text-sm">{t.customer?.user?.name || '-'}</td>
                <td className="table-td"><Badge label={t.priority} className={statusColor[t.priority]} /></td>
                <td className="table-td">
                  <select value={t.status} onChange={e => handleStatus(t.id, e.target.value)}
                    className="text-xs px-2 py-1 rounded-lg border border-slate-200 bg-white focus:outline-none">
                    {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </td>
                <td className="table-td text-xs text-slate-400">{formatDate(t.createdAt)}</td>
              </tr>
            ))}
          </Table>
        )}
      </div>
    </div>
  )
}

// ── Technician Installations ─────────────────────────────────────────────────
export function TechnicianInstallationsPage() {
  const { user } = useAuth()
  const [installs, setInstalls] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        const t = await technicianApi.getByUserId(user.id)
        const r = await installationApi.getByTech(t.data.data?.id)
        setInstalls(r.data.data || [])
      } catch (_) {}
      finally { setLoading(false) }
    }
    load()
  }, [user])

  const handleStatus = async (id, status) => {
    try {
      await installationApi.updateStatus(id, status)
      toast.success('Status diupdate')
      setInstalls(prev => prev.map(i => i.id === id ? { ...i, status } : i))
    } catch (err) { toast.error(getError(err)) }
  }

  return (
    <div className="space-y-6 fade-in">
      <PageHeader title="Jadwal Instalasi" subtitle="Jadwal pemasangan yang ditugaskan kepada Anda" />
      <div className="card">
        {loading ? <div className="flex justify-center py-16"><Spinner size="lg" /></div> : (
          <Table headers={['Pelanggan', 'Tanggal', 'Status', 'Catatan']}
            empty={!installs.length && <EmptyState icon={Wrench} title="Tidak ada jadwal" description="Belum ada jadwal instalasi" />}>
            {installs.map(i => (
              <tr key={i.id} className="hover:bg-slate-50/50">
                <td className="table-td">
                  <p className="font-medium text-sm">{i.customer?.user?.name || '-'}</p>
                  <p className="text-xs text-slate-400">{i.customer?.address}</p>
                </td>
                <td className="table-td text-sm">{formatDate(i.scheduledDate)}</td>
                <td className="table-td">
                  <select value={i.status} onChange={e => handleStatus(i.id, e.target.value)}
                    className="text-xs px-2 py-1 rounded-lg border border-slate-200 bg-white focus:outline-none">
                    <option value="scheduled">Scheduled</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </td>
                <td className="table-td text-xs text-slate-400 max-w-xs truncate">{i.notes || '-'}</td>
              </tr>
            ))}
          </Table>
        )}
      </div>
    </div>
  )
}
