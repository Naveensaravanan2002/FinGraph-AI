import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { getHighRiskAccounts, getRecentAlerts, getRecentTransactions, getAllAccounts } from '../services/api';
import StatCard from '../components/StatCard';
import RiskBadge from '../components/RiskBadge';
import PageHeader from '../components/PageHeader';
import { AlertTriangle, Users, Activity, TrendingUp, ArrowRight, RefreshCw } from 'lucide-react';

const PAGE_SIZE = 25;

export default function Dashboard() {
  const [accounts, setAccounts] = useState([]);
  const [highRisk, setHighRisk] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [txPage, setTxPage] = useState(PAGE_SIZE);
  const [alertPage, setAlertPage] = useState(PAGE_SIZE);
  const [lastUpdated, setLastUpdated] = useState(null);
  const navigate = useNavigate();

  const fetchData = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const [acc, hr, al, tx] = await Promise.all([
        getAllAccounts(),
        getHighRiskAccounts(),
        getRecentAlerts(),
        getRecentTransactions()
      ]);
      setAccounts(acc.data);
      setHighRisk(hr.data);
      setAlerts(al.data);
      setTransactions(tx.data);
      setLastUpdated(new Date().toLocaleTimeString());
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
    // Live update every 30 seconds
    const interval = setInterval(() => fetchData(true), 30000);
    return () => clearInterval(interval);
  }, [fetchData]);

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh' }}>
      <div style={{ color: 'rgba(255,255,255,0.4)' }}>Loading dashboard...</div>
    </div>
  );

  const mediumRisk = accounts.filter(a => a.riskLevel === 'MEDIUM').length;

  return (
    <div className="animate-fade">
      <PageHeader
        title="Dashboard"
        subtitle={lastUpdated ? `Last updated: ${lastUpdated}` : 'Real-time AML monitoring'}
        action={
          <button onClick={() => fetchData(true)} style={{
            display: 'flex', alignItems: 'center', gap: '0.5rem',
            background: 'rgba(0,212,255,0.1)', border: '1px solid rgba(0,212,255,0.2)',
            color: '#00d4ff', padding: '0.5rem 1rem', borderRadius: '8px',
            cursor: 'pointer', fontSize: '0.8rem'
          }}>
            <RefreshCw size={14} /> Refresh
          </button>
        }
      />

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', marginBottom: '2rem' }}>
        <StatCard title="Total Accounts" value={accounts.length} icon={Users} color="#00d4ff" />
        <StatCard title="High Risk" value={highRisk.length} icon={AlertTriangle} color="#ff3b30" />
        <StatCard title="Medium Risk" value={mediumRisk} icon={Activity} color="#ff9500" />
        <StatCard title="Active Alerts" value={alerts.length} icon={TrendingUp} color="#7c3aed" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
        {/* High Risk Accounts */}
        <div style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', padding: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <h2 style={{ fontSize: '1rem', fontWeight: 600, color: 'white' }}>
              High Risk Accounts
              <span style={{ marginLeft: '0.5rem', fontSize: '0.75rem', color: '#ff3b30', background: 'rgba(255,59,48,0.1)', padding: '0.2rem 0.5rem', borderRadius: '20px' }}>
                {highRisk.length}
              </span>
            </h2>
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
            <>
              {highRisk.slice(0, alertPage).map(acc => (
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
              ))}
              {alertPage < highRisk.length && (
                <button onClick={() => setAlertPage(prev => prev + PAGE_SIZE)} style={{
                  width: '100%', padding: '0.625rem', background: 'rgba(255,255,255,0.04)',
                  border: '1px solid rgba(255,255,255,0.08)', borderRadius: '8px',
                  color: 'rgba(255,255,255,0.5)', cursor: 'pointer', fontSize: '0.8rem', marginTop: '0.5rem'
                }}>
                  Load more ({highRisk.length - alertPage} remaining)
                </button>
              )}
            </>
          )}
        </div>

        {/* Recent Alerts */}
        <div style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', padding: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <h2 style={{ fontSize: '1rem', fontWeight: 600, color: 'white' }}>
              Recent Alerts
              <span style={{ marginLeft: '0.5rem', fontSize: '0.75rem', color: '#ff9500', background: 'rgba(255,149,0,0.1)', padding: '0.2rem 0.5rem', borderRadius: '20px' }}>
                {alerts.length}
              </span>
            </h2>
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
            // Deduplicate alerts by accountId + riskScore
            [...new Map(alerts.map(a => [`${a.accountId}-${a.riskScore}`, a])).values()]
              .slice(0, 8)
              .map(alert => (
                <div key={alert.alertId} onClick={() => navigate(`/account/${alert.accountId}`)}
                  style={{
                    padding: '0.75rem', borderRadius: '10px', marginBottom: '0.5rem',
                    background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)',
                    cursor: 'pointer', transition: 'all 0.2s'
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.06)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.03)'}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ fontSize: '0.8rem', color: 'white', fontWeight: 500 }}>{alert.accountId}</div>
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
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
          <h2 style={{ fontSize: '1rem', fontWeight: 600, color: 'white' }}>
            Live Transaction Feed
            <span style={{ marginLeft: '0.5rem', fontSize: '0.75rem', color: '#30d158', background: 'rgba(48,209,88,0.1)', padding: '0.2rem 0.5rem', borderRadius: '20px' }}>
              {transactions.length} today
            </span>
          </h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.7rem', color: '#30d158' }}>
            <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#30d158', display: 'inline-block', animation: 'pulse 2s infinite' }} />
            Live
          </div>
        </div>
        {transactions.length === 0 ? (
          <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: '0.875rem', textAlign: 'center', padding: '2rem' }}>
            No recent transactions
          </div>
        ) : (
          <>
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
                  {transactions.slice(0, txPage).map(tx => (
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
            {txPage < transactions.length && (
              <button onClick={() => setTxPage(prev => prev + PAGE_SIZE)} style={{
                width: '100%', padding: '0.625rem', background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.08)', borderRadius: '8px',
                color: 'rgba(255,255,255,0.5)', cursor: 'pointer', fontSize: '0.8rem', marginTop: '0.75rem'
              }}>
                Load more ({transactions.length - txPage} remaining)
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}