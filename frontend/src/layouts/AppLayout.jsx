import { useState, useEffect } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  LayoutDashboard, Users, Package, FileText, CreditCard,
  Wrench, Ticket, Bell, LogOut, Menu, X, Zap, ChevronRight, Settings, User as UserIcon, Edit
} from 'lucide-react'
import axios from 'axios'
import { userApi, notificationApi } from '../services/api'
import { ProfileModal } from '../components/common/ProfileModal'
import { EditProfileModal } from '../components/common/EditProfileModal'

const menuByRole = {
  admin: [
    { to: '/admin/dashboard',      icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/admin/customers',      icon: Users,           label: 'Pelanggan' },
    { to: '/admin/packages',       icon: Package,         label: 'Paket Internet' },
    { to: '/admin/subscriptions',  icon: FileText,        label: 'Langganan' },
    { to: '/admin/bills',          icon: CreditCard,      label: 'Tagihan' },
    { to: '/admin/installations',  icon: Wrench,          label: 'Instalasi' },
    { to: '/admin/tickets',        icon: Ticket,          label: 'Tiket Gangguan' },
    { to: '/admin/technicians',    icon: Settings,        label: 'Teknisi' },
  ],
  customer: [
    { to: '/customer/dashboard',   icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/customer/packages',    icon: Package,         label: 'Paket Internet' },
    { to: '/customer/bills',       icon: CreditCard,      label: 'Tagihan Saya' },
    { to: '/customer/tickets',     icon: Ticket,          label: 'Tiket Gangguan' },
  ],
  technician: [
    { to: '/technician/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/technician/tickets',   icon: Ticket,          label: 'Tiket Saya' },
    { to: '/technician/installations', icon: Wrench,      label: 'Jadwal Instalasi' },
  ],
}

export default function AppLayout({ children }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  // Notification State
  const [notifications, setNotifications] = useState([])
  const [showNotifDropdown, setShowNotifDropdown] = useState(false)
  const unreadCount = notifications.filter(n => !n.isRead).length

  // Profile State
  const [showProfileDropdown, setShowProfileDropdown] = useState(false)
  const [showProfile, setShowProfile] = useState(false)
  const [showEditProfile, setShowEditProfile] = useState(false)
  const [profileData, setProfileData] = useState(null)

  const handleFetchProfile = () => {
    if (user?.id) {
      userApi.getProfile(user.id)
        .then(res => setProfileData(res.data.data))
        .catch(err => console.error('Failed to fetch profile', err))
    }
  }

  useEffect(() => {
    handleFetchProfile()
  }, [user])

  const fetchNotifications = () => {
    if (user?.id) {
      notificationApi.getByUser(user.id)
        .then(res => {
          console.log('NOTIF RESPONSE:', res.data)
          setNotifications(res.data.data || [])
        })
        .catch(err => console.error('Notif fetch error:', err))
    }
  }

  // Initial fetch + re-fetch when user changes
  useEffect(() => {
    fetchNotifications()
  }, [user])

  // Auto-refresh every 10 seconds
  useEffect(() => {
    if (!user?.id) return
    const interval = setInterval(fetchNotifications, 10000)
    return () => clearInterval(interval)
  }, [user])

  const markAsRead = async (id) => {
    try {
      await notificationApi.markRead(id)
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n))
    } catch (err) {
      console.error(err)
    }
  }

  const menus = menuByRole[user?.role] || []

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const initials = user?.name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || 'U'
  const roleLabel = { admin: 'Administrator', customer: 'Pelanggan', technician: 'Teknisi' }[user?.role]

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 py-5 border-b border-slate-100">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-turbo-500 flex items-center justify-center">
          <Zap className="w-4 h-4 text-white" />
        </div>
        <span className="font-extrabold text-slate-800 text-lg tracking-tight">TurboLink</span>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest px-3 mb-2">
          {roleLabel}
        </p>
        {menus.map(m => (
          <NavLink
            key={m.to}
            to={m.to}
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              isActive ? 'sidebar-link-active' : 'sidebar-link-inactive'
            }
          >
            <m.icon className="w-4 h-4 flex-shrink-0" />
            <span className="flex-1">{m.label}</span>
            <ChevronRight className="w-3 h-3 opacity-30" />
          </NavLink>
        ))}
      </nav>

      {/* User footer */}
      <div className="px-3 py-4 border-t border-slate-100">
        <div className="flex items-center gap-3 px-3 py-2 rounded-lg">
          <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 text-xs font-bold flex-shrink-0">
            {initials}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-slate-800 truncate">{user?.name}</p>
            <p className="text-xs text-slate-400 truncate">{user?.email}</p>
          </div>
        </div>
        <button onClick={handleLogout}
          className="mt-2 w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-red-600 hover:bg-red-50 transition-colors">
          <LogOut className="w-4 h-4" />
          Keluar
        </button>
      </div>
    </div>
  )

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex flex-col w-60 bg-white border-r border-slate-100 flex-shrink-0">
        <SidebarContent />
      </aside>

      {/* Mobile sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setSidebarOpen(false)} />
          <aside className="absolute left-0 top-0 bottom-0 w-60 bg-white shadow-2xl">
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Topbar */}
        <header className="bg-white border-b border-slate-100 px-4 py-3 flex items-center gap-4 flex-shrink-0">
          <button onClick={() => setSidebarOpen(true)}
            className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-50">
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex-1" />
          {/* Bell Icon Notification */}
          <div className="relative">
            <button 
              onClick={() => { setShowNotifDropdown(!showNotifDropdown); setShowProfileDropdown(false) }}
              className="relative p-2 rounded-lg text-slate-500 hover:bg-slate-50"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 border-2 border-white rounded-full" />
              )}
            </button>

            {/* Dropdown Notifikasi */}
            {showNotifDropdown && (
              <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-lg border border-slate-100 overflow-hidden z-50">
                <div className="px-4 py-3 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                  <span className="font-semibold text-slate-800">Notifikasi</span>
                  <span className="text-xs bg-primary-100 text-primary-700 px-2 py-0.5 rounded-full font-medium">
                    {unreadCount} baru
                  </span>
                </div>
                <div className="max-h-80 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="px-4 py-6 text-center text-sm text-slate-500">
                      Belum ada notifikasi
                    </div>
                  ) : (
                    notifications.map(notif => (
                      <div 
                        key={notif.id} 
                        onClick={() => !notif.isRead && markAsRead(notif.id)}
                        className={`px-4 py-3 border-b border-slate-50 cursor-pointer hover:bg-slate-50 transition-colors ${!notif.isRead ? 'bg-primary-50/30' : ''}`}
                      >
                        <div className="flex gap-3">
                          <div className={`mt-1 w-2 h-2 rounded-full flex-shrink-0 ${!notif.isRead ? 'bg-primary-500' : 'bg-transparent'}`} />
                          <div>
                            <p className={`text-sm ${!notif.isRead ? 'font-semibold text-slate-800' : 'text-slate-600'}`}>
                              {notif.title}
                            </p>
                            <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">
                              {notif.message}
                            </p>
                            <p className="text-[10px] text-slate-400 mt-1">
                              {new Date(notif.createdAt).toLocaleString('id-ID')}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* User Avatar & Dropdown */}
          <div className="relative">
            <button 
              onClick={() => { setShowProfileDropdown(!showProfileDropdown); setShowNotifDropdown(false) }}
              className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 text-xs font-bold hover:ring-2 hover:ring-primary-200 transition-all"
            >
              {initials}
            </button>

            {/* Profile Dropdown */}
            {showProfileDropdown && (
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-slate-100 overflow-hidden z-50">
                <div className="px-4 py-3 border-b border-slate-100 bg-slate-50">
                  <p className="text-sm font-semibold text-slate-800 truncate">{user?.name}</p>
                  <p className="text-xs text-slate-500 truncate">{user?.email}</p>
                </div>
                <div className="py-1">
                  <button 
                    onClick={() => { setShowProfile(true); setShowProfileDropdown(false); }}
                    className="w-full px-4 py-2 text-left text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                  >
                    <UserIcon className="w-4 h-4 text-slate-400" />
                    Lihat Profile
                  </button>
                  <button 
                    onClick={() => { setShowEditProfile(true); setShowProfileDropdown(false); }}
                    className="w-full px-4 py-2 text-left text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                  >
                    <Edit className="w-4 h-4 text-slate-400" />
                    Edit Profile
                  </button>
                </div>
                <div className="border-t border-slate-100 py-1">
                  <button 
                    onClick={handleLogout}
                    className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                  >
                    <LogOut className="w-4 h-4" />
                    Keluar
                  </button>
                </div>
              </div>
            )}
          </div>
        </header>

        <main className="flex-1 overflow-y-auto" onClick={() => { setShowNotifDropdown(false); setShowProfileDropdown(false); }}>
          <div className="max-w-7xl mx-auto p-6">
            {children}
          </div>
        </main>
      </div>

      {showProfile && (
        <ProfileModal 
          open={true} 
          onClose={() => setShowProfile(false)} 
          profile={profileData || user} 
        />
      )}

      {showEditProfile && (
        <EditProfileModal 
          open={true} 
          onClose={() => setShowEditProfile(false)} 
          profile={profileData || user}
          onSuccess={(updated) => { setProfileData(updated); handleFetchProfile(); }}
        />
      )}
    </div>
  )
}
