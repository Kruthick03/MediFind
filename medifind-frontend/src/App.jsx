import './styles/medifind_complete_theme.css';
import './App.css';
import React, { lazy, Suspense, useEffect } from 'react';
import { Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { useTheme } from './hooks/useTheme';
import SplashScreen from './components/SplashScreen';

// ── Layouts (not lazy — lightweight shell components) ─────────
import PublicLayout   from './layouts/PublicLayout';
import CustomerLayout from './layouts/CustomerLayout';
import PharmacyLayout from './layouts/PharmacyLayout';
import AdminLayout    from './layouts/AdminLayout';

// ── Auth pages ────────────────────────────────────────────────
const Login          = lazy(() => import('./pages/Login'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'));

// ── Public pages ─────────────────────────────────────────────
const LandingPage            = lazy(() => import('./pages/public/LandingPage'));
const MedicineSearch         = lazy(() => import('./pages/public/MedicineSearch'));
const NearbyPharmaciesPublic = lazy(() => import('./pages/public/NearbyPharmacies'));
const Emergency              = lazy(() => import('./pages/public/Emergency'));
const FAQ                    = lazy(() => import('./pages/public/FAQ'));
const AboutPublic            = lazy(() => import('./pages/public/About'));
const ContactPublic          = lazy(() => import('./pages/public/Contact'));
const DoctorDirectory        = lazy(() => import('./pages/public/DoctorDirectory'));

// ── Customer portal pages ────────────────────────────────────
const CustomerDashboard = lazy(() => import('./pages/CustomerDashboard'));
const Search            = lazy(() => import('./pages/Search'));
const NearbyPharmacies  = lazy(() => import('./pages/NearbyPharmacies'));
const PharmacyDetails   = lazy(() => import('./pages/PharmacyDetails'));
const MedicineDetails   = lazy(() => import('./pages/MedicineDetails'));
const Profile           = lazy(() => import('./pages/Profile'));
const Settings          = lazy(() => import('./pages/Settings'));

// ── Pharmacy portal pages ────────────────────────────────────
const PharmacyDashboard   = lazy(() => import('./pages/PharmacyDashboard'));
const InventoryManagement = lazy(() => import('./pages/InventoryManagement'));
const Reports             = lazy(() => import('./pages/Reports'));
const Analytics           = lazy(() => import('./pages/Analytics'));

// ── Admin console pages ──────────────────────────────────────
const AdminDashboard        = lazy(() => import('./pages/admin/AdminDashboard'));
const AdminMedicines        = lazy(() => import('./pages/admin/Medicines'));
const AdminMedicineVariants = lazy(() => import('./pages/admin/MedicineVariants'));
const AdminInventory        = lazy(() => import('./pages/admin/Inventory'));
const AdminPharmacies       = lazy(() => import('./pages/admin/Pharmacies'));
const AdminReservations     = lazy(() => import('./pages/admin/Reservations'));
const AdminUsers            = lazy(() => import('./pages/admin/Users'));
const AdminReports          = lazy(() => import('./pages/admin/Reports'));
const AdminAnalytics        = lazy(() => import('./pages/admin/Analytics'));
const AdminSettings         = lazy(() => import('./pages/admin/Settings'));
const AdminNotifications    = lazy(() => import('./pages/admin/Notifications'));
const AdminActivityLogs     = lazy(() => import('./pages/admin/ActivityLogs'));
const AdminDoctors          = lazy(() => import('./pages/admin/Doctors'));

// ─────────────────────────────────────────────────────────────
// PageLoader — shown during code-split chunk loading
// ─────────────────────────────────────────────────────────────
const PageLoader = () => (
  <div style={{
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    minHeight: '100vh', background: 'var(--bg-main)',
  }}>
    <div style={{
      width: '32px', height: '32px', borderRadius: '50%',
      border: '3px solid var(--border)', borderTopColor: 'var(--primary)',
      animation: 'pageloader-spin 0.6s linear infinite',
    }} />
    <style>{`@keyframes pageloader-spin { to { transform: rotate(360deg); } }`}</style>
  </div>
);

// ─────────────────────────────────────────────────────────────
// ProtectedRoute
//   • Blocks rendering until auth check is done
//   • Redirects unauthenticated → /login
//   • Redirects wrong-role → their own portal
// ─────────────────────────────────────────────────────────────
const ProtectedRoute = ({ allowedRoles }) => {
  const { token, user, isLoading } = useAuth();

  if (isLoading) return null; // auth still resolving — parent shows SplashScreen

  if (!token || !user) return <Navigate to="/login" replace />;

  const role = (user.role || '').toUpperCase();
  if (!role) return <Navigate to="/login" replace />;

  if (allowedRoles && !allowedRoles.includes(role)) {
    // Wrong role — send to their correct portal
    if (role === 'ADMIN')          return <Navigate to="/admin/dashboard"    replace />;
    if (role === 'PHARMACY_OWNER') return <Navigate to="/pharmacy/dashboard" replace />;
    return <Navigate to="/customer/dashboard" replace />;
  }

  return <Outlet />;
};

// ─────────────────────────────────────────────────────────────
// PublicOnlyRoute
//   Redirects already-authenticated users away from /login
// ─────────────────────────────────────────────────────────────
const PublicOnlyRoute = ({ children }) => {
  const { token, user, isLoading } = useAuth();

  if (isLoading) return null;

  if (token && user) {
    const role = (user.role || '').toUpperCase();
    if (role === 'ADMIN')          return <Navigate to="/admin/dashboard"    replace />;
    if (role === 'PHARMACY_OWNER') return <Navigate to="/pharmacy/dashboard" replace />;
    return <Navigate to="/customer/dashboard" replace />;
  }

  return children;
};

// ─────────────────────────────────────────────────────────────
// PortalRedirect
//   Smart redirect: authenticated → their portal, else → landing
// ─────────────────────────────────────────────────────────────
const PortalRedirect = () => {
  const { token, user, isLoading } = useAuth();
  if (isLoading) return null;
  if (!token || !user) return <Navigate to="/" replace />;
  const role = (user.role || '').toUpperCase();
  if (role === 'ADMIN')          return <Navigate to="/admin/dashboard"    replace />;
  if (role === 'PHARMACY_OWNER') return <Navigate to="/pharmacy/dashboard" replace />;
  return <Navigate to="/customer/dashboard" replace />;
};

// ─────────────────────────────────────────────────────────────
// App
//   • Shows SplashScreen while auth is validating
//   • Navigates immediately once session is verified
//   • No fixed timers — resolves as fast as the network allows
// ─────────────────────────────────────────────────────────────
function App() {
  const { isLoading: authLoading } = useAuth();
  useTheme();

  useEffect(() => {
    // Restore user preference classes
    document.body.classList.toggle(
      'low-data-mode',
      localStorage.getItem('medifind_low_data') === 'true',
    );
    document.body.classList.toggle(
      'rural-mode',
      localStorage.getItem('medifind_rural_mode') === 'true',
    );
  }, []);

  // Show SplashScreen while AuthContext validates the JWT against the backend.
  // Once isLoading flips to false the session is confirmed and routes render.
  if (authLoading) return <SplashScreen />;

  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>

        {/* ══════════════════════════════════════════════════
            AUTH — redirect logged-in users to their portal
        ══════════════════════════════════════════════════ */}
        <Route path="/login"           element={<PublicOnlyRoute><Login /></PublicOnlyRoute>} />
        <Route path="/register"        element={<PublicOnlyRoute><Login /></PublicOnlyRoute>} />
        <Route path="/forgot-password" element={<PublicOnlyRoute><ForgotPassword /></PublicOnlyRoute>} />

        {/* ══════════════════════════════════════════════════
            PUBLIC WEBSITE — no authentication required
            Anyone can browse the landing page, search for
            medicines and pharmacies without logging in.
        ══════════════════════════════════════════════════ */}
        <Route element={<PublicLayout />}>
          <Route path="/"                    element={<LandingPage />} />
          <Route path="/search"              element={<MedicineSearch />} />
          <Route path="/nearby-pharmacies"   element={<NearbyPharmaciesPublic />} />
          <Route path="/emergency"           element={<Emergency />} />
          <Route path="/faq"                 element={<FAQ />} />
          <Route path="/about"               element={<AboutPublic />} />
          <Route path="/contact"             element={<ContactPublic />} />
          <Route path="/doctors"             element={<DoctorDirectory />} />
          <Route path="/medicine/:variantId" element={<MedicineDetails />} />
          <Route path="/pharmacy/:id"        element={<PharmacyDetails />} />
        </Route>

        {/* ══════════════════════════════════════════════════
            CUSTOMER PORTAL — role: CUSTOMER
        ══════════════════════════════════════════════════ */}
        <Route element={<ProtectedRoute allowedRoles={['CUSTOMER']} />}>
          <Route element={<CustomerLayout />}>
            <Route path="/customer/dashboard"           element={<CustomerDashboard />} />
            <Route path="/customer/search"              element={<Search />} />
            <Route path="/customer/nearby-pharmacies"   element={<NearbyPharmacies />} />
            <Route path="/customer/profile"             element={<Profile />} />
            <Route path="/customer/settings"            element={<Settings />} />
            <Route path="/customer/medicine/:variantId" element={<MedicineDetails />} />
            <Route path="/customer/pharmacy/:id"        element={<PharmacyDetails />} />
          </Route>
        </Route>

        {/* ══════════════════════════════════════════════════
            PHARMACY PORTAL — role: PHARMACY_OWNER
        ══════════════════════════════════════════════════ */}
        <Route element={<ProtectedRoute allowedRoles={['PHARMACY_OWNER']} />}>
          <Route element={<PharmacyLayout />}>
            <Route path="/pharmacy/dashboard"    element={<PharmacyDashboard />} />
            <Route path="/pharmacy/inventory"    element={<InventoryManagement />} />
            <Route path="/pharmacy/reservations" element={<Reports defaultReport="reservations" />} />
            <Route path="/pharmacy/analytics"    element={<Analytics />} />
            <Route path="/pharmacy/settings"     element={<Settings />} />
            <Route path="/pharmacy/profile"      element={<Profile />} />
          </Route>
        </Route>

        {/* ══════════════════════════════════════════════════
            ADMIN CONSOLE — role: ADMIN
        ══════════════════════════════════════════════════ */}
        <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
          <Route element={<AdminLayout />}>
            <Route path="/admin/dashboard"     element={<AdminDashboard />} />
            <Route path="/admin/medicines"     element={<AdminMedicines />} />
            <Route path="/admin/variants"      element={<AdminMedicineVariants />} />
            <Route path="/admin/inventory"     element={<AdminInventory />} />
            <Route path="/admin/pharmacies"    element={<AdminPharmacies />} />
            <Route path="/admin/reservations"  element={<AdminReservations />} />
            <Route path="/admin/users"         element={<AdminUsers />} />
            <Route path="/admin/doctors"       element={<AdminDoctors />} />
            <Route path="/admin/reports"       element={<AdminReports />} />
            <Route path="/admin/analytics"     element={<AdminAnalytics />} />
            <Route path="/admin/settings"      element={<AdminSettings />} />
            <Route path="/admin/notifications" element={<AdminNotifications />} />
            <Route path="/admin/activity-logs" element={<AdminActivityLogs />} />
          </Route>
        </Route>

        {/* ══════════════════════════════════════════════════
            LEGACY ROUTE COMPATIBILITY
        ══════════════════════════════════════════════════ */}
        <Route path="/customer-dashboard" element={<PortalRedirect />} />
        <Route path="/pharmacy-dashboard" element={<PortalRedirect />} />
        <Route path="/admin-dashboard"    element={<PortalRedirect />} />
        <Route path="/profile"   element={<Navigate to="/customer/profile"  replace />} />
        <Route path="/settings"  element={<Navigate to="/customer/settings" replace />} />

        {/* Catch-all → public landing (never redirect to /login) */}
        <Route path="*" element={<Navigate to="/" replace />} />

      </Routes>
    </Suspense>
  );
}

export default App;
