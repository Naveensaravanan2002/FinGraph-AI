import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { getAlerts, createEscalation, getPendingActions, processAdminAction } from '../services/api';
import { useAuth } from '../context/AuthContext';
import RiskBadge from '../components/RiskBadge';
import PageHeader from '../components/PageHeader';
import { ClipboardList, CheckCircle, XCircle, AlertTriangle } from 'lucide-react';

function ConfirmModal({ show, onConfirm, onCancel, type, accountId }) {
  if (!show) return null;
  const isBlock = type === 'BLOCK';
  const color = isBlock ? '#ff3b30' : '#30d158';
  return createPortal(
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      zIndex: 9999, backdropFilter: 'blur(4px)'
    }}>
      <div style={{
        background: '#0f0f1a', border: `1px solid ${color}40`,
        borderRadius: '16px', padding: '2rem', maxWidth: '380px', width: '90%',
        boxShadow: `0 20px 60px rgba(0,0,0,0.6), 0 0 40px ${color}10`
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
          <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: `${color}15`, border: `1px solid ${color}30`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {isBlock ? <XCircle size={22} color={color} /> : <CheckCircle size={22} color={color} />}
          </div>
          <div>
            <div style={{ fontWeight: 700, color: 'white', fontSize: '1rem' }}>
              Recommend {isBlock ? 'Block' : 'Clear'}
            </div>
            <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.4)' }}>
              Account: {accountId}
            </div>
          </div>
        </div>
        <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.875rem', lineHeight: 1.5, marginBottom: '1.5rem' }}>
          {isBlock
            ? `You are recommending to BLOCK account ${accountId}. This will be escalated to an Admin for final approval.`
            : `You are recommending to CLEAR account ${accountId}. This will be escalated to an Admin for final approval.`
          }
        </p>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button onClick={onCancel} style={{
            flex: 1, padding: '0.75rem', background: 'rgba(255,255,255,0.06)',
            border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px',
            color: 'rgba(255,255,255,0.7)', cursor: 'pointer', fontWeight: 500, fontSize: '0.875rem'
          }}>
            Cancel
          </button>
          <button onClick={onConfirm} style={{
            flex: 1, padding: '0.75rem', background: `${color}20`,
            border: `1px solid ${color}40`, borderRadius: '10px',
            color, cursor: 'pointer', fontWeight: 600, fontSize: '0.875rem'
          }}>
            Confirm {isBlock ? 'Block' : 'Clear'}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

function SuccessToast({ message, onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 3000);
    return () => clearTimeout(t);
  }, [onClose]);

  return (
    <div style={{
      position: 'fixed', bottom: '2rem', right: '2rem',
      background: 'rgba(48,209,88,0.15)', border: '1px solid rgba(48,209,88,0.4)',
      borderRadius: '12px', padding: '1rem 1.5rem',
      color: '#30d158', fontWeight: 600, fontSize: '0.875rem',
      zIndex: 9999, animation: 'slideIn 0.3s ease',
      boxShadow: '0 8px 24px rgba(0,0,0,0.4)'
    }}>
      ✅ {message}
    </div>
  );
}

export default function ReviewQueue() {
  const { user } = useAuth();
  const [alerts, setAlerts] = useState([]);
  const [pending, setPending] = useState([]);
  const [loading, setLoading] = useState(true);
  const [note, setNote] = useState({});
  const [modal, setModal] = useState(null); // { alert, type }
  const [toast, setToast] = useState('');

  const loadData = async () => {
    const [al, pe] = await Promise.all([
      getAlerts(),
      user.role === 'ADMIN' ? getPendingActions() : Promise.resolve({ data: [] })
    ]);
    setAlerts(al.data.filter(a => a.status === 'OPEN' || a.status === 'UNDER_REVIEW'));
    setPending(pe.data);
    setLoading(false);
  };

  useEffect(() => { loadData(); }, []);

  const handleEscalate = (alert, type) => {
    setModal({ alert, type });
  };

  const confirmEscalate = async () => {
    const { alert, type } = modal;
    setModal(null);
    try {
      await createEscalation({
        accountId: alert.accountId,
        alertId: alert.alertId,
        recommendation: type,
        analystNote: note[alert.alertId] || ''
      });
      setAlerts(prev => prev.filter(a => a.alertId !== alert.alertId));
      setToast(`Escalated to Admin: Recommend ${type} for ${alert.accountId}`);
    } catch {
      setToast('Failed to escalate. Please try again.');
    }
  };

  const adminAction = async (action, decision) => {
    try {
      await processAdminAction({
        actionId: action.actionId,
        decision,
        adminNote: note[action.actionId] || ''
      });
      setPending(prev => prev.filter(p => p.actionId !== action.actionId));
      setToast(`Action ${decision}: Account ${action.accountId}`);
    } catch (err) {
      const errMsg = err.response?.data?.message || err.response?.data || 'Failed to process action.';
      setToast(typeof errMsg === 'string' ? errMsg : 'Failed to process action.');
    }
  };

  if (loading) return (
    <div style={{ textAlign: 'center', color: 'rgba(255,255,255,0.4)', padding: '3rem' }}>Loading...</div>
  );

  return (
    <div className="animate-fade">
      <PageHeader title="Review Queue" subtitle="Accounts requiring manual investigation" />

      {/* Admin pending approvals */}
      {user.role === 'ADMIN' && pending.length > 0 && (
        <div style={{ marginBottom: '2rem' }}>
          <h2 style={{ fontSize: '1rem', fontWeight: 600, color: 'white', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <AlertTriangle size={18} color="#ff9500" />
            Pending Admin Approval ({pending.length})
          </h2>
          {pending.map(action => (
            <div key={action.actionId} style={{
              background: 'rgba(124,58,237,0.05)', border: '1px solid rgba(124,58,237,0.2)',
              borderRadius: '14px', padding: '1.25rem', marginBottom: '0.75rem'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                <div>
                  <div style={{ fontWeight: 600, color: 'white', marginBottom: '0.25rem' }}>{action.accountId}</div>
                  <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.4)' }}>
                    Analyst <strong style={{ color: 'white' }}>{action.recommendedBy}</strong> recommends:{' '}
                    <strong style={{ color: action.recommendation === 'BLOCK' ? '#ff3b30' : '#30d158' }}>
                      {action.recommendation}
                    </strong>
                  </div>
                  {action.analystNote && (
                    <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)', marginTop: '0.25rem', fontStyle: 'italic' }}>
                      "{action.analystNote}"
                    </div>
                  )}
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button onClick={() => adminAction(action, 'APPROVED')} style={{
                    background: 'rgba(48,209,88,0.1)', border: '1px solid rgba(48,209,88,0.3)',
                    color: '#30d158', padding: '0.5rem 1rem', borderRadius: '8px', cursor: 'pointer',
                    display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8rem', fontWeight: 500
                  }}>
                    <CheckCircle size={14} /> Approve
                  </button>
                  <button onClick={() => adminAction(action, 'REJECTED')} style={{
                    background: 'rgba(255,59,48,0.1)', border: '1px solid rgba(255,59,48,0.3)',
                    color: '#ff3b30', padding: '0.5rem 1rem', borderRadius: '8px', cursor: 'pointer',
                    display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8rem', fontWeight: 500
                  }}>
                    <XCircle size={14} /> Reject
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Admin empty pending state */}
      {user.role === 'ADMIN' && pending.length === 0 && (
        <div style={{ textAlign: 'center', color: 'rgba(255,255,255,0.3)', padding: '3rem' }}>
          <CheckCircle size={48} style={{ marginBottom: '1rem', opacity: 0.3, color: '#30d158' }} />
          <div>No pending actions requiring approval</div>
        </div>
      )}

      {/* Open alerts queue */}
      {user.role === 'ANALYST' && (
        <>
          <h2 style={{ fontSize: '1rem', fontWeight: 600, color: 'white', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <ClipboardList size={18} color="#00d4ff" />
            Open Investigation Queue ({alerts.length})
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
                    <div style={{ fontWeight: 600, color: 'white', marginBottom: '0.25rem', fontSize: '0.95rem' }}>
                      {alert.accountId}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)', marginBottom: '0.25rem' }}>
                      {alert.message}
                    </div>
                    {alert.detectedPatterns && (
                      <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                        {alert.detectedPatterns.split(',').map(p => p.trim()).filter(Boolean).map(p => (
                          <span key={p} style={{ background: 'rgba(255,255,255,0.06)', padding: '0.15rem 0.5rem', borderRadius: '4px', fontSize: '0.7rem', color: 'rgba(255,255,255,0.5)' }}>
                            {p}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <RiskBadge level={alert.riskLevel} score={alert.riskScore} />
                </div>

                <textarea
                  placeholder="Add investigation note (optional)..."
                  value={note[alert.alertId] || ''}
                  onChange={e => setNote(prev => ({ ...prev, [alert.alertId]: e.target.value }))}
                  style={{
                    width: '100%', background: 'rgba(255,255,255,0.04)',
                    border: '1px solid rgba(255,255,255,0.08)', borderRadius: '8px',
                    color: 'white', padding: '0.625rem 0.75rem', fontSize: '0.8rem',
                    resize: 'vertical', minHeight: '56px', marginBottom: '0.75rem',
                    outline: 'none', fontFamily: 'inherit'
                  }}
                  onFocus={e => e.target.style.borderColor = 'rgba(0,212,255,0.3)'}
                  onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.08)'}
                />

                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  <button onClick={() => handleEscalate(alert, 'BLOCK')} style={{
                    display: 'flex', alignItems: 'center', gap: '0.4rem',
                    background: 'rgba(255,59,48,0.1)', border: '1px solid rgba(255,59,48,0.3)',
                    color: '#ff3b30', padding: '0.5rem 1rem', borderRadius: '8px',
                    cursor: 'pointer', fontSize: '0.8rem', fontWeight: 500
                  }}>
                    <XCircle size={14} /> Recommend Block
                  </button>
                  <button onClick={() => handleEscalate(alert, 'CLEAR')} style={{
                    display: 'flex', alignItems: 'center', gap: '0.4rem',
                    background: 'rgba(48,209,88,0.1)', border: '1px solid rgba(48,209,88,0.3)',
                    color: '#30d158', padding: '0.5rem 1rem', borderRadius: '8px',
                    cursor: 'pointer', fontSize: '0.8rem', fontWeight: 500
                  }}>
                    <CheckCircle size={14} /> Recommend Clear
                  </button>
                </div>
              </div>
            ))
          )}
        </>
      )}

      {/* Confirmation Modal */}
      <ConfirmModal
        show={!!modal}
        type={modal?.type}
        accountId={modal?.alert?.accountId}
        onConfirm={confirmEscalate}
        onCancel={() => setModal(null)}
      />

      {/* Success Toast */}
      {toast && <SuccessToast message={toast} onClose={() => setToast('')} />}
    </div>
  );
}