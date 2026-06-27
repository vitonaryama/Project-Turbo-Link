import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { authApi } from '../../services/api'
import { getError } from '../../utils/helpers'
import toast from 'react-hot-toast'
import { Zap, Loader2 } from 'lucide-react'

export default function RegisterPage() {
  const [form, setForm] = useState({
    name: '', email: '', password: '', role: 'customer',
    phone: '', address: '', specialization: ''
  })
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await authApi.register(form)
      login(res.data.data)
      toast.success('Registrasi berhasil!')
      const role = res.data.data.role
      navigate(role === 'admin' ? '/admin/dashboard'
             : role === 'customer' ? '/customer/dashboard'
             : '/technician/dashboard')
    } catch (err) {
      toast.error(getError(err))
    } finally {
      setLoading(false)
    }
  }

  const inputCls = "w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-white/25 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/50 transition-all"

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-primary-950 to-slate-900 flex items-center justify-center p-4">
      <div className="absolute inset-0 opacity-5"
        style={{ backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)', backgroundSize: '40px 40px' }} />

      <div className="relative w-full max-w-sm">
        <div className="bg-white/[0.03] backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl">
          <div className="flex justify-center mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-primary-400 to-turbo-500 flex items-center justify-center">
                <Zap className="w-5 h-5 text-white" />
              </div>
              <span className="text-2xl font-extrabold text-white">TurboLink</span>
            </div>
          </div>

          <h2 className="text-lg font-bold text-white text-center mb-6">Buat Akun Baru</h2>

          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-white/60 mb-1.5">Nama Lengkap</label>
              <input className={inputCls} value={form.name} onChange={e => set('name', e.target.value)} placeholder="Nama Anda" required />
            </div>
            <div>
              <label className="block text-xs font-medium text-white/60 mb-1.5">Email</label>
              <input type="email" className={inputCls} value={form.email} onChange={e => set('email', e.target.value)} placeholder="email@example.com" required />
            </div>
            <div>
              <label className="block text-xs font-medium text-white/60 mb-1.5">Password</label>
              <input type="password" className={inputCls} value={form.password} onChange={e => set('password', e.target.value)} placeholder="Minimal 6 karakter" required minLength={6} />
            </div>
            <div>
              <label className="block text-xs font-medium text-white/60 mb-1.5">Daftar Sebagai</label>
              <select className={inputCls} value={form.role} onChange={e => set('role', e.target.value)}>
                <option value="customer">Pelanggan</option>
                <option value="technician">Teknisi</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-white/60 mb-1.5">No. Telepon</label>
              <input className={inputCls} value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="08xxxxxxxxxx" />
            </div>
            {form.role === 'customer' && (
              <div>
                <label className="block text-xs font-medium text-white/60 mb-1.5">Alamat</label>
                <textarea className={inputCls} value={form.address} onChange={e => set('address', e.target.value)} placeholder="Alamat lengkap" rows={2} />
              </div>
            )}
            {form.role === 'technician' && (
              <div>
                <label className="block text-xs font-medium text-white/60 mb-1.5">Spesialisasi</label>
                <input className={inputCls} value={form.specialization} onChange={e => set('specialization', e.target.value)} placeholder="Fiber Optic, dll" />
              </div>
            )}
            <button type="submit" disabled={loading}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-primary-500 to-primary-600 text-white text-sm font-semibold
                         hover:from-primary-600 hover:to-primary-700 active:scale-[0.98] transition-all flex items-center justify-center gap-2
                         disabled:opacity-50 shadow-lg shadow-primary-500/30 mt-2">
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {loading ? 'Mendaftar...' : 'Daftar Sekarang'}
            </button>
          </form>

          <p className="text-center text-sm text-white/40 mt-5">
            Sudah punya akun?{' '}
            <Link to="/login" className="text-primary-400 hover:text-primary-300 font-medium">Masuk</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
