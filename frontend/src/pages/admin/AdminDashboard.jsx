import { useEffect, useState } from 'react'
import { customerApi, packageApi, ticketApi, billApi, subscriptionApi } from '../../services/api'
import { formatRupiah } from '../../utils/helpers'
import { Users, Package, Ticket, CreditCard, TrendingUp, AlertCircle, CheckCircle, Clock } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'

const StatCard = ({ icon: Icon, label, value, color, sub }) => (
  <div className="stat-card fade-in">
    <div className="flex items-center justify-between">
      <p className="text-sm text-slate-500 font-medium">{label}</p>
      <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${color}`}>
        <Icon className="w-4 h-4 text-white" />
      </div>
    </div>
    <div>
      <p className="text-2xl font-bold text-slate-800">{value}</p>
      {sub && <p className="text-xs text-slate-400 mt-0.5">{sub}</p>}
    </div>
  </div>
)

export default function AdminDashboard() {
  const [stats, setStats] = useState({ customers: 0, packages: 0, tickets: [], bills: [] })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [c, p, t, b] = await Promise.all([
          customerApi.getAll(),
          packageApi.getAll(),
          ticketApi.getAll(),
          billApi.getAll(),
        ])
        setStats({
          customers: c.data.data?.length || 0,
          packages:  p.data.data?.length || 0,
          tickets:   t.data.data || [],
          bills:     b.data.data || [],
        })
      } catch (_) {}
      finally { setLoading(false) }
    }
    fetchAll()
  }, [])

  const totalRevenue = stats.bills
    .filter(b => b.status === 'paid')
    .reduce((s, b) => s + Number(b.amount), 0)

  const unpaidCount = stats.bills.filter(b => b.status === 'unpaid').length
  const openTickets = stats.tickets.filter(t => ['OPEN','ASSIGNED','IN_PROGRESS'].includes(t.status)).length

  // Chart data — group bills by month (demo uses created_at month)
  const monthlyData = (() => {
    const months = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des']
    const map = {}
    stats.bills.forEach(b => {
      if (b.status !== 'paid') return
      const m = new Date(b.createdAt).getMonth()
      map[m] = (map[m] || 0) + Number(b.amount)
    })
    return months.map((name, i) => ({ name, revenue: map[i] || 0 })).slice(0, 6)
  })()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-800">Dashboard Admin</h1>
        <p className="text-sm text-slate-500 mt-0.5">Selamat datang di TurboLink ISP Management</p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard icon={Users}     label="Total Pelanggan" value={stats.customers}       color="bg-primary-500" sub="Pelanggan terdaftar" />
        <StatCard icon={Package}   label="Paket Internet"  value={stats.packages}        color="bg-turbo-500"   sub="Paket aktif tersedia" />
        <StatCard icon={CreditCard} label="Total Pendapatan" value={formatRupiah(totalRevenue)} color="bg-emerald-500" sub="Tagihan terbayar" />
        <StatCard icon={Ticket}    label="Tiket Gangguan"  value={openTickets}          color="bg-violet-500"  sub="Total tiket masuk" />
      </div>

      {/* Charts & recent */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Revenue chart */}
        <div className="card p-5 xl:col-span-2 fade-in">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="font-semibold text-slate-800">Pendapatan Bulanan</h3>
              <p className="text-xs text-slate-400">6 bulan terakhir</p>
            </div>
            <TrendingUp className="w-5 h-5 text-emerald-500" />
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={monthlyData} barSize={28}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis tickFormatter={v => `${(v/1000).toFixed(0)}k`} tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <Tooltip formatter={v => formatRupiah(v)} contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 4px 24px rgba(0,0,0,0.06)' }} />
              <Bar dataKey="revenue" fill="#3b82f6" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Quick status */}
        <div className="card p-5 fade-in space-y-4">
          <h3 className="font-semibold text-slate-800">Status Ringkas</h3>
          {[
            { icon: CheckCircle, color: 'text-emerald-500 bg-emerald-50', label: 'Tagihan Terbayar', value: stats.bills.filter(b=>b.status==='paid').length },
            { icon: AlertCircle, color: 'text-yellow-500 bg-yellow-50',  label: 'Tagihan Belum Bayar', value: unpaidCount },
            { icon: Clock,       color: 'text-red-500 bg-red-50',        label: 'Tagihan Overdue', value: stats.bills.filter(b=>b.status==='overdue').length },
          ].map((item, i) => (
            <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-slate-50">
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${item.color}`}>
                <item.icon className="w-4 h-4" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-slate-700">{item.label}</p>
              </div>
              <span className="text-lg font-bold text-slate-800">{item.value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
