import { useEffect, useState } from 'react';
import { getAlerts, createEscalation, getPendingActions, processAdminAction } from '../services/api';
import { useAuth } from '../context/AuthContext';
import RiskBadge from '../components/RiskBadge';
import PageHeader from '../components/PageHeader';
import { ClipboardList, CheckCircle, XCircle } from 'lucide-react';

export default function ReviewQueue() {
  const { user } = useAuth();
  const [alerts, setAlerts] = useState([]);
  const [pending, setPending] = useState([]);
  const [loading, setLoading] = useState(true);
  const [note, setNote] = useState({});

  useEffect(() => {
    Promise.all([
      getAlerts(),
      user.role === 'ADMIN' ? getPendingActions() : Promise.resolve({ data: [] })
    ]).then(([al, pe]) => {
      setAlerts(al.data.filter(a => a.status === 'OPEN' || a.status === 'UNDER_REVIEW'));
      setPending(pe.data);
    }).finally(() => setLoading(false));
  }, []);

  const escalate = async (alert, recommendation) => {
    try {
      await createEscalation({
        accountId: alert.accountId,
        alertId: alert.alertId,
        recommendation,
        analystNote: note[alert.alertId] || ''
      });
      setAlerts(prev => prev.filter(a => a.alertId !== alert.alertId));
      alert(`Escalated to admin: ${recommendation}`);
    } catch { alert('Failed to escalate'); }
  };

  const adminAction = async (action, decision) => {
    try {
      await processAdminAction({ actionId: action.actionId, decision, adminNote: note[action.actionId] || '' });
      setPending(prev => prev.filter(p => p.actionId !== action.actionId));
    } catch { alert('Failed to process action'); }
  };

  if (loading) return <div style={{ textAlign: 'center', color: 'rgba(255,255,255,0.4)', padding: '3rem' }}>Loading...</div>;

  return (
    <div className="animate-fade">
      <PageHeader title="Review Queue" subtitle="Accounts requiring manual investigation" />

      {user.role === 'ADMIN' && pending.length > 0 && (
        <div style={{ marginBottom: '2rem' }}>
          <h2 style={{ fontSize: '1rem', fontWeight: 600, color: 'white', marginBottom: '1rem' }}>
            Pending Admin Approval ({pending.length})
          </h2>
          {pending.map(action => (
            <div key={action.actionId} style={{
              background: 'rgba(124,58,237,0.05)', border: '1px solid rgba(124,58,237,0.2)',
              borderRadius: '14px', padding: '1.25rem', marginBottom: '0.75rem'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                <div>
                  <div style={{ fontWeight: 600, color: 'white' }}>{action.accountId}</div>
                  <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.4)' }}>
                    Recommended by {action.recommendedBy}: <strong style={{ color: action.recommendation === 'BLOCK' ? '#ff3b30' : '#30d158' }}>{action.recommendation}</strong>
                  </div>
                  {action.analystNote && <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)', marginTop: '0.25rem' }}>Note: {action.analystNote}</div>}
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button onClick={() => adminAction(action, 'APPROVED')} style={{
                    background: 'rgba(48,209,88,0.1)', border: '1px solid rgba(48,209,88,0.3)',
                    color: '#30d158', padding: '0.5rem 1rem', borderRadius: '8px', cursor: 'pointer',
                    display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8rem'
                  }}>
                    <CheckCircle size={14} /> Approve
                  </button>
                  <button onClick={() => adminAction(action, 'REJECTED')} style={{
                    background: 'rgba(255,59,48,0.1)', border: '1px solid rgba(255,59,48,0.3)',
                    color: '#ff3b30', padding: '0.5rem 1rem', borderRadius: '8px', cursor: 'pointer',
                    display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8rem'
                  }}>
                    <XCircle size={14} /> Reject
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <h2 style={{ fontSize: '1rem', fontWeight: 600, color: 'white', marginBottom: '1rem' }}>
        Open Alerts ({alerts.length})
      </h2>

      {alerts.length === 0 ? (
        <div style={{ textAlign: 'center', color: 'rgba(255,255,255,0.3)', padding: '3rem' }}>
          <ClipboardList size={48} style={{ marginBottom: '1rem', opacity: 0.3 }} />
          <div>No items in review queue</div>
        </div>
      ) : (
        alerts.map(alert => (
          <div key={alert.alertId} style={{
            background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: '14px', padding: '1.25rem', marginBottom: '0.75rem'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
              <div>
                <div style={{ fontWeight: 600, color: 'white', marginBottom: '0.25rem' }}>{alert.accountId}</div>
                <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)' }}>{alert.message}</div>
              </div>
              <RiskBadge level={alert.riskLevel} score={alert.riskScore} />
            </div>
            <textarea
              placeholder="Add investigation note..."
              value={note[alert.alertId] || ''}
              onChange={e => setNote(prev => ({ ...prev, [alert.alertId]: e.target.value }))}
              style={{
                width: '100%', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '8px', color: 'white', padding: '0.75rem', fontSize: '0.8rem',
                resize: 'vertical', minHeight: '60px', marginBottom: '0.75rem', outline: 'none'
              }}
            />
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button onClick={() => escalate(alert, 'BLOCK')} style={{
                background: 'rgba(255,59,48,0.1)', border: '1px solid rgba(255,59,48,0.3)',
                color: '#ff3b30', padding: '0.5rem 1rem', borderRadius: '8px',
                cursor: 'pointer', fontSize: '0.8rem', fontWeight: 500
              }}>
                Recommend Block
              </button>
              <button onClick={() => escalate(alert, 'CLEAR')} style={{
                background: 'rgba(48,209,88,0.1)', border: '1px solid rgba(48,209,88,0.3)',
                color: '#30d158', padding: '0.5rem 1rem', borderRadius: '8px',
                cursor: 'pointer', fontSize: '0.8rem', fontWeight: 500
              }}>
                Recommend Clear
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );
}