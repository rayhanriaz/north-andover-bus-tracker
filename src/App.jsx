import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes, Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
import ScrollToTop from './components/ScrollToTop';
import ProtectedRoute from '@/components/ProtectedRoute';
import RequireAuthRedirect from '@/components/RequireAuthRedirect';
// Add page imports here
import Login from '@/pages/Login';
import Register from '@/pages/Register';
import ForgotPassword from '@/pages/ForgotPassword';
import ResetPassword from '@/pages/ResetPassword';
import { ParentProvider } from '@/lib/transit/ParentContext';
import ParentLayout from '@/components/layout/ParentLayout';
import Setup from '@/pages/Setup';
import RouteDetailsSheet from '@/components/map/RouteDetailsSheet';
import EditChildRoute from '@/components/settings/EditChildRoute';
import AdminLayout from '@/components/admin/AdminLayout';
import AdminLiveMap from '@/pages/admin/AdminLiveMap';
import AdminSubstitutions from '@/pages/admin/AdminSubstitutions';
import AdminBuses from '@/pages/admin/AdminBuses';
import AdminRoutes from '@/pages/admin/AdminRoutes';
import AdminNotify from '@/pages/admin/AdminNotify';
import Drive from '@/pages/Drive';

// All parent-app paths (tabs + their modal sub-routes) share one animation key so
// navigating between them preserves mounted state; other sections animate normally.
const sectionKeyOf = (p) =>
  p === '/' || p === '/setup' || p.startsWith('/map') || p.startsWith('/alerts') || p.startsWith('/settings')
    ? 'parent'
    : p;

const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings, authError, navigateToLogin } = useAuth();
  const location = useLocation();

  // Show loading spinner while checking app public settings or auth
  if (isLoadingPublicSettings || isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-white/10 border-t-primary rounded-full animate-spin"></div>
      </div>
    );
  }

  // Handle authentication errors
  if (authError) {
    if (authError.type === 'user_not_registered') {
      return <UserNotRegisteredError />;
    } else if (authError.type === 'auth_required') {
      // Redirect to login automatically
      navigateToLogin();
      return null;
    }
  }

  // Render the main app
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={sectionKeyOf(location.pathname)}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.18, ease: 'easeOut' }}
      >
      <Routes location={location}>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route element={<ProtectedRoute unauthenticatedElement={<RequireAuthRedirect />} />}>
        <Route element={<ParentProvider><Outlet /></ParentProvider>}>
          <Route path="/setup" element={<Setup />} />
          <Route element={<ParentLayout />}>
            <Route path="/" element={null} />
            <Route path="/map" element={null} />
            <Route path="/map/details" element={<RouteDetailsSheet />} />
            <Route path="/alerts" element={null} />
            <Route path="/settings" element={null} />
            <Route path="/settings/edit-child" element={<EditChildRoute />} />
            <Route path="/settings/edit-child/:id" element={<EditChildRoute />} />
          </Route>
        </Route>
      </Route>
      <Route element={<ProtectedRoute unauthenticatedElement={<RequireAuthRedirect />} />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminLiveMap />} />
          <Route path="substitutions" element={<AdminSubstitutions />} />
          <Route path="buses" element={<AdminBuses />} />
          <Route path="routes" element={<AdminRoutes />} />
          <Route path="notify" element={<AdminNotify />} />
        </Route>
        <Route path="/drive" element={<Drive />} />
      </Route>
      <Route path="*" element={<PageNotFound />} />
    </Routes>
    </motion.div>
    </AnimatePresence>
  );
};


function App() {

  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <ScrollToTop />
          <AuthenticatedApp />
        </Router>
        <Toaster />
      </QueryClientProvider>
    </AuthProvider>
  )
}

export default App