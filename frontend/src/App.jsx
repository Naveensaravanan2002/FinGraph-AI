import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { NotificationProvider, useNotifications } from './context/NotificationContext';
import { useState, useCallback, useEffect } from 'react';

import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Alerts from './pages/Alerts';
import ReviewQueue from './pages/ReviewQueue';
import AccountDetail from './pages/AccountDetail';
import Reports from './pages/Reports';
import AdminPanel from './pages/AdminPanel';
import Metrics from './pages/Metrics';
import GraphView from './pages/GraphView';
import Navbar from './components/Navbar';
import Toast from './components/Toast';
import { useWebSocket } from './hooks/useWebSocket';

function AppLayout() {
  const { user } = useAuth();
  const { addNotification } = useNotifications();
  const [toasts, setToasts] = useState([]);

  const handleAlert = useCallback((alert, isHighRisk = false) => {
    // Add to global notification center
    addNotification({ ...alert, isHighRisk });

    // Show toast
    const id = Date.now();
    setToasts(prev => [...prev, { id, alert, isHighRisk }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 5000);
  }, [addNotification]);

  useWebSocket(handleAlert);

  if (!user) return <Navigate to="/login" replace />;

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <Navbar />
      <main style={{
        flex: 1, marginLeft: '240px',
        padding: '2rem', position: 'relative',
        minHeight: '100vh'
      }}>
        <Routes>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/alerts" element={<Alerts />} />
          <Route path="/review" element={<ReviewQueue />} />
          <Route path="/account/:accountId" element={<AccountDetail />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/graph" element={<GraphView />} />
          {user.role === 'ADMIN' && (
            <>
              <Route path="/admin" element={<AdminPanel />} />
              <Route path="/metrics" element={<Metrics />} />
            </>
          )}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </main>

      {/* Toast notifications */}
      <div style={{
        position: 'fixed', top: '1rem', right: '1rem',
        zIndex: 9999, display: 'flex', flexDirection: 'column', gap: '0.5rem'
      }}>
        {toasts.map(t => (
          <Toast key={t.id} alert={t.alert} isHighRisk={t.isHighRisk}
            onClose={() => setToasts(prev => prev.filter(x => x.id !== t.id))} />
        ))}
      </div>
    </div>
  );
}

function AuthGuard() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div style={{
        minHeight: '100vh', display: 'flex',
        alignItems: 'center', justifyContent: 'center',
        background: 'var(--bg-primary)', color: 'rgba(255,255,255,0.4)'
      }}>
        Loading...
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;
  return <AppLayout />;
}

export default function App() {
  return (
    <AuthProvider>
      <NotificationProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/*" element={<AuthGuard />} />
          </Routes>
        </BrowserRouter>
      </NotificationProvider>
    </AuthProvider>
  );
}