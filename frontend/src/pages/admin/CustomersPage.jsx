import { useEffect, useState } from 'react'
import { customerApi } from '../../services/api'
import { statusColor, formatDate, getError } from '../../utils/helpers'
import { PageHeader, Table, ConfirmDialog, Badge, Spinner, EmptyState, Modal, FormField } from '../../components/common/UI'
import toast from 'react-hot-toast'
import { Users, Pencil, Trash2, Phone, MapPin } from 'lucide-react'

export default function CustomersPage() {
  const [customers, setCustomers] = useState([])
  const [filtered, setFiltered] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [confirm, setConfirm] = useState({ open: false, id: null })
  const [editModal, setEditModal] = useState({ open: false, data: null })
  const [editForm, setEditForm] = useState({ phone: '', address: '', status: 'active' })
  const [deleting, setDeleting] = useState(false)
  const [saving, setSaving] = useState(false)

  const load = async () => {
    try { const r = await customerApi.getAll(); setCustomers(r.data.data || []) }
    catch (_) { toast.error('Gagal memuat data') }
    finally { setLoading(false) }
  }
  useEffect(() => { load() }, [])

  useEffect(() => {
    let data = customers
    if (filterStatus !== 'all') data = data.filter(c => c.status === filterStatus)
    if (search) data = data.filter(c =>
      c.user?.name?.toLowerCase().includes(search.toLowerCase()) ||
      c.user?.email?.toLowerCase().includes(search.toLowerCase()) ||
      c.phone?.includes(search)
    )
    setFiltered(data)
  }, [customers, search, filterStatus])

  const openEdit = (c) => {
    setEditForm({ phone: c.phone || '', address: c.address || '', status: c.status })
    setEditModal({ open: true, data: c })
  }

  const handleEdit = async (e) => {
    e.preventDefault(); setSaving(true)
    try {
      await customerApi.update(editModal.data.id, editForm)
      toast.success('Data diupdate')
      setEditModal({ open: false })
      load()
    } catch (err) { toast.error(getError(err)) }
    finally { setSaving(false) }
  }

  const handleDelete = async () => {
    setDeleting(true)
    try {
      await customerApi.delete(confirm.id)
      toast.success('Pelanggan dihapus')
      setConfirm({ open: false }); load()
    } catch (err) { toast.error(getError(err)) }
    finally { setDeleting(false) }
  }

  return (
    <div className="space-y-6 fade-in">
      <PageHeader title="Kelola Pelanggan" subtitle={`${customers.length} pelanggan terdaftar`} />

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <input className="input max-w-xs" placeholder="Cari nama, email, telepon..." value={search} onChange={e => setSearch(e.target.value)} />
        <select className="input w-40" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
          <option value="all">Semua Status</option>
          <option value="active">Aktif</option>
          <option value="inactive">Nonaktif</option>
        </select>
      </div>

      <div className="card">
        {loading ? (
          <div className="flex justify-center py-16"><Spinner size="lg" /></div>
        ) : (
          <Table
            headers={['Pelanggan', 'Kontak', 'Alamat', 'Status', 'Terdaftar', 'Aksi']}
            empty={!filtered.length && <EmptyState icon={Users} title="Tidak ada data pelanggan" />}
          >
            {filtered.map(c => (
              <tr key={c.id} className="hover:bg-slate-50/50 transition-colors">
                <td className="table-td">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 text-xs font-bold">
                      {c.user?.name?.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-medium text-slate-800 text-sm">{c.user?.name}</p>
                      <p className="text-xs text-slate-400">{c.user?.email}</p>
                    </div>
                  </div>
                </td>
                <td className="table-td">
                  {c.phone ? (
                    <div className="flex items-center gap-1 text-xs text-slate-500">
                      <Phone className="w-3 h-3" /> {c.phone}
                    </div>
                  ) : <span className="text-slate-300">-</span>}
                </td>
                <td className="table-td">
                  {c.address ? (
                    <div className="flex items-center gap-1 text-xs text-slate-500 max-w-xs truncate">
                      <MapPin className="w-3 h-3 flex-shrink-0" /> {c.address}
                    </div>
                  ) : <span className="text-slate-300">-</span>}
                </td>
                <td className="table-td"><Badge label={c.status} className={statusColor[c.status]} /></td>
                <td className="table-td text-xs text-slate-400">{formatDate(c.createdAt)}</td>
                <td className="table-td">
                  <div className="flex gap-1">
                    <button onClick={() => openEdit(c)} className="btn-ghost px-2 py-1 text-xs"><Pencil className="w-3.5 h-3.5" /></button>
                    <button onClick={() => setConfirm({ open: true, id: c.id })} className="btn-ghost px-2 py-1 text-xs text-red-500 hover:bg-red-50"><Trash2 className="w-3.5 h-3.5" /></button>
                  </div>
                </td>
              </tr>
            ))}
          </Table>
        )}
      </div>

      <Modal open={editModal.open} onClose={() => setEditModal({ open: false })} title="Edit Data Pelanggan">
        <form onSubmit={handleEdit} className="space-y-4">
          <FormField label="No. Telepon">
            <input className="input" value={editForm.phone} onChange={e => setEditForm(p => ({ ...p, phone: e.target.value }))} />
          </FormField>
          <FormField label="Alamat">
            <textarea className="input resize-none" rows={3} value={editForm.address} onChange={e => setEditForm(p => ({ ...p, address: e.target.value }))} />
          </FormField>
          <FormField label="Status">
            <select className="input" value={editForm.status} onChange={e => setEditForm(p => ({ ...p, status: e.target.value }))}>
              <option value="active">Aktif</option>
              <option value="inactive">Nonaktif</option>
            </select>
          </FormField>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" className="btn-secondary" onClick={() => setEditModal({ open: false })}>Batal</button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? <Spinner size="sm" /> : null} Simpan
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog open={confirm.open} onClose={() => setConfirm({ open: false })}
        onConfirm={handleDelete} loading={deleting}
        title="Hapus Pelanggan" message="Yakin hapus pelanggan ini? Semua data terkait akan ikut terhapus." />
    </div>
  )
}
