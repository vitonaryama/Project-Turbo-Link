import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { authApi } from '../../services/api'
import { getError } from '../../utils/helpers'
import toast from 'react-hot-toast'
import { Zap, Eye, EyeOff, Loader2 } from 'lucide-react'

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' })
  const [show, setShow] = useState(false)
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await authApi.login(form)
      login(res.data.data)
      toast.success(`Selamat datang, ${res.data.data.name}!`)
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-primary-950 to-slate-900 flex items-center justify-center p-4">
      {/* Background grid */}
      <div className="absolute inset-0 opacity-5"
        style={{ backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)', backgroundSize: '40px 40px' }} />

      <div className="relative w-full max-w-sm">
        {/* Card */}
        <div className="bg-white/[0.03] backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl">
          {/* Logo */}
          <div className="flex justify-center mb-8">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-primary-400 to-turbo-500 flex items-center justify-center shadow-lg shadow-primary-500/30">
                <Zap className="w-5 h-5 text-white" />
              </div>
              <span className="text-2xl font-extrabold text-white tracking-tight">TurboLink</span>
            </div>
          </div>

          <h2 className="text-lg font-bold text-white text-center mb-1">Masuk ke akun Anda</h2>
          <p className="text-sm text-white/50 text-center mb-8">Masukkan email dan password</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-white/60 mb-1.5">Email</label>
              <input
                type="email"
                value={form.email}
                onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
                placeholder="admin@turbolink.com"
                required
                className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-white/25 text-sm
                           focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500/50 transition-all"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-white/60 mb-1.5">Password</label>
              <div className="relative">
                <input
                  type={show ? 'text' : 'password'}
                  value={form.password}
                  onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
                  placeholder="••••••••"
                  required
                  className="w-full px-4 py-2.5 pr-10 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-white/25 text-sm
                             focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500/50 transition-all"
                />
                <button type="button" onClick={() => setShow(!show)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60">
                  {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-primary-500 to-primary-600 text-white text-sm font-semibold
                         hover:from-primary-600 hover:to-primary-700 active:scale-[0.98] transition-all flex items-center justify-center gap-2
                         disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-primary-500/30 mt-2">
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
              {loading ? 'Masuk...' : 'Masuk'}
            </button>
          </form>

          <p className="text-center text-sm text-white/40 mt-6">
            Belum punya akun?{' '}
            <Link to="/register" className="text-primary-400 hover:text-primary-300 font-medium">Daftar</Link>
          </p>

          {/* Demo accounts */}
          <div className="mt-6 p-3 rounded-xl bg-white/[0.03] border border-white/5">
            <p className="text-[11px] text-white/40 font-medium mb-2">Demo Akun:</p>
            {[
              { role: 'Admin', email: 'admin@turbolink.com' },
              { role: 'Customer', email: 'customer@turbolink.com' },
              { role: 'Teknisi', email: 'tech@turbolink.com' },
            ].map(d => (
              <button key={d.role}
                onClick={() => setForm({ email: d.email, password: '123456' })}
                className="w-full text-left text-[11px] text-white/40 hover:text-white/70 px-2 py-1 rounded hover:bg-white/5 transition-colors flex justify-between">
                <span>{d.role}</span>
                <span className="font-mono">{d.email}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
