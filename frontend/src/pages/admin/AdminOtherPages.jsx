import { useEffect, useState } from 'react'
import { billApi, subscriptionApi, installationApi, technicianApi, customerApi, packageApi } from '../../services/api'
import { formatRupiah, formatDate, statusColor, getError } from '../../utils/helpers'
import { PageHeader, Table, Badge, Spinner, EmptyState, Modal, FormField, ConfirmDialog } from '../../components/common/UI'
import toast from 'react-hot-toast'
import { CreditCard, FileText, Wrench, Settings, Plus, Trash2, XCircle } from 'lucide-react'

// ── Bills Page ───────────────────────────────────────────────────────────────
export function AdminBillsPage() {
  const [bills, setBills] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')

  const load = async () => {
    try { const r = await billApi.getAll(); setBills(r.data.data || []) }
    catch (_) {} finally { setLoading(false) }
  }
  useEffect(() => { load() }, [])

  const filtered = filter === 'all' ? bills : bills.filter(b => b.status === filter)

  const handleStatus = async (id, status) => {
    try { await billApi.updateStatus(id, status); toast.success('Status diupdate'); load() }
    catch (err) { toast.error(getError(err)) }
  }

  return (
    <div className="space-y-6 fade-in">
      <PageHeader title="Kelola Tagihan" subtitle="Daftar semua tagihan pelanggan" />
      <div className="flex gap-3">
        <select className="input w-44" value={filter} onChange={e => setFilter(e.target.value)}>
          <option value="all">Semua Status</option>
          <option value="unpaid">Unpaid</option>
          <option value="paid">Paid</option>
          <option value="overdue">Overdue</option>
        </select>
      </div>
      <div className="card">
        {loading ? <div className="flex justify-center py-16"><Spinner size="lg" /></div> : (
          <Table headers={['Pelanggan', 'Paket', 'Nominal', 'Jatuh Tempo', 'Status', 'Aksi']}
            empty={!filtered.length && <EmptyState icon={CreditCard} title="Tidak ada tagihan" />}>
            {filtered.map(b => (
              <tr key={b.id} className="hover:bg-slate-50/50">
                <td className="table-td font-medium text-sm">{b.subscription?.customer?.user?.name || '-'}</td>
                <td className="table-td text-sm">{b.subscription?.packageEntity?.name || '-'}</td>
                <td className="table-td font-semibold text-emerald-600">{formatRupiah(b.amount)}</td>
                <td className="table-td text-sm">{formatDate(b.dueDate)}</td>
                <td className="table-td"><Badge label={b.status} className={statusColor[b.status]} /></td>
                <td className="table-td">
                  <select value={b.status} onChange={e => handleStatus(b.id, e.target.value)}
                    className="text-xs px-2 py-1 rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-1 focus:ring-primary-400">
                    <option value="unpaid">Unpaid</option>
                    <option value="paid">Paid</option>
                    <option value="overdue">Overdue</option>
                  </select>
                </td>
              </tr>
            ))}
          </Table>
        )}
      </div>
    </div>
  )
}

// ── Subscriptions Page ───────────────────────────────────────────────────────
export function AdminSubscriptionsPage() {
  const [subs, setSubs] = useState([])
  const [customers, setCustomers] = useState([])
  const [packages, setPackages] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false)
  const [form, setForm] = useState({ customerId: '', packageId: '' })
  const [saving, setSaving] = useState(false)

  const [termConfirm, setTermConfirm] = useState({ open: false, id: null, name: '' })
  const [terminating, setTerminating] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState({ open: false, id: null, name: '' })
  const [deleting, setDeleting] = useState(false)

  const load = async () => {
    try {
      const [s, c, p] = await Promise.all([
        subscriptionApi.getAll(),
        customerApi.getAll(),
        packageApi.getAll(),
      ])
      setSubs(s.data.data || [])
      setCustomers(c.data.data || [])
      setPackages(p.data.data || [])
    } catch (_) {} finally { setLoading(false) }
  }
  useEffect(() => { load() }, [])

  const handleCreate = async (e) => {
    e.preventDefault(); setSaving(true)
    try {
      await subscriptionApi.subscribe({ customerId: Number(form.customerId), packageId: Number(form.packageId) })
      toast.success('Langganan dibuat'); setModal(false); load()
    } catch (err) { toast.error(getError(err)) }
    finally { setSaving(false) }
  }

  const handleTerminate = async () => {
    setTerminating(true)
    try {
      await subscriptionApi.terminate(termConfirm.id)
      toast.success('Langganan berhasil diputus')
      setTermConfirm({ open: false, id: null, name: '' })
      load()
    } catch (err) {
      toast.error(getError(err) || 'Gagal memutus langganan')
    } finally {
      setTerminating(false)
    }
  }

  const handlePermanentDelete = async () => {
    setDeleting(true)
    try {
      await subscriptionApi.delete(deleteConfirm.id)
      toast.success('Subscription berhasil dihapus permanen')
      setDeleteConfirm({ open: false, id: null, name: '' })
      load()
    } catch (err) {
      toast.error(getError(err) || 'Gagal menghapus subscription')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="space-y-6 fade-in">
      <PageHeader title="Kelola Langganan" subtitle="Daftar langganan aktif pelanggan"
        action={<button className="btn-primary" onClick={() => setModal(true)}><Plus className="w-4 h-4" /> Tambah</button>} />
      <div className="card">
        {loading ? <div className="flex justify-center py-16"><Spinner size="lg" /></div> : (
          <Table headers={['Pelanggan', 'Paket', 'Mulai', 'Status', 'Aksi']}
            empty={!subs.length && <EmptyState icon={FileText} title="Tidak ada langganan" />}>
            {subs.map(s => (
              <tr key={s.id} className="hover:bg-slate-50/50">
                <td className="table-td font-medium text-sm">{s.customer?.user?.name || '-'}</td>
                <td className="table-td text-sm">{s.packageEntity?.name || '-'}</td>
                <td className="table-td text-sm">{formatDate(s.startDate)}</td>
                <td className="table-td"><Badge label={s.status} className={statusColor[s.status]} /></td>
                <td className="table-td">
                  {s.status === 'active' && (
                    <button
                      onClick={() => setTermConfirm({ open: true, id: s.id, name: s.customer?.user?.name || 'customer' })}
                      className="flex items-center gap-1 text-xs px-2 py-1 rounded-lg text-red-600 bg-red-50 hover:bg-red-100 transition-colors font-medium"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      Putus Langganan
                    </button>
                  )}
                  {s.status === 'cancelled' && (
                    <button
                      onClick={() => setDeleteConfirm({ open: true, id: s.id, name: s.customer?.user?.name || 'customer' })}
                      className="flex items-center gap-1 text-xs px-2 py-1 rounded-lg text-red-600 bg-red-50 hover:bg-red-100 transition-colors font-medium"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Hapus Permanen
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </Table>
        )}
      </div>
      <Modal open={modal} onClose={() => setModal(false)} title="Tambah Langganan" size="sm">
        <form onSubmit={handleCreate} className="space-y-4">
          <FormField label="Pelanggan">
            <select className="input" required value={form.customerId} onChange={e => setForm(p => ({ ...p, customerId: e.target.value }))}>
              <option value="">-- Pilih Pelanggan --</option>
              {customers.map(c => <option key={c.id} value={c.id}>{c.user?.name}</option>)}
            </select>
          </FormField>
          <FormField label="Paket">
            <select className="input" required value={form.packageId} onChange={e => setForm(p => ({ ...p, packageId: e.target.value }))}>
              <option value="">-- Pilih Paket --</option>
              {packages.map(p => <option key={p.id} value={p.id}>{p.name} — {formatRupiah(p.price)}/bln</option>)}
            </select>
          </FormField>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" className="btn-secondary" onClick={() => setModal(false)}>Batal</button>
            <button type="submit" disabled={saving} className="btn-primary">{saving ? <Spinner size="sm" /> : null} Simpan</button>
          </div>
        </form>
      </Modal>

      {/* Permanent delete confirm dialog (cancelled) */}
      <Modal open={deleteConfirm.open} onClose={() => !deleting && setDeleteConfirm({ open: false, id: null, name: '' })} title="Hapus Subscription" size="sm">
        <p className="text-sm text-slate-600 mb-5">
          Subscription yang sudah dibatalkan akan dihapus permanen beserta data terkait.
        </p>
        <div className="flex justify-end gap-3">
          <button onClick={() => setDeleteConfirm({ open: false, id: null, name: '' })} disabled={deleting} className="btn-secondary">Batal</button>
          <button onClick={handlePermanentDelete} disabled={deleting}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-semibold transition-colors disabled:opacity-60">
            {deleting ? <Spinner size="sm" /> : <Trash2 className="w-4 h-4" />}
            Hapus Permanen
          </button>
        </div>
      </Modal>

      {/* Terminate confirm dialog */}
      <Modal open={termConfirm.open} onClose={() => !terminating && setTermConfirm({ open: false, id: null, name: '' })} title="Putus Langganan" size="sm">
        <p className="text-sm text-slate-600 mb-2">
          Yakin ingin memutus langganan <span className="font-semibold text-slate-800">{termConfirm.name}</span>?
        </p>
        <p className="text-xs text-red-500 bg-red-50 rounded-lg px-3 py-2 mb-5">
          ⚠️ Semua data terkait (tagihan, instalasi, tiket, notifikasi) akan <strong>dihapus permanen</strong> dan tidak bisa dikembalikan.
        </p>
        <div className="flex justify-end gap-3">
          <button onClick={() => setTermConfirm({ open: false, id: null, name: '' })} disabled={terminating} className="btn-secondary">Batal</button>
          <button onClick={handleTerminate} disabled={terminating}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-semibold transition-colors disabled:opacity-60">
            {terminating ? <Spinner size="sm" /> : <XCircle className="w-4 h-4" />}
            Putus Permanen
          </button>
        </div>
      </Modal>
    </div>
  )
}

// ── Installations Page ───────────────────────────────────────────────────────
export function AdminInstallationsPage() {
  const [installs, setInstalls] = useState([])
  const [customers, setCustomers] = useState([])
  const [techs, setTechs] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false)
  const [form, setForm] = useState({ customerId: '', technicianId: '', scheduledDate: '', notes: '' })
  const [saving, setSaving] = useState(false)
  const [confirm, setConfirm] = useState({ open: false, id: null })
  const [deleting, setDeleting] = useState(false)

  const load = async () => {
    try {
      const [i, c, t] = await Promise.all([installationApi.getAll(), customerApi.getAll(), technicianApi.getAll()])
      setInstalls(i.data.data || [])
      setCustomers(c.data.data || [])
      setTechs(t.data.data || [])
    } catch (_) {} finally { setLoading(false) }
  }
  useEffect(() => { load() }, [])

  const handleCreate = async (e) => {
    e.preventDefault(); setSaving(true)
    try {
      await installationApi.create({ ...form, customerId: Number(form.customerId), technicianId: Number(form.technicianId) })
      toast.success('Instalasi dijadwalkan'); setModal(false); load()
    } catch (err) { toast.error(getError(err)) }
    finally { setSaving(false) }
  }

  const handleDelete = async () => {
    setDeleting(true)
    try { await installationApi.delete(confirm.id); toast.success('Dihapus'); setConfirm({ open: false }); load() }
    catch (err) { toast.error(getError(err)) }
    finally { setDeleting(false) }
  }

  const handleStatus = async (id, status) => {
    try { await installationApi.updateStatus(id, status); toast.success('Status diupdate'); load() }
    catch (err) { toast.error(getError(err)) }
  }

  return (
    <div className="space-y-6 fade-in">
      <PageHeader title="Penjadwalan Instalasi" subtitle="Kelola jadwal pemasangan baru"
        action={<button className="btn-primary" onClick={() => setModal(true)}><Plus className="w-4 h-4" /> Jadwalkan</button>} />
      <div className="card">
        {loading ? <div className="flex justify-center py-16"><Spinner size="lg" /></div> : (
          <Table headers={['Pelanggan', 'Teknisi', 'Tanggal', 'Status', 'Catatan', 'Aksi']}
            empty={!installs.length && <EmptyState icon={Wrench} title="Tidak ada jadwal instalasi" />}>
            {installs.map(i => (
              <tr key={i.id} className="hover:bg-slate-50/50">
                <td className="table-td font-medium text-sm">{i.customer?.user?.name || '-'}</td>
                <td className="table-td text-sm">{i.technician?.user?.name || '-'}</td>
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
                <td className="table-td">
                  <button onClick={() => setConfirm({ open: true, id: i.id })} className="btn-ghost px-2 py-1 text-red-500 hover:bg-red-50">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </Table>
        )}
      </div>
      <Modal open={modal} onClose={() => setModal(false)} title="Jadwalkan Instalasi">
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Pelanggan">
              <select className="input" required value={form.customerId} onChange={e => setForm(p => ({ ...p, customerId: e.target.value }))}>
                <option value="">-- Pilih --</option>
                {customers.map(c => <option key={c.id} value={c.id}>{c.user?.name}</option>)}
              </select>
            </FormField>
            <FormField label="Teknisi">
              <select className="input" required value={form.technicianId} onChange={e => setForm(p => ({ ...p, technicianId: e.target.value }))}>
                <option value="">-- Pilih --</option>
                {techs.map(t => <option key={t.id} value={t.id}>{t.user?.name}</option>)}
              </select>
            </FormField>
          </div>
          <FormField label="Tanggal Jadwal">
            <input type="date" className="input" required value={form.scheduledDate} onChange={e => setForm(p => ({ ...p, scheduledDate: e.target.value }))} />
          </FormField>
          <FormField label="Catatan">
            <textarea className="input resize-none" rows={2} value={form.notes} onChange={e => setForm(p => ({ ...p, notes: e.target.value }))} />
          </FormField>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" className="btn-secondary" onClick={() => setModal(false)}>Batal</button>
            <button type="submit" disabled={saving} className="btn-primary">{saving ? <Spinner size="sm" /> : null} Simpan</button>
          </div>
        </form>
      </Modal>
      <ConfirmDialog open={confirm.open} onClose={() => setConfirm({ open: false })} onConfirm={handleDelete}
        loading={deleting} title="Hapus Jadwal" message="Yakin hapus jadwal instalasi ini?" />
    </div>
  )
}

// ── Technicians Page ─────────────────────────────────────────────────────────
export function AdminTechniciansPage() {
  const [techs, setTechs] = useState([])
  const [loading, setLoading] = useState(true)
  const [confirm, setConfirm] = useState({ open: false, id: null })
  const [deleting, setDeleting] = useState(false)

  const load = async () => {
    try { const r = await technicianApi.getAll(); setTechs(r.data.data || []) }
    catch (_) {} finally { setLoading(false) }
  }
  useEffect(() => { load() }, [])

  const handleDelete = async () => {
    setDeleting(true)
    try { await technicianApi.delete(confirm.id); toast.success('Teknisi dihapus'); setConfirm({ open: false }); load() }
    catch (err) { toast.error(getError(err)) }
    finally { setDeleting(false) }
  }

  return (
    <div className="space-y-6 fade-in">
      <PageHeader title="Kelola Teknisi" subtitle="Daftar teknisi yang terdaftar" />
      <div className="card">
        {loading ? <div className="flex justify-center py-16"><Spinner size="lg" /></div> : (
          <Table headers={['Nama', 'Email', 'Telepon', 'Spesialisasi', 'Aksi']}
            empty={!techs.length && <EmptyState icon={Settings} title="Tidak ada teknisi" />}>
            {techs.map(t => (
              <tr key={t.id} className="hover:bg-slate-50/50">
                <td className="table-td">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-turbo-100 flex items-center justify-center text-turbo-700 text-xs font-bold">
                      {t.user?.name?.charAt(0)}
                    </div>
                    <span className="font-medium text-sm">{t.user?.name}</span>
                  </div>
                </td>
                <td className="table-td text-sm text-slate-500">{t.user?.email}</td>
                <td className="table-td text-sm">{t.phone || '-'}</td>
                <td className="table-td">
                  <Badge label={t.specialization || 'Umum'} className="bg-turbo-50 text-turbo-700 border border-turbo-200" />
                </td>
                <td className="table-td">
                  <button onClick={() => setConfirm({ open: true, id: t.id })} className="btn-ghost px-2 py-1 text-red-500 hover:bg-red-50">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </Table>
        )}
      </div>
      <ConfirmDialog open={confirm.open} onClose={() => setConfirm({ open: false })} onConfirm={handleDelete}
        loading={deleting} title="Hapus Teknisi" message="Yakin hapus data teknisi ini?" />
    </div>
  )
}
