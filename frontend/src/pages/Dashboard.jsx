import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getHighRiskAccounts, getRecentAlerts, getRecentTransactions, getAllAccounts } from '../services/api';
import StatCard from '../components/StatCard';
import RiskBadge from '../components/RiskBadge';
import PageHeader from '../components/PageHeader';
import { AlertTriangle, Users, Activity, TrendingUp, ArrowRight } from 'lucide-react';

export default function Dashboard() {
  const [accounts, setAccounts] = useState([]);
  const [highRisk, setHighRisk] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([
      getAllAccounts(),
      getHighRiskAccounts(),
      getRecentAlerts(),
      getRecentTransactions()
    ]).then(([acc, hr, al, tx]) => {
      setAccounts(acc.data);
      setHighRisk(hr.data);
      setAlerts(al.data);
      setTransactions(tx.data);
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh' }}>
      <div style={{ color: 'rgba(255,255,255,0.4)' }}>Loading dashboard...</div>
    </div>
  );

  return (
    <div className="animate-fade">
      <PageHeader title="Dashboard" subtitle="Real-time AML monitoring overview" />

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', marginBottom: '2rem' }}>
        <StatCard title="Total Accounts" value={accounts.length} icon={Users} color="#00d4ff" />
        <StatCard title="High Risk" value={highRisk.length} icon={AlertTriangle} color="#ff3b30" />
        <StatCard title="Active Alerts" value={alerts.length} icon={Activity} color="#ff9500" />
        <StatCard title="Transactions Today" value={transactions.length} icon={TrendingUp} color="#30d158" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
        {/* High Risk Accounts */}
        <div style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', padding: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <h2 style={{ fontSize: '1rem', fontWeight: 600, color: 'white' }}>High Risk Accounts</h2>
            <button onClick={() => navigate('/alerts')} style={{
              background: 'none', border: 'none', color: '#00d4ff', cursor: 'pointer',
              fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.25rem'
            }}>
              View all <ArrowRight size={14} />
            </button>
          </div>
          {highRisk.length === 0 ? (
            <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: '0.875rem', textAlign: 'center', padding: '2rem' }}>
              No high risk accounts detected
            </div>
          ) : (
            highRisk.slice(0, 5).map(acc => (
              <div key={acc.accountId} onClick={() => navigate(`/account/${acc.accountId}`)}
                style={{
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  padding: '0.75rem', borderRadius: '10px', marginBottom: '0.5rem',
                  background: 'rgba(255,255,255,0.03)', cursor: 'pointer',
                  border: '1px solid rgba(255,255,255,0.05)', transition: 'all 0.2s'
                }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.06)'}
                onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.03)'}
              >
                <div>
                  <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'white' }}>{acc.accountId}</div>
                  <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)' }}>{acc.ownerName}</div>
                </div>
                <RiskBadge level={acc.riskLevel} score={acc.riskScore} />
              </div>
            ))
          )}
        </div>

        {/* Recent Alerts */}
        <div style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', padding: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <h2 style={{ fontSize: '1rem', fontWeight: 600, color: 'white' }}>Recent Alerts</h2>
            <button onClick={() => navigate('/alerts')} style={{
              background: 'none', border: 'none', color: '#00d4ff', cursor: 'pointer',
              fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.25rem'
            }}>
              View all <ArrowRight size={14} />
            </button>
          </div>
          {alerts.length === 0 ? (
            <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: '0.875rem', textAlign: 'center', padding: '2rem' }}>
              No recent alerts
            </div>
          ) : (
            alerts.slice(0, 5).map(alert => (
              <div key={alert.alertId} style={{
                padding: '0.75rem', borderRadius: '10px', marginBottom: '0.5rem',
                background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ fontSize: '0.8rem', color: 'white', fontWeight: 500 }}>
                    {alert.accountId}
                  </div>
                  <RiskBadge level={alert.riskLevel} score={alert.riskScore} />
                </div>
                <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.4)', marginTop: '0.25rem' }}>
                  {alert.alertType} · {alert.status}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Recent Transactions */}
      <div style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', padding: '1.5rem', marginTop: '1.5rem' }}>
        <h2 style={{ fontSize: '1rem', fontWeight: 600, color: 'white', marginBottom: '1.25rem' }}>Live Transaction Feed</h2>
        {transactions.length === 0 ? (
          <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: '0.875rem', textAlign: 'center', padding: '2rem' }}>
            No recent transactions
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                  {['Transaction ID', 'From', 'To', 'Amount', 'Status', 'Time'].map(h => (
                    <th key={h} style={{ padding: '0.75rem', textAlign: 'left', fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)', fontWeight: 500 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {transactions.slice(0, 8).map(tx => (
                  <tr key={tx.transactionId} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                    <td style={{ padding: '0.75rem', fontSize: '0.8rem', color: 'rgba(255,255,255,0.6)' }}>
                      {tx.transactionId?.substring(0, 8)}...
                    </td>
                    <td style={{ padding: '0.75rem', fontSize: '0.8rem', color: 'white' }}>{tx.fromAccountId}</td>
                    <td style={{ padding: '0.75rem', fontSize: '0.8rem', color: 'white' }}>{tx.toAccountId}</td>
                    <td style={{ padding: '0.75rem', fontSize: '0.8rem', color: '#30d158', fontWeight: 600 }}>
                      ₹{tx.amount?.toLocaleString('en-IN')}
                    </td>
                    <td style={{ padding: '0.75rem' }}>
                      <span style={{
                        fontSize: '0.7rem', padding: '0.2rem 0.6rem', borderRadius: '20px',
                        background: tx.flagged ? 'rgba(255,59,48,0.1)' : 'rgba(48,209,88,0.1)',
                        color: tx.flagged ? '#ff3b30' : '#30d158',
                        border: `1px solid ${tx.flagged ? 'rgba(255,59,48,0.3)' : 'rgba(48,209,88,0.3)'}`
                      }}>
                        {tx.flagged ? 'Flagged' : 'Clean'}
                      </span>
                    </td>
                    <td style={{ padding: '0.75rem', fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)' }}>
                      {tx.timestamp ? new Date(tx.timestamp).toLocaleTimeString() : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}