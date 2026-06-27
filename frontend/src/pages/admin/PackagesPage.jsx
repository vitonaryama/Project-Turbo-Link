import { useEffect, useState } from 'react'
import { packageApi } from '../../services/api'
import { formatRupiah, statusColor, getError } from '../../utils/helpers'
import { PageHeader, Table, Modal, ConfirmDialog, Badge, FormField, Spinner, EmptyState } from '../../components/common/UI'
import toast from 'react-hot-toast'
import { Plus, Pencil, Trash2, Package, Wifi } from 'lucide-react'

const defaultForm = { name: '', speed: '', price: '', description: '', status: 'active' }

export default function PackagesPage() {
  const [packages, setPackages] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState({ open: false, mode: 'create', data: null })
  const [confirm, setConfirm] = useState({ open: false, id: null })
  const [form, setForm] = useState(defaultForm)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const load = async () => {
    try { const r = await packageApi.getAll(); setPackages(r.data.data || []) }
    catch (_) { toast.error('Gagal memuat paket') }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  const openCreate = () => { setForm(defaultForm); setModal({ open: true, mode: 'create', data: null }) }
  const openEdit = (pkg) => { setForm({ ...pkg, price: pkg.price.toString() }); setModal({ open: true, mode: 'edit', data: pkg }) }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      if (modal.mode === 'create') {
        await packageApi.create(form)
        toast.success('Paket berhasil dibuat')
      } else {
        await packageApi.update(modal.data.id, form)
        toast.success('Paket berhasil diupdate')
      }
      setModal({ open: false })
      load()
    } catch (err) { toast.error(getError(err)) }
    finally { setSaving(false) }
  }

  const handleDelete = async () => {
    setDeleting(true)
    try {
      await packageApi.delete(confirm.id)
      toast.success('Paket dihapus')
      setConfirm({ open: false })
      load()
    } catch (err) { toast.error(getError(err)) }
    finally { setDeleting(false) }
  }

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }))

  return (
    <div className="space-y-6 fade-in">
      <PageHeader
        title="Kelola Paket Internet"
        subtitle="Tambah, edit, atau hapus paket layanan"
        action={
          <button className="btn-primary" onClick={openCreate}>
            <Plus className="w-4 h-4" /> Tambah Paket
          </button>
        }
      />

      <div className="card">
        {loading ? (
          <div className="flex justify-center py-16"><Spinner size="lg" /></div>
        ) : (
          <Table
            headers={['Nama Paket', 'Kecepatan', 'Harga/Bulan', 'Deskripsi', 'Status', 'Aksi']}
            empty={!packages.length && <EmptyState icon={Package} title="Belum ada paket" description="Klik Tambah Paket untuk mulai" />}
          >
            {packages.map(pkg => (
              <tr key={pkg.id} className="hover:bg-slate-50/50 transition-colors">
                <td className="table-td">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-primary-50 flex items-center justify-center">
                      <Wifi className="w-4 h-4 text-primary-500" />
                    </div>
                    <span className="font-medium text-slate-800">{pkg.name}</span>
                  </div>
                </td>
                <td className="table-td"><span className="font-mono text-primary-600 font-medium">{pkg.speed}</span></td>
                <td className="table-td font-semibold text-emerald-600">{formatRupiah(pkg.price)}</td>
                <td className="table-td text-slate-400 max-w-xs truncate">{pkg.description || '-'}</td>
                <td className="table-td">
                  <Badge label={pkg.status} className={statusColor[pkg.status]} />
                </td>
                <td className="table-td">
                  <div className="flex items-center gap-1">
                    <button onClick={() => openEdit(pkg)} className="btn-ghost px-2 py-1 text-xs">
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button onClick={() => setConfirm({ open: true, id: pkg.id })} className="btn-ghost px-2 py-1 text-xs text-red-500 hover:bg-red-50">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </Table>
        )}
      </div>

      {/* Create/Edit Modal */}
      <Modal open={modal.open} onClose={() => setModal({ open: false })}
             title={modal.mode === 'create' ? 'Tambah Paket Baru' : 'Edit Paket'}>
        <form onSubmit={handleSave} className="space-y-4">
          <FormField label="Nama Paket">
            <input className="input" value={form.name} onChange={e => set('name', e.target.value)} placeholder="Turbo 100" required />
          </FormField>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Kecepatan">
              <input className="input" value={form.speed} onChange={e => set('speed', e.target.value)} placeholder="100 Mbps" required />
            </FormField>
            <FormField label="Harga (Rp)">
              <input type="number" className="input" value={form.price} onChange={e => set('price', e.target.value)} placeholder="450000" required />
            </FormField>
          </div>
          <FormField label="Deskripsi">
            <textarea className="input resize-none" rows={2} value={form.description} onChange={e => set('description', e.target.value)} placeholder="Deskripsi paket..." />
          </FormField>
          <FormField label="Status">
            <select className="input" value={form.status} onChange={e => set('status', e.target.value)}>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </FormField>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" className="btn-secondary" onClick={() => setModal({ open: false })}>Batal</button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? <Spinner size="sm" /> : null}
              {saving ? 'Menyimpan...' : 'Simpan'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={confirm.open}
        onClose={() => setConfirm({ open: false })}
        onConfirm={handleDelete}
        loading={deleting}
        title="Hapus Paket"
        message="Apakah Anda yakin ingin menghapus paket ini? Data yang terkait mungkin terpengaruh."
      />
    </div>
  )
}
