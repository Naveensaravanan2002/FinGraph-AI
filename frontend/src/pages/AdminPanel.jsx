import { useEffect, useState } from 'react';
import { 
  getAllUsers, getBlockedAccounts, getFlaggedAccounts, 
  resetDataset, triggerNormalTx, triggerCyclePattern, 
  triggerMulePattern, triggerStructuringPattern, triggerRapidPattern,
  activateUser, deactivateUser, deleteUser
} from '../services/api';
import axios from 'axios';
import PageHeader from '../components/PageHeader';
import RiskBadge from '../components/RiskBadge';
import ThemedModal from '../components/ThemedModal';
import { Users, Shield, UserX, UserPlus, Check, X, Eye, EyeOff, Activity, RotateCcw } from 'lucide-react';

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
  const [demoStatus, setDemoStatus] = useState('');
  const [modalConfig, setModalConfig] = useState(null);

  useEffect(() => {
    Promise.all([getAllUsers(), getBlockedAccounts(), getFlaggedAccounts()])
      .then(([u, b, f]) => { setUsers(u.data); setBlocked(b.data); setFlagged(f.data); })
      .finally(() => setLoading(false));
  }, []);

  const handleActivate = (username) => {
    setModalConfig({
      title: 'Activate Analyst Account',
      description: `Are you sure you want to activate the analyst account "${username}"?\nThis user will be restored and allowed to log in and manage the compliance workflows.`,
      confirmText: 'Activate',
      confirmColor: '#30d158', // Green
      icon: Users,
      showCancel: true,
      onConfirm: async () => {
        setModalConfig(null);
        try {
          await activateUser(username);
          setUsers(prev => prev.map(u => u.username === username ? { ...u, isActive: true } : u));
        } catch (err) {
          const errMsg = err.response?.data?.message || err.response?.data || 'Failed to activate user.';
          setModalConfig({
            title: 'Action Failed',
            description: errMsg,
            confirmText: 'Close',
            confirmColor: '#ff3b30',
            showCancel: false,
            onConfirm: () => setModalConfig(null)
          });
        }
      }
    });
  };

  const handleDeactivate = (username) => {
    setModalConfig({
      title: 'Deactivate Analyst Account',
      description: `Are you sure you want to deactivate the analyst account "${username}"?\nThis user will be prevented from logging in or performing any compliance actions until reactivated.`,
      confirmText: 'Deactivate',
      confirmColor: '#ff9500', // Orange
      icon: Users,
      showCancel: true,
      onConfirm: async () => {
        setModalConfig(null);
        try {
          await deactivateUser(username);
          setUsers(prev => prev.map(u => u.username === username ? { ...u, isActive: false } : u));
        } catch (err) {
          const errMsg = err.response?.data?.message || err.response?.data || 'Failed to deactivate user.';
          setModalConfig({
            title: 'Action Failed',
            description: errMsg,
            confirmText: 'Close',
            confirmColor: '#ff3b30',
            showCancel: false,
            onConfirm: () => setModalConfig(null)
          });
        }
      }
    });
  };

  const handleDelete = (username) => {
    setModalConfig({
      title: 'Delete Analyst Account',
      description: `WARNING: Are you sure you want to permanently delete the analyst account "${username}"?\nThis action is irreversible and all local record association will be disconnected.`,
      confirmText: 'Delete Permanently',
      confirmColor: '#ff3b30', // Red
      icon: Users,
      showCancel: true,
      onConfirm: async () => {
        setModalConfig(null);
        try {
          await deleteUser(username);
          setUsers(prev => prev.filter(u => u.username !== username));
        } catch (err) {
          const errMsg = err.response?.data?.message || err.response?.data || 'Failed to delete user.';
          setModalConfig({
            title: 'Action Failed',
            description: errMsg,
            confirmText: 'Close',
            confirmColor: '#ff3b30',
            showCancel: false,
            onConfirm: () => setModalConfig(null)
          });
        }
      }
    });
  };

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

  const handleReset = async () => {
    setDemoStatus('Resetting database and generating 100 accounts/500 transactions...');
    try {
      await resetDataset();
      setDemoStatus('Database reset successful! 100 Accounts, 500 Transactions, 40 Alerts generated.');
      Promise.all([getBlockedAccounts(), getFlaggedAccounts()])
        .then(([b, f]) => { setBlocked(b.data); setFlagged(f.data); });
    } catch (err) {
      setDemoStatus('Reset failed: ' + (err.response?.data || err.message));
    }
  };

  const handleTrigger = async (trigger, label) => {
    setDemoStatus(`Triggering ${label}...`);
    try {
      await trigger();
      setDemoStatus(`${label} pattern triggered successfully!`);
      Promise.all([getBlockedAccounts(), getFlaggedAccounts()])
        .then(([b, f]) => { setBlocked(b.data); setFlagged(f.data); });
    } catch (err) {
      setDemoStatus(`Failed to trigger ${label}: ` + (err.response?.data || err.message));
    }
  };

  const tabs = [
    { id: 'users', label: 'Users', icon: Users },
    { id: 'create', label: 'Create Analyst', icon: UserPlus },
    { id: 'blocked', label: `Blocked (${blocked.length})`, icon: UserX },
    { id: 'flagged', label: `Flagged (${flagged.length})`, icon: Shield },
    { id: 'simulator', label: 'Demo Simulator', icon: Activity },
  ];

  return (
    <div style={{ animation: 'fadeIn 0.4s ease forwards' }}>
      <PageHeader title="Admin Command Center" subtitle="Manage compliance analysts, review emergency states, and run demonstrations." />

      {loading ? (
        <div style={{ color: 'rgba(255,255,255,0.4)', textAlign: 'center', padding: '3rem' }}>Loading data...</div>
      ) : (
        <>
          {/* Navigation Tabs */}
          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '2rem', borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: '0.75rem', overflowX: 'auto' }}>
            {tabs.map(t => {
              const Icon = t.icon;
              const active = tab === t.id;
              return (
                <button key={t.id} onClick={() => setTab(t.id)} style={{
                  display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.625rem 1.25rem',
                  background: active ? 'rgba(255,255,255,0.06)' : 'transparent',
                  border: '1px solid ' + (active ? 'rgba(255,255,255,0.1)' : 'transparent'),
                  borderRadius: '10px', color: active ? 'white' : 'rgba(255,255,255,0.4)',
                  fontWeight: active ? 600 : 500, cursor: 'pointer', fontSize: '0.85rem', whiteSpace: 'nowrap'
                }}>
                  <Icon size={16} />
                  {t.label}
                </button>
              );
            })}
          </div>

          {/* Create Analyst Form */}
          {tab === 'create' && (
            <div style={{ maxWidth: '500px' }}>
              <div style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', padding: '2rem' }}>
                <h2 style={{ fontSize: '1.1rem', fontWeight: 600, color: 'white', marginBottom: '1.5rem' }}>Create Analyst Account</h2>
                <form onSubmit={handleCreateAnalyst} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)', marginBottom: '0.5rem' }}>Full Name</label>
                    <input type="text" required value={form.fullName} onChange={e => setForm({ ...form, fullName: e.target.value })}
                      style={{ width: '100%', padding: '0.75rem 1rem', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '10px', color: 'white', fontSize: '0.875rem' }} />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)', marginBottom: '0.5rem' }}>Username</label>
                    <input type="text" required value={form.username} onChange={e => setForm({ ...form, username: e.target.value })}
                      style={{ width: '100%', padding: '0.75rem 1rem', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '10px', color: 'white', fontSize: '0.875rem' }} />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)', marginBottom: '0.5rem' }}>Email Address</label>
                    <input type="email" required value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}
                      style={{ width: '100%', padding: '0.75rem 1rem', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '10px', color: 'white', fontSize: '0.875rem' }} />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)', marginBottom: '0.5rem' }}>Security Password</label>
                    <div style={{ position: 'relative' }}>
                      <input type={showPass ? 'text' : 'password'} required value={form.password} onChange={e => setForm({ ...form, password: e.target.value })}
                        style={{ width: '100%', padding: '0.75rem 2.5rem 0.75rem 1rem', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '10px', color: 'white', fontSize: '0.875rem' }} />
                      <button type="button" onClick={() => setShowPass(!showPass)} style={{ position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'rgba(255,255,255,0.4)', cursor: 'pointer' }}>
                        {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', marginTop: '0.75rem' }}>
                      {rules.map(r => (
                        <div key={r.label} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.75rem', color: r.pass ? '#30d158' : 'rgba(255,255,255,0.3)' }}>
                          {r.pass ? <Check size={12} /> : <div style={{ width: 12, height: 12, borderRadius: '50%', border: '1px solid rgba(255,255,255,0.2)' }} />}
                          {r.label}
                        </div>
                      ))}
                    </div>
                  </div>

                  {formError && <div style={{ background: 'rgba(255,59,48,0.1)', border: '1px solid rgba(255,59,48,0.3)', color: '#ff3b30', padding: '0.75rem 1rem', borderRadius: '8px', fontSize: '0.8rem' }}>{formError}</div>}
                  {formSuccess && <div style={{ background: 'rgba(48,209,88,0.1)', border: '1px solid rgba(48,209,88,0.3)', color: '#30d158', padding: '0.75rem 1rem', borderRadius: '8px', fontSize: '0.8rem' }}>{formSuccess}</div>}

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
                    {['Name', 'Username', 'Email', 'Role', 'Status', 'Last Login', 'Actions'].map(h => (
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
                      <td style={{ padding: '0.75rem' }}>
                        {u.role === 'ANALYST' && (
                          <div style={{ display: 'flex', gap: '0.5rem' }}>
                            {u.isActive ? (
                              <button onClick={() => handleDeactivate(u.username)} style={{
                                background: 'rgba(255,149,0,0.1)', border: '1px solid rgba(255,149,0,0.3)',
                                color: '#ff9500', padding: '0.25rem 0.5rem', borderRadius: '6px', cursor: 'pointer',
                                fontSize: '0.75rem', fontWeight: 500
                              }}>
                                Deactivate
                              </button>
                            ) : (
                              <button onClick={() => handleActivate(u.username)} style={{
                                background: 'rgba(48,209,88,0.1)', border: '1px solid rgba(48,209,88,0.3)',
                                color: '#30d158', padding: '0.25rem 0.5rem', borderRadius: '6px', cursor: 'pointer',
                                fontSize: '0.75rem', fontWeight: 500
                              }}>
                                Activate
                              </button>
                            )}
                            <button onClick={() => handleDelete(u.username)} style={{
                              background: 'rgba(255,59,48,0.1)', border: '1px solid rgba(255,59,48,0.3)',
                              color: '#ff3b30', padding: '0.25rem 0.5rem', borderRadius: '6px', cursor: 'pointer',
                              fontSize: '0.75rem', fontWeight: 500
                            }}>
                              Delete
                            </button>
                          </div>
                        )}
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

          {/* Demo Simulator Tab */}
          {tab === 'simulator' && (
            <div style={{ maxWidth: '600px' }}>
              <div style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', padding: '2rem' }}>
                <h2 style={{ fontSize: '1.1rem', fontWeight: 600, color: 'white', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Activity size={20} color="#a78bfa" /> Controlled Demo Simulator
                </h2>
                <p style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.5)', marginBottom: '1.5rem', lineHeight: '1.4' }}>
                  Manage the hackathon demonstration state. Reset the database to the target state (100 Accounts, 500 Transactions, 40 Alerts) or trigger specific transactional patterns deterministically.
                </p>

                {/* Reset Section */}
                <div style={{ borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: '1.5rem', marginBottom: '1.5rem' }}>
                  <button onClick={handleReset} style={{
                    display: 'flex', alignItems: 'center', gap: '0.5rem',
                    padding: '0.75rem 1.5rem', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)',
                    color: '#ef4444', borderRadius: '10px', fontWeight: 600, cursor: 'pointer', fontSize: '0.9rem'
                  }}>
                    <RotateCcw size={16} /> Reset Demo Dataset
                  </button>
                  <span style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.3)', display: 'block', marginTop: '0.5rem' }}>
                    Warning: This will clear all accounts, transactions, alerts, and escalations, and generate exactly 100 accounts, 500 transactions, and 40 alerts.
                  </span>
                </div>

                {/* Triggers Section */}
                <h3 style={{ fontSize: '0.9rem', fontWeight: 600, color: 'white', marginBottom: '1rem' }}>Trigger Transaction Patterns</h3>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                  {[
                    { label: 'Normal Transaction', desc: 'Clean low-risk transfer', trigger: triggerNormalTx, color: '#30d158' },
                    { label: 'Circular AML Pattern', desc: 'Looping transfers (Cycle)', trigger: triggerCyclePattern, color: '#ff3b30' },
                    { label: 'Mule Pattern', desc: 'Splitting / forwarding transfers', trigger: triggerMulePattern, color: '#ff9500' },
                    { label: 'Structuring Pattern', desc: 'Transfers just below ₹50k', trigger: triggerStructuringPattern, color: '#ffcc00' },
                    { label: 'Rapid Movement Pattern', desc: 'Multi-hop rapid chain', trigger: triggerRapidPattern, color: '#ff3b30' }
                  ].map(({ label, desc, trigger, color }) => (
                    <button key={label} onClick={() => handleTrigger(trigger, label)} style={{
                      textAlign: 'left', padding: '1rem', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)',
                      borderRadius: '12px', cursor: 'pointer', transition: 'all 0.2s', display: 'flex', flexDirection: 'column', gap: '0.25rem'
                    }}
                    onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; e.currentTarget.style.borderColor = color + '40'; }}
                    onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.02)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)'; }}
                    >
                      <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'white' }}>{label}</div>
                      <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)' }}>{desc}</div>
                    </button>
                  ))}
                </div>

                {/* Status Toast */}
                {demoStatus && (
                  <div style={{ marginTop: '1.5rem', background: 'rgba(124,58,237,0.1)', border: '1px solid rgba(124,58,237,0.3)', color: '#c084fc', padding: '0.75rem 1rem', borderRadius: '8px', fontSize: '0.8rem' }}>
                    {demoStatus}
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      )}

      {/* Themed Modal for confirmations and alert messages */}
      <ThemedModal {...modalConfig} show={modalConfig !== null} onCancel={() => setModalConfig(null)} />
    </div>
  );
}