import { useEffect, useState } from 'react'
import { ticketApi, technicianApi } from '../../services/api'
import { statusColor, formatDateTime, getError } from '../../utils/helpers'
import { PageHeader, Table, Badge, Spinner, EmptyState, Modal, FormField } from '../../components/common/UI'
import toast from 'react-hot-toast'
import { Ticket, UserCheck, RefreshCw } from 'lucide-react'

const STATUSES = ['OPEN','ASSIGNED','IN_PROGRESS','RESOLVED','CLOSED']
const PRIORITIES = ['LOW','MEDIUM','HIGH','CRITICAL']

export default function AdminTicketsPage() {
  const [tickets, setTickets] = useState([])
  const [technicians, setTechnicians] = useState([])
  const [loading, setLoading] = useState(true)
  const [filterStatus, setFilterStatus] = useState('all')
  const [filterPriority, setFilterPriority] = useState('all')
  const [assignModal, setAssignModal] = useState({ open: false, ticketId: null })
  const [selectedTech, setSelectedTech] = useState('')
  const [assigning, setAssigning] = useState(false)

  const load = async () => {
    try {
      const [t, tech] = await Promise.all([ticketApi.getAll(), technicianApi.getAll()])
      setTickets(t.data.data || [])
      setTechnicians(tech.data.data || [])
    } catch (_) { toast.error('Gagal memuat data') }
    finally { setLoading(false) }
  }
  useEffect(() => { load() }, [])

  const filtered = tickets.filter(t => {
    if (filterStatus !== 'all' && t.status !== filterStatus) return false
    if (filterPriority !== 'all' && t.priority !== filterPriority) return false
    return true
  })

  const handleAssign = async (e) => {
    e.preventDefault(); setAssigning(true)
    try {
      await ticketApi.assign(assignModal.ticketId, Number(selectedTech))
      toast.success('Teknisi ditugaskan')
      setAssignModal({ open: false }); load()
    } catch (err) { toast.error(getError(err)) }
    finally { setAssigning(false) }
  }

  const handleStatusChange = async (ticketId, status) => {
    try {
      await ticketApi.updateStatus(ticketId, status)
      toast.success('Status diupdate')
      load()
    } catch (err) { toast.error(getError(err)) }
  }

  return (
    <div className="space-y-6 fade-in">
      <PageHeader title="Tiket Gangguan" subtitle="Kelola dan tindaklanjuti laporan gangguan pelanggan" />

      <div className="flex flex-wrap gap-3">
        <select className="input w-44" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
          <option value="all">Semua Status</option>
          {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        <select className="input w-44" value={filterPriority} onChange={e => setFilterPriority(e.target.value)}>
          <option value="all">Semua Prioritas</option>
          {PRIORITIES.map(p => <option key={p} value={p}>{p}</option>)}
        </select>
      </div>

      <div className="card">
        {loading ? (
          <div className="flex justify-center py-16"><Spinner size="lg" /></div>
        ) : (
          <Table
            headers={['Judul', 'Pelanggan', 'Prioritas', 'Status', 'Teknisi', 'Tanggal', 'Aksi']}
            empty={!filtered.length && <EmptyState icon={Ticket} title="Tidak ada tiket" />}
          >
            {filtered.map(t => (
              <tr key={t.id} className="hover:bg-slate-50/50 transition-colors">
                <td className="table-td">
                  <p className="font-medium text-slate-800 text-sm">{t.title}</p>
                  <p className="text-xs text-slate-400 truncate max-w-xs">{t.description}</p>
                </td>
                <td className="table-td text-sm">{t.customer?.user?.name || '-'}</td>
                <td className="table-td"><Badge label={t.priority} className={statusColor[t.priority]} /></td>
                <td className="table-td">
                  <select
                    value={t.status}
                    onChange={e => handleStatusChange(t.id, e.target.value)}
                    className="text-xs px-2 py-1 rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-1 focus:ring-primary-400"
                  >
                    {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </td>
                <td className="table-td text-sm">{t.technician?.user?.name || <span className="text-slate-300">Belum ditugaskan</span>}</td>
                <td className="table-td text-xs text-slate-400">{formatDateTime(t.createdAt)}</td>
                <td className="table-td">
                  <button onClick={() => { setAssignModal({ open: true, ticketId: t.id }); setSelectedTech('') }}
                    className="btn-secondary text-xs py-1 px-2">
                    <UserCheck className="w-3 h-3" /> Tugaskan
                  </button>
                </td>
              </tr>
            ))}
          </Table>
        )}
      </div>

      <Modal open={assignModal.open} onClose={() => setAssignModal({ open: false })} title="Tugaskan Teknisi" size="sm">
        <form onSubmit={handleAssign} className="space-y-4">
          <FormField label="Pilih Teknisi">
            <select className="input" value={selectedTech} onChange={e => setSelectedTech(e.target.value)} required>
              <option value="">-- Pilih Teknisi --</option>
              {technicians.map(t => (
                <option key={t.id} value={t.id}>{t.user?.name} — {t.specialization}</option>
              ))}
            </select>
          </FormField>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" className="btn-secondary" onClick={() => setAssignModal({ open: false })}>Batal</button>
            <button type="submit" disabled={assigning} className="btn-primary">
              {assigning ? <Spinner size="sm" /> : <UserCheck className="w-4 h-4" />} Tugaskan
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
