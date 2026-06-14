import { useEffect, useState } from 'react';
import { getAllUsers, getBlockedAccounts, getFlaggedAccounts } from '../services/api';
import axios from 'axios';
import PageHeader from '../components/PageHeader';
import RiskBadge from '../components/RiskBadge';
import { Users, Shield, UserX, UserPlus, Check, X, Eye, EyeOff } from 'lucide-react';

const BASE_URL = 'http://localhost:8080/api';

export default function AdminPanel() {
  const [users, setUsers] = useState([]);
  const [blocked, setBlocked] = useState([]);
  const [flagged, setFlagged] = useState([]);
  const [tab, setTab] = useState('users');
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [form, setForm] = useState({ username: '', email: '', password: '', fullName: '' });
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    Promise.all([getAllUsers(), getBlockedAccounts(), getFlaggedAccounts()])
      .then(([u, b, f]) => { setUsers(u.data); setBlocked(b.data); setFlagged(f.data); })
      .finally(() => setLoading(false));
  }, []);

  // Password validation rules
  const rules = [
    { label: 'At least 8 characters', pass: form.password.length >= 8 },
    { label: 'One uppercase letter', pass: /[A-Z]/.test(form.password) },
    { label: 'One number', pass: /[0-9]/.test(form.password) },
    { label: 'One special character (!@#$%^&*)', pass: /[!@#$%^&*]/.test(form.password) },
  ];

  const isPasswordValid = rules.every(r => r.pass);

  const handleCreateAnalyst = async (e) => {
    e.preventDefault();
    if (!isPasswordValid) { setFormError('Please fix password requirements'); return; }
    setCreating(true);
    setFormError('');
    setFormSuccess('');
    try {
      const token = localStorage.getItem('token');
      await axios.post(`${BASE_URL}/admin/create-analyst`, form, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setFormSuccess(`Analyst "${form.username}" created successfully!`);
      setForm({ username: '', email: '', password: '', fullName: '' });
      // Refresh users
      getAllUsers().then(res => setUsers(res.data));
      setTimeout(() => { setShowCreateForm(false); setFormSuccess(''); }, 2000);
    } catch (err) {
      setFormError(err.response?.data || 'Failed to create analyst');
    } finally {
      setCreating(false);
    }
  };

  const tabs = [
    { id: 'users', label: 'Users', icon: Users },
    { id: 'create', label: 'Create Analyst', icon: UserPlus },
    { id: 'blocked', label: `Blocked (${blocked.length})`, icon: UserX },
    { id: 'flagged', label: `Flagged (${flagged.length})`, icon: Shield },
  ];

  return (
    <div className="animate-fade">
      <PageHeader title="Admin Panel" subtitle="User management and account oversight" />

      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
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

      {loading && tab !== 'create' ? (
        <div style={{ textAlign: 'center', color: 'rgba(255,255,255,0.4)', padding: '3rem' }}>Loading...</div>
      ) : (
        <>
          {/* Create Analyst Form */}
          {tab === 'create' && (
            <div style={{ maxWidth: '500px' }}>
              <div style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', padding: '2rem' }}>
                <h2 style={{ fontSize: '1.1rem', fontWeight: 600, color: 'white', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <UserPlus size={20} color="#a78bfa" /> Create New Analyst
                </h2>

                <form onSubmit={handleCreateAnalyst} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {[
                    { label: 'Full Name', key: 'fullName', type: 'text', placeholder: 'John Doe' },
                    { label: 'Username', key: 'username', type: 'text', placeholder: 'johndoe' },
                    { label: 'Email', key: 'email', type: 'email', placeholder: 'john@bank.com' },
                  ].map(({ label, key, type, placeholder }) => (
                    <div key={key}>
                      <label style={{ display: 'block', fontSize: '0.8rem', color: 'rgba(255,255,255,0.6)', marginBottom: '0.5rem', fontWeight: 500 }}>
                        {label}
                      </label>
                      <input type={type} placeholder={placeholder} value={form[key]}
                        onChange={e => setForm({ ...form, [key]: e.target.value })}
                        style={{
                          width: '100%', padding: '0.75rem 1rem',
                          background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)',
                          borderRadius: '10px', color: 'white', fontSize: '0.9rem', outline: 'none'
                        }}
                        onFocus={e => e.target.style.borderColor = 'rgba(124,58,237,0.5)'}
                        onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
                      />
                    </div>
                  ))}

                  {/* Password with validation */}
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', color: 'rgba(255,255,255,0.6)', marginBottom: '0.5rem', fontWeight: 500 }}>
                      Password
                    </label>
                    <div style={{ position: 'relative' }}>
                      <input type={showPass ? 'text' : 'password'} placeholder="••••••••"
                        value={form.password}
                        onChange={e => setForm({ ...form, password: e.target.value })}
                        style={{
                          width: '100%', padding: '0.75rem 2.5rem 0.75rem 1rem',
                          background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)',
                          borderRadius: '10px', color: 'white', fontSize: '0.9rem', outline: 'none'
                        }}
                        onFocus={e => e.target.style.borderColor = 'rgba(124,58,237,0.5)'}
                        onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
                      />
                      <button type="button" onClick={() => setShowPass(!showPass)} style={{
                        position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)',
                        background: 'none', border: 'none', color: 'rgba(255,255,255,0.4)', cursor: 'pointer'
                      }}>
                        {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>

                    {/* Password rules */}
                    {form.password.length > 0 && (
                      <div style={{ marginTop: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                        {rules.map(({ label, pass }) => (
                          <div key={label} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.75rem', color: pass ? '#30d158' : 'rgba(255,255,255,0.4)' }}>
                            {pass ? <Check size={12} /> : <X size={12} />}
                            {label}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {formError && (
                    <div style={{ background: 'rgba(255,59,48,0.1)', border: '1px solid rgba(255,59,48,0.3)', color: '#ff3b30', padding: '0.75rem', borderRadius: '8px', fontSize: '0.8rem' }}>
                      {formError}
                    </div>
                  )}
                  {formSuccess && (
                    <div style={{ background: 'rgba(48,209,88,0.1)', border: '1px solid rgba(48,209,88,0.3)', color: '#30d158', padding: '0.75rem', borderRadius: '8px', fontSize: '0.8rem' }}>
                      {formSuccess}
                    </div>
                  )}

                  <button type="submit" disabled={creating || !isPasswordValid} style={{
                    padding: '0.875rem', background: isPasswordValid ? 'linear-gradient(135deg, #7c3aed, #00d4ff)' : 'rgba(255,255,255,0.1)',
                    border: 'none', borderRadius: '10px', color: 'white',
                    fontSize: '0.9rem', fontWeight: 600, cursor: (creating || !isPasswordValid) ? 'not-allowed' : 'pointer',
                    opacity: creating ? 0.7 : 1
                  }}>
                    {creating ? 'Creating...' : 'Create Analyst Account'}
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* Users Table */}
          {tab === 'users' && (
            <div style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', padding: '1.5rem' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                    {['Name', 'Username', 'Email', 'Role', 'Status', 'Last Login'].map(h => (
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
                      <td style={{ padding: '0.75rem', fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)' }}>
                        {u.lastLoginAt ? new Date(u.lastLoginAt).toLocaleString() : 'Never'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Blocked/Flagged */}
          {(tab === 'blocked' || tab === 'flagged') && (
            <div style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', padding: '1.5rem' }}>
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
            </div>
          )}
        </>
      )}
    </div>
  );
}