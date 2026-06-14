import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard, Bell, ClipboardList, BarChart3,
  Network, FileText, Shield, Activity, LogOut, Zap
} from 'lucide-react';

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/alerts', icon: Bell, label: 'Alerts' },
  { to: '/review', icon: ClipboardList, label: 'Review Queue' },
  { to: '/graph', icon: Network, label: 'Graph View' },
  { to: '/reports', icon: FileText, label: 'Reports' },
];

const adminItems = [
  { to: '/admin', icon: Shield, label: 'Admin Panel' },
  { to: '/metrics', icon: Activity, label: 'Performance' },
];

export default function Navbar() {
  const { user, logoutUser } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logoutUser();
    navigate('/login');
  };

  return (
    <nav style={{
      position: 'fixed', left: 0, top: 0, bottom: 0,
      width: '240px', background: 'rgba(8,8,16,0.95)',
      backdropFilter: 'blur(20px)',
      borderRight: '1px solid rgba(255,255,255,0.06)',
      display: 'flex', flexDirection: 'column',
      padding: '1.5rem 0', zIndex: 100
    }}>
      {/* Logo */}
      <div style={{ padding: '0 1.5rem 2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <div style={{
            width: '32px', height: '32px', borderRadius: '8px',
            background: 'linear-gradient(135deg, #00d4ff, #7c3aed)',
            display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}>
            <Zap size={18} color="white" />
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: '0.95rem', color: 'white' }}>FinGraph AI</div>
            <div style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.4)' }}>AML Detection</div>
          </div>
        </div>
      </div>

      {/* Nav items */}
      <div style={{ flex: 1, padding: '0 0.75rem', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink key={to} to={to} style={({ isActive }) => ({
            display: 'flex', alignItems: 'center', gap: '0.75rem',
            padding: '0.65rem 0.75rem', borderRadius: '10px',
            color: isActive ? 'white' : 'rgba(255,255,255,0.5)',
            background: isActive ? 'rgba(0,212,255,0.1)' : 'transparent',
            border: isActive ? '1px solid rgba(0,212,255,0.2)' : '1px solid transparent',
            textDecoration: 'none', fontSize: '0.875rem', fontWeight: 500,
            transition: 'all 0.2s ease'
          })}>
            <Icon size={18} />
            {label}
          </NavLink>
        ))}

        {user?.role === 'ADMIN' && (
          <>
            <div style={{ height: '1px', background: 'rgba(255,255,255,0.06)', margin: '0.75rem 0' }} />
            <div style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.3)', padding: '0 0.75rem 0.5rem', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
              Admin
            </div>
            {adminItems.map(({ to, icon: Icon, label }) => (
              <NavLink key={to} to={to} style={({ isActive }) => ({
                display: 'flex', alignItems: 'center', gap: '0.75rem',
                padding: '0.65rem 0.75rem', borderRadius: '10px',
                color: isActive ? 'white' : 'rgba(255,255,255,0.5)',
                background: isActive ? 'rgba(124,58,237,0.1)' : 'transparent',
                border: isActive ? '1px solid rgba(124,58,237,0.2)' : '1px solid transparent',
                textDecoration: 'none', fontSize: '0.875rem', fontWeight: 500,
                transition: 'all 0.2s ease'
              })}>
                <Icon size={18} />
                {label}
              </NavLink>
            ))}
          </>
        )}
      </div>

      {/* User info */}
      <div style={{ padding: '1rem 1.5rem', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
        <div style={{ fontSize: '0.8rem', color: 'white', fontWeight: 600 }}>{user?.fullName}</div>
        <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.4)', marginBottom: '0.75rem' }}>{user?.role}</div>
        <button onClick={handleLogout} style={{
          display: 'flex', alignItems: 'center', gap: '0.5rem',
          background: 'rgba(255,59,48,0.1)', border: '1px solid rgba(255,59,48,0.2)',
          color: '#ff3b30', padding: '0.5rem 0.75rem', borderRadius: '8px',
          cursor: 'pointer', fontSize: '0.8rem', width: '100%', fontWeight: 500
        }}>
          <LogOut size={14} /> Logout
        </button>
      </div>
    </nav>
  );
}