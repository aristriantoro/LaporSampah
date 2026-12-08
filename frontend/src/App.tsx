import React from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { LoadingState } from './components/StateViews';
import { ToastProvider } from './components/ui/Toast';
import { AuthProvider, useAuth } from './hooks/useAuth';
import { AdminMapPage } from './pages/AdminMapPage';
import { AdminReportDetailPage } from './pages/AdminReportDetailPage';
import { AdminReportsPage } from './pages/AdminReportsPage';
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/LoginPage';
import { MyReportsPage } from './pages/MyReportsPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { PublicMapPage } from './pages/PublicMapPage';
import { PublicReportDetailPage } from './pages/PublicReportDetailPage';
import { PublicReportsPage } from './pages/PublicReportsPage';
import { RegisterPage } from './pages/RegisterPage';
import { ReportFormPage } from './pages/ReportFormPage';

function RequireAuth({ children }: { children: React.ReactElement }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-gutter-xl">
        <LoadingState cards={0} />
      </div>
    );
  }

  if (!user) {
    const redirect = encodeURIComponent(`${location.pathname}${location.search}`);
    return <Navigate to={`/login?redirect=${redirect}`} replace />;
  }

  return children;
}

function RequireAdmin({ children }: { children: React.ReactElement }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-gutter-xl">
        <LoadingState cards={0} />
      </div>
    );
  }

  if (!user) {
    const redirect = encodeURIComponent(`${location.pathname}${location.search}`);
    return <Navigate to={`/login?redirect=${redirect}`} replace />;
  }

  if (user.role !== 'admin') {
    return <Navigate to="/" replace />;
  }

  return children;
}

export function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/map" element={<PublicMapPage />} />
          <Route path="/reports" element={<PublicReportsPage />} />
          <Route path="/reports/:id" element={<PublicReportDetailPage />} />

          <Route
            path="/report"
            element={
              <RequireAuth>
                <ReportFormPage />
              </RequireAuth>
            }
          />
          <Route
            path="/my-reports"
            element={
              <RequireAuth>
                <MyReportsPage />
              </RequireAuth>
            }
          />

          <Route
            path="/admin"
            element={
              <RequireAdmin>
                <AdminReportsPage />
              </RequireAdmin>
            }
          />
          <Route
            path="/admin/map"
            element={
              <RequireAdmin>
                <AdminMapPage />
              </RequireAdmin>
            }
          />
          <Route
            path="/admin/reports/:id"
            element={
              <RequireAdmin>
                <AdminReportDetailPage />
              </RequireAdmin>
            }
          />

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
        </BrowserRouter>
      </ToastProvider>
    </AuthProvider>
  );
}

export default App;
