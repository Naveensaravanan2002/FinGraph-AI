import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAlerts, getHighRiskAlerts } from '../services/api';
import RiskBadge from '../components/RiskBadge';
import PageHeader from '../components/PageHeader';
import { Bell } from 'lucide-react';

const PAGE_SIZE = 25;

export default function Alerts() {
  const [allAlerts, setAllAlerts] = useState([]);
  const [filter, setFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(PAGE_SIZE);
  const navigate = useNavigate();

  useEffect(() => {
    setPage(PAGE_SIZE);
    const fn = filter === 'HIGH' ? getHighRiskAlerts : getAlerts;
    fn().then(res => {
      // Deduplicate by alertId
      const unique = [...new Map(res.data.map(a => [a.alertId, a])).values()];
      setAllAlerts(unique);
    }).finally(() => setLoading(false));
  }, [filter]);

  const filtered = filter === 'MEDIUM'
    ? allAlerts.filter(a => a.riskLevel === 'MEDIUM')
    : allAlerts;

  const visible = filtered.slice(0, page);
  const remaining = filtered.length - page;

  return (
    <div className="animate-fade">
      <PageHeader
        title="Alerts"
        subtitle={`${filtered.length} total alerts`}
        action={
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            {['ALL', 'HIGH', 'MEDIUM'].map(f => (
              <button key={f} onClick={() => setFilter(f)} style={{
                padding: '0.5rem 1rem', borderRadius: '8px', border: '1px solid',
                cursor: 'pointer', fontSize: '0.8rem', fontWeight: 500,
                background: filter === f ? 'rgba(0,212,255,0.1)' : 'transparent',
                borderColor: filter === f ? 'rgba(0,212,255,0.4)' : 'rgba(255,255,255,0.1)',
                color: filter === f ? '#00d4ff' : 'rgba(255,255,255,0.5)'
              }}>{f}</button>
            ))}
          </div>
        }
      />

      {loading ? (
        <div style={{ textAlign: 'center', color: 'rgba(255,255,255,0.4)', padding: '3rem' }}>Loading alerts...</div>
      ) : filtered.length === 0 ? (
        <div style={{ textAlign: 'center', color: 'rgba(255,255,255,0.3)', padding: '3rem' }}>
          <Bell size={48} style={{ marginBottom: '1rem', opacity: 0.3 }} />
          <div>No alerts found</div>
        </div>
      ) : (
        <>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {visible.map(alert => (
              <div key={alert.alertId} onClick={() => navigate(`/account/${alert.accountId}`)}
                style={{
                  background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
                  borderRadius: '14px', padding: '1.25rem', cursor: 'pointer',
                  transition: 'all 0.2s', display: 'grid',
                  gridTemplateColumns: '1fr 1fr 1fr auto', gap: '1rem', alignItems: 'center'
                }}
                onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.07)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.15)'; }}
                onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'; }}
              >
                <div>
                  <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'white', marginBottom: '0.25rem' }}>
                    {alert.accountId}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)' }}>{alert.alertType}</div>
                </div>
                <div>
                  {alert.detectedPatterns?.split(',').map(p => p.trim()).filter(Boolean).map(p => (
                    <span key={p} style={{ marginRight: '0.4rem', background: 'rgba(255,255,255,0.06)', padding: '0.2rem 0.5rem', borderRadius: '4px', fontSize: '0.7rem', color: 'rgba(255,255,255,0.6)' }}>
                      {p}
                    </span>
                  ))}
                </div>
                <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)' }}>
                  {alert.createdAt ? new Date(alert.createdAt).toLocaleString() : '—'}
                </div>
                <RiskBadge level={alert.riskLevel} score={alert.riskScore} />
              </div>
            ))}
          </div>
          {remaining > 0 && (
            <button onClick={() => setPage(prev => prev + PAGE_SIZE)} style={{
              width: '100%', padding: '0.875rem', marginTop: '1rem',
              background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: '12px', color: 'rgba(255,255,255,0.6)', cursor: 'pointer',
              fontSize: '0.875rem', fontWeight: 500
            }}>
              Load more ({remaining} remaining)
            </button>
          )}
        </>
      )}
    </div>
  );
}