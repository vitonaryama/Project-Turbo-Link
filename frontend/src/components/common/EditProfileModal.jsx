import { useState, useEffect } from 'react'
import { Modal, FormField, Spinner } from './UI'
import toast from 'react-hot-toast'
import { Lock } from 'lucide-react'
import { userApi } from '../../services/api'
import { useAuth } from '../../context/AuthContext'

export function EditProfileModal({ open, onClose, profile, onSuccess }) {
  const { login } = useAuth()
  const [loading, setLoading] = useState(false)
  const [showPasswordFields, setShowPasswordFields] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    address: '',
    specialization: ''
  })

  useEffect(() => {
    if (profile) {
      setFormData({
        name: profile.name || '',
        email: profile.email || '',
        password: '',
        confirmPassword: '',
        phone: profile.phone || '',
        address: profile.address || '',
        specialization: profile.specialization || ''
      })
      setShowPasswordFields(false)
    }
  }, [profile])

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (showPasswordFields) {
      if (formData.password.length < 6) {
        toast.error('Password minimal 6 karakter')
        return
      }
      if (formData.password !== formData.confirmPassword) {
        toast.error('Konfirmasi password tidak cocok')
        return
      }
    }

    setLoading(true)
    try {
      const payload = { ...formData }
      if (!showPasswordFields || !payload.password) {
        delete payload.password // don't send if empty or not toggled
      }
      delete payload.confirmPassword
      
      const res = await userApi.updateProfile(profile.id, payload)
      
      // Update AuthContext and localStorage manually
      const updatedProfile = res.data.data
      const currentToken = localStorage.getItem('turbolink_token')
      const currentUserStr = localStorage.getItem('turbolink_user')
      if (currentUserStr && currentToken) {
        const currentUser = JSON.parse(currentUserStr)
        const newUserData = {
          userId: updatedProfile.id,
          name: updatedProfile.name,
          email: updatedProfile.email,
          role: updatedProfile.role,
          token: currentToken
        }
        login(newUserData)
      }
      
      toast.success('Profil berhasil diupdate')
      onSuccess(updatedProfile)
      onClose()
    } catch (error) {
      console.error(error)
      toast.error('Gagal mengupdate profil')
    } finally {
      setLoading(false)
    }
  }

  if (!profile) return null

  return (
    <Modal open={open} onClose={onClose} title="Edit Profil" size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <FormField label="Nama Lengkap">
          <input required type="text" name="name" className="input"
                 value={formData.name} onChange={handleChange} />
        </FormField>
        
        <FormField label="Email">
          <input required type="email" name="email" className="input"
                 value={formData.email} onChange={handleChange} />
        </FormField>
        
        {!showPasswordFields ? (
          <button 
            type="button" 
            onClick={() => setShowPasswordFields(true)}
            className="flex items-center gap-2 text-sm text-primary-600 font-medium hover:text-primary-700 transition-colors"
          >
            <Lock className="w-4 h-4" />
            Ganti Password
          </button>
        ) : (
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-slate-800 flex items-center gap-2">
                <Lock className="w-4 h-4 text-slate-400" />
                Ganti Password
              </span>
              <button 
                type="button" 
                onClick={() => {
                  setShowPasswordFields(false)
                  setFormData(prev => ({ ...prev, password: '', confirmPassword: '' }))
                }}
                className="text-xs text-slate-500 hover:text-slate-700 underline"
              >
                Batal ganti password
              </button>
            </div>
            <FormField label="Password Baru">
              <input required type="password" name="password" className="input" placeholder="Minimal 6 karakter"
                     value={formData.password} onChange={handleChange} />
            </FormField>
            <FormField label="Konfirmasi Password">
              <input required type="password" name="confirmPassword" className="input" placeholder="Ketik ulang password baru"
                     value={formData.confirmPassword} onChange={handleChange} />
            </FormField>
          </div>
        )}

        {(profile.role === 'customer' || profile.role === 'technician') && (
          <FormField label="No. Telepon">
            <input required type="text" name="phone" className="input"
                   value={formData.phone} onChange={handleChange} />
          </FormField>
        )}

        {profile.role === 'customer' && (
          <FormField label="Alamat Lengkap">
            <textarea required name="address" className="input min-h-[80px]"
                      value={formData.address} onChange={handleChange} />
          </FormField>
        )}

        {profile.role === 'technician' && (
          <FormField label="Keahlian Khusus">
            <input required type="text" name="specialization" className="input"
                   value={formData.specialization} onChange={handleChange} />
          </FormField>
        )}

        <div className="flex justify-end gap-3 mt-6">
          <button type="button" onClick={onClose} className="btn-secondary">Batal</button>
          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? <Spinner size="sm" /> : 'Simpan Perubahan'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
