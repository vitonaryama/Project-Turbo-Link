import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider, useAuth } from './context/AuthContext'
import AppLayout from './layouts/AppLayout'
import { PageLoader } from './components/common/UI'

// Auth pages
import LoginPage    from './pages/auth/LoginPage'
import RegisterPage from './pages/auth/RegisterPage'

// Admin pages
import AdminDashboard  from './pages/admin/AdminDashboard'
import PackagesPage    from './pages/admin/PackagesPage'
import CustomersPage   from './pages/admin/CustomersPage'
import AdminTicketsPage from './pages/admin/AdminTicketsPage'
import {
  AdminBillsPage,
  AdminSubscriptionsPage,
  AdminInstallationsPage,
  AdminTechniciansPage,
} from './pages/admin/AdminOtherPages'

// Customer pages
import {
  CustomerDashboard,
  CustomerPackagesPage,
  CustomerBillsPage,
  CustomerTicketsPage,
} from './pages/customer/CustomerPages'

// Technician pages
import {
  TechnicianDashboard,
  TechnicianTicketsPage,
  TechnicianInstallationsPage,
} from './pages/technician/TechnicianPages'

// ── Protected Route ──────────────────────────────────────────────────────────
function ProtectedRoute({ children, allowedRoles }) {
  const { user, loading } = useAuth()
  if (loading) return <PageLoader />
  if (!user)   return <Navigate to="/login" replace />
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    const home = user.role === 'admin' ? '/admin/dashboard'
               : user.role === 'customer' ? '/customer/dashboard'
               : '/technician/dashboard'
    return <Navigate to={home} replace />
  }
  return <AppLayout>{children}</AppLayout>
}

// ── Public Route (redirect if logged in) ────────────────────────────────────
function PublicRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <PageLoader />
  if (user) {
    const home = user.role === 'admin' ? '/admin/dashboard'
               : user.role === 'customer' ? '/customer/dashboard'
               : '/technician/dashboard'
    return <Navigate to={home} replace />
  }
  return children
}

// ── App ──────────────────────────────────────────────────────────────────────
function AppRoutes() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/login"    element={<PublicRoute><LoginPage /></PublicRoute>} />
      <Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />

      {/* Admin */}
      <Route path="/admin/dashboard"     element={<ProtectedRoute allowedRoles={['admin']}><AdminDashboard /></ProtectedRoute>} />
      <Route path="/admin/packages"      element={<ProtectedRoute allowedRoles={['admin']}><PackagesPage /></ProtectedRoute>} />
      <Route path="/admin/customers"     element={<ProtectedRoute allowedRoles={['admin']}><CustomersPage /></ProtectedRoute>} />
      <Route path="/admin/subscriptions" element={<ProtectedRoute allowedRoles={['admin']}><AdminSubscriptionsPage /></ProtectedRoute>} />
      <Route path="/admin/bills"         element={<ProtectedRoute allowedRoles={['admin']}><AdminBillsPage /></ProtectedRoute>} />
      <Route path="/admin/installations" element={<ProtectedRoute allowedRoles={['admin']}><AdminInstallationsPage /></ProtectedRoute>} />
      <Route path="/admin/tickets"       element={<ProtectedRoute allowedRoles={['admin']}><AdminTicketsPage /></ProtectedRoute>} />
      <Route path="/admin/technicians"   element={<ProtectedRoute allowedRoles={['admin']}><AdminTechniciansPage /></ProtectedRoute>} />

      {/* Customer */}
      <Route path="/customer/dashboard" element={<ProtectedRoute allowedRoles={['customer']}><CustomerDashboard /></ProtectedRoute>} />
      <Route path="/customer/packages"  element={<ProtectedRoute allowedRoles={['customer']}><CustomerPackagesPage /></ProtectedRoute>} />
      <Route path="/customer/bills"     element={<ProtectedRoute allowedRoles={['customer']}><CustomerBillsPage /></ProtectedRoute>} />
      <Route path="/customer/tickets"   element={<ProtectedRoute allowedRoles={['customer']}><CustomerTicketsPage /></ProtectedRoute>} />

      {/* Technician */}
      <Route path="/technician/dashboard"     element={<ProtectedRoute allowedRoles={['technician']}><TechnicianDashboard /></ProtectedRoute>} />
      <Route path="/technician/tickets"       element={<ProtectedRoute allowedRoles={['technician']}><TechnicianTicketsPage /></ProtectedRoute>} />
      <Route path="/technician/installations" element={<ProtectedRoute allowedRoles={['technician']}><TechnicianInstallationsPage /></ProtectedRoute>} />

      {/* Fallback */}
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: {
              borderRadius: '12px',
              fontSize: '13px',
              fontFamily: 'Plus Jakarta Sans, sans-serif',
            },
          }}
        />
      </BrowserRouter>
    </AuthProvider>
  )
}
