import { useEffect, useState } from 'react';
import { getAllUsers, getBlockedAccounts, getFlaggedAccounts } from '../services/api';
import PageHeader from '../components/PageHeader';
import RiskBadge from '../components/RiskBadge';
import { Users, Shield, UserX } from 'lucide-react';

export default function AdminPanel() {
  const [users, setUsers] = useState([]);
  const [blocked, setBlocked] = useState([]);
  const [flagged, setFlagged] = useState([]);
  const [tab, setTab] = useState('users');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getAllUsers(), getBlockedAccounts(), getFlaggedAccounts()])
      .then(([u, b, f]) => { setUsers(u.data); setBlocked(b.data); setFlagged(f.data); })
      .finally(() => setLoading(false));
  }, []);

  const tabs = [
    { id: 'users', label: 'Users', icon: Users },
    { id: 'blocked', label: `Blocked (${blocked.length})`, icon: UserX },
    { id: 'flagged', label: `Flagged (${flagged.length})`, icon: Shield },
  ];

  return (
    <div className="animate-fade">
      <PageHeader title="Admin Panel" subtitle="User management and account oversight" />

      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem' }}>
        {tabs.map(({ id, label, icon: Icon }) => (
          <button key={id} onClick={() => setTab(id)} style={{
            display: 'flex', alignItems: 'center', gap: '0.5rem',
            padding: '0.625rem 1.25rem', borderRadius: '10px', border: '1px solid',
            cursor: 'pointer', fontSize: '0.875rem', fontWeight: 500,
            background: tab === id ? 'rgba(124,58,237,0.1)' : 'transparent',
            borderColor: tab === id ? 'rgba(124,58,237,0.4)' : 'rgba(255,255,255,0.1)',
            color: tab === id ? '#a78bfa' : 'rgba(255,255,255,0.5)'
          }}>
            <Icon size={16} /> {label}
          </button>
        ))}
      </div>

      {loading ? <div style={{ textAlign: 'center', color: 'rgba(255,255,255,0.4)', padding: '3rem' }}>Loading...</div> : (
        <div style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', padding: '1.5rem' }}>
          {tab === 'users' && (
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                  {['Name', 'Username', 'Email', 'Role', 'Status'].map(h => (
                    <th key={h} style={{ padding: '0.75rem', textAlign: 'left', fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)', fontWeight: 500 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.username} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                    <td style={{ padding: '0.75rem', fontSize: '0.875rem', color: 'white', fontWeight: 500 }}>{u.fullName}</td>
                    <td style={{ padding: '0.75rem', fontSize: '0.8rem', color: 'rgba(255,255,255,0.6)' }}>{u.username}</td>
                    <td style={{ padding: '0.75rem', fontSize: '0.8rem', color: 'rgba(255,255,255,0.6)' }}>{u.email}</td>
                    <td style={{ padding: '0.75rem' }}>
                      <span style={{ fontSize: '0.75rem', padding: '0.2rem 0.6rem', borderRadius: '20px', background: u.role === 'ADMIN' ? 'rgba(124,58,237,0.1)' : 'rgba(0,212,255,0.1)', color: u.role === 'ADMIN' ? '#a78bfa' : '#00d4ff', border: `1px solid ${u.role === 'ADMIN' ? 'rgba(124,58,237,0.3)' : 'rgba(0,212,255,0.3)'}` }}>
                        {u.role}
                      </span>
                    </td>
                    <td style={{ padding: '0.75rem' }}>
                      <span style={{ fontSize: '0.75rem', padding: '0.2rem 0.6rem', borderRadius: '20px', background: u.isActive ? 'rgba(48,209,88,0.1)' : 'rgba(255,59,48,0.1)', color: u.isActive ? '#30d158' : '#ff3b30', border: `1px solid ${u.isActive ? 'rgba(48,209,88,0.3)' : 'rgba(255,59,48,0.3)'}` }}>
                        {u.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {(tab === 'blocked' || tab === 'flagged') && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {(tab === 'blocked' ? blocked : flagged).map(acc => (
                <div key={acc.accountId} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', background: 'rgba(255,255,255,0.03)', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.05)' }}>
                  <div>
                    <div style={{ fontWeight: 600, color: 'white' }}>{acc.accountId}</div>
                    <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.4)' }}>{acc.ownerName}</div>
                    {acc.flagReason && <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.3)', marginTop: '0.25rem' }}>{acc.flagReason}</div>}
                  </div>
                  <RiskBadge level={acc.riskLevel || 'HIGH'} score={acc.riskScore} />
                </div>
              ))}
              {(tab === 'blocked' ? blocked : flagged).length === 0 && (
                <div style={{ textAlign: 'center', color: 'rgba(255,255,255,0.3)', padding: '2rem' }}>No accounts found</div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}