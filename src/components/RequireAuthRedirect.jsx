import { Navigate, useLocation } from 'react-router-dom';

// Sends unauthenticated users to the login page, remembering where they were
// headed so the login page can resume the driver/admin flow after sign-in.
export default function RequireAuthRedirect() {
  const location = useLocation();
  const target = location.pathname + location.search;
  return <Navigate to={`/login?returnTo=${encodeURIComponent(target)}`} replace />;
}