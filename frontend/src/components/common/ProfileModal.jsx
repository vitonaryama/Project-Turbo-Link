import { Modal } from './UI'

export function ProfileModal({ open, onClose, profile }) {
  if (!profile) return null

  const getRoleLabel = (role) => {
    switch (role) {
      case 'admin': return 'Administrator'
      case 'customer': return 'Pelanggan'
      case 'technician': return 'Teknisi'
      default: return role
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Profil Pengguna" size="sm">
      <div className="space-y-4">
        <div>
          <label className="text-xs text-slate-400 font-medium">Nama Lengkap</label>
          <p className="text-sm font-semibold text-slate-800">{profile.name}</p>
        </div>
        <div>
          <label className="text-xs text-slate-400 font-medium">Email</label>
          <p className="text-sm font-semibold text-slate-800">{profile.email}</p>
        </div>
        <div>
          <label className="text-xs text-slate-400 font-medium">Peran</label>
          <p className="text-sm font-semibold text-slate-800">{getRoleLabel(profile.role)}</p>
        </div>

        {(profile.role === 'customer' || profile.role === 'technician') && (
          <div>
            <label className="text-xs text-slate-400 font-medium">No. Telepon</label>
            <p className="text-sm font-semibold text-slate-800">{profile.phone || '-'}</p>
          </div>
        )}

        {profile.role === 'customer' && (
          <div>
            <label className="text-xs text-slate-400 font-medium">Alamat Lengkap</label>
            <p className="text-sm font-semibold text-slate-800 whitespace-pre-wrap">{profile.address || '-'}</p>
          </div>
        )}

        {profile.role === 'technician' && (
          <div>
            <label className="text-xs text-slate-400 font-medium">Keahlian Khusus</label>
            <p className="text-sm font-semibold text-slate-800">{profile.specialization || '-'}</p>
          </div>
        )}
      </div>
      <div className="mt-6 flex justify-end">
        <button onClick={onClose} className="btn-secondary">Tutup</button>
      </div>
    </Modal>
  )
}
