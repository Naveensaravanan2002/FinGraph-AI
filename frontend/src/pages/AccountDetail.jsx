import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { 
  getAccount, getAccountRisk, getAccountTransactions, getAccountAlerts, 
  downloadReport, getAiExplanation, emergencyBlockAccount, 
  emergencyClearAccount, emergencyUnblockAccount 
} from '../services/api';
import RiskBadge from '../components/RiskBadge';
import PageHeader from '../components/PageHeader';
import ThemedModal from '../components/ThemedModal';
import { Download, User, TrendingUp, AlertTriangle, Brain, Loader, Shield } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const PAGE_SIZE = 25;

export default function AccountDetail() {
  const { accountId } = useParams();
  const { user } = useAuth();
  const [account, setAccount] = useState(null);
  const [risk, setRisk] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [txPage, setTxPage] = useState(PAGE_SIZE);
  const [aiExplanation, setAiExplanation] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [modalConfig, setModalConfig] = useState(null);
  const [reasonText, setReasonText] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const [acc, rsk, txs, als] = await Promise.all([
        getAccount(accountId),
        getAccountRisk(accountId),
        getAccountTransactions(accountId),
        getAccountAlerts(accountId)
      ]);
      setAccount(acc.data);
      setRisk(rsk.data);
      setTransactions(txs.data);
      setAlerts(als.data);
    } catch (error) {
      console.error("Failed to load account details", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [accountId]);

  const handleDownload = async () => {
    try {
      const res = await downloadReport(accountId);
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = `report-${accountId}.pdf`;
      a.click();
    } catch {
      setModalConfig({
        title: 'Download Failed',
        description: 'Failed to download PDF report. Please try again later.',
        confirmText: 'Close',
        confirmColor: '#ff3b30',
        showCancel: false,
        onConfirm: () => setModalConfig(null)
      });
    }
  };

  const handleAiExplanation = async () => {
    setAiLoading(true);
    try {
      const res = await getAiExplanation(accountId);
      setAiExplanation(res.data);
    } catch {
      setAiExplanation('AI explanation service not available. Configure Azure OpenAI on work laptop to enable this feature.');
    } finally {
      setAiLoading(false);
    }
  };

  const handleEmergencyBlock = () => {
    setReasonText('');
    setModalConfig({
      title: 'Emergency Block Account',
      description: `You are initiating an emergency BLOCK on account ${accountId}.\nThis will bypass the standard Analyst recommendation workflow, immediately freeze the account, and automatically resolve all active alerts.\n\nPlease provide an administrative reason for this override:`,
      showInput: true,
      confirmText: 'Execute Block',
      confirmColor: '#ff3b30', // Red
      icon: Shield,
      showCancel: true,
      onConfirm: async () => {
        const reason = reasonText;
        setModalConfig(null);
        try {
          const res = await emergencyBlockAccount(accountId, reason);
          setAccount(res.data);
          // Reload details
          loadData();
        } catch (err) {
          const errMsg = err.response?.data?.message || err.response?.data || 'Failed to emergency block account.';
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

  const handleEmergencyClear = () => {
    setReasonText('');
    setModalConfig({
      title: 'Emergency Clear Account',
      description: `You are initiating an emergency CLEAR on account ${accountId}.\nThis will bypass the standard Analyst recommendation workflow, reset the account risk status to ACTIVE (LOW risk), and resolve all active alerts.\n\nPlease provide an administrative reason for this override:`,
      showInput: true,
      confirmText: 'Execute Clear',
      confirmColor: '#30d158', // Green
      icon: Shield,
      showCancel: true,
      onConfirm: async () => {
        const reason = reasonText;
        setModalConfig(null);
        try {
          const res = await emergencyClearAccount(accountId, reason);
          setAccount(res.data);
          loadData();
        } catch (err) {
          const errMsg = err.response?.data?.message || err.response?.data || 'Failed to emergency clear account.';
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

  const handleEmergencyUnblock = () => {
    setReasonText('');
    setModalConfig({
      title: 'Emergency Unblock Account',
      description: `You are initiating an emergency UNBLOCK on account ${accountId}.\nThis will transition the account back to ACTIVE status (LOW risk) and resolve any active alerts.\n\nPlease provide an administrative reason for this override:`,
      showInput: true,
      confirmText: 'Execute Unblock',
      confirmColor: '#30d158', // Green
      icon: Shield,
      showCancel: true,
      onConfirm: async () => {
        const reason = reasonText;
        setModalConfig(null);
        try {
          const res = await emergencyUnblockAccount(accountId, reason);
          setAccount(res.data);
          loadData();
        } catch (err) {
          const errMsg = err.response?.data?.message || err.response?.data || 'Failed to emergency unblock account.';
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

  if (loading) return <div style={{ textAlign: 'center', color: 'rgba(255,255,255,0.4)', padding: '3rem' }}>Loading account...</div>;
  if (!account) return <div style={{ textAlign: 'center', color: '#ff3b30', padding: '3rem' }}>Account not found</div>;

  const scoreColor = risk?.riskLevel === 'HIGH' ? '#ff3b30' : risk?.riskLevel === 'MEDIUM' ? '#ff9500' : '#30d158';

  return (
    <div className="animate-fade">
      <PageHeader
        title={`Account ${accountId}`}
        subtitle={account.ownerName}
        action={
          <button onClick={handleDownload} style={{
            display: 'flex', alignItems: 'center', gap: '0.5rem',
            background: 'rgba(0,212,255,0.1)', border: '1px solid rgba(0,212,255,0.3)',
            color: '#00d4ff', padding: '0.625rem 1.25rem', borderRadius: '10px',
            cursor: 'pointer', fontSize: '0.875rem', fontWeight: 500
          }}>
            <Download size={16} /> Download Report
          </button>
        }
      />

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
        {/* Left Side: Account Info */}
        <div style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', padding: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
            <div style={{ width: '56px', height: '56px', borderRadius: '50%', background: 'linear-gradient(135deg, #00d4ff22, #7c3aed22)', border: '1px solid rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <User size={24} color="rgba(255,255,255,0.5)" />
            </div>
            <div>
              <div style={{ fontSize: '1.1rem', fontWeight: 700, color: 'white' }}>{account.ownerName}</div>
              <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.4)' }}>{account.email}</div>
            </div>
            <div style={{ marginLeft: 'auto' }}>
              <RiskBadge level={account.riskLevel || 'LOW'} score={account.riskScore} />
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
            {[
              { label: 'Account Type', value: account.accountType },
              { label: 'Status', value: account.status },
              { label: 'Balance', value: account.balance ? `₹${account.balance?.toLocaleString('en-IN', { maximumFractionDigits: 0 })}` : '—' },
            ].map(({ label, value }) => (
              <div key={label} style={{ background: 'rgba(255,255,255,0.03)', borderRadius: '10px', padding: '0.75rem' }}>
                <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.4)', marginBottom: '0.25rem' }}>{label}</div>
                <div style={{ fontSize: '0.9rem', color: 'white', fontWeight: 600 }}>{value || '—'}</div>
              </div>
            ))}
          </div>
          {account.flagReason && (
            <div style={{ marginTop: '1rem', background: 'rgba(255,59,48,0.08)', border: '1px solid rgba(255,59,48,0.2)', borderRadius: '10px', padding: '0.75rem' }}>
              <div style={{ fontSize: '0.7rem', color: '#ff3b30', marginBottom: '0.25rem', fontWeight: 600 }}>FLAG REASON</div>
              <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.7)' }}>{account.flagReason}</div>
            </div>
          )}
        </div>

        {/* Right Side: Risk Score & Admin Actions */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Risk Score Card */}
          <div style={{ background: 'rgba(255,255,255,0.04)', border: `1px solid ${scoreColor}30`, borderRadius: '16px', padding: '1.5rem', textAlign: 'center' }}>
            <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)', marginBottom: '1rem', textTransform: 'uppercase' }}>Risk Score</div>
            <div style={{
              width: '120px', height: '120px', borderRadius: '50%', margin: '0 auto 1rem',
              background: `conic-gradient(${scoreColor} ${(risk?.riskScore || 0) * 3.6}deg, rgba(255,255,255,0.05) 0deg)`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: `0 0 30px ${scoreColor}30`
            }}>
              <div style={{ width: '90px', height: '90px', borderRadius: '50%', background: 'var(--bg-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
                <div style={{ fontSize: '2rem', fontWeight: 800, color: scoreColor }}>{risk?.riskScore || 0}</div>
                <div style={{ fontSize: '0.6rem', color: 'rgba(255,255,255,0.4)' }}>/ 100</div>
              </div>
            </div>
            <div style={{ fontWeight: 600, color: scoreColor, marginBottom: '1rem' }}>{risk?.riskLevel || 'LOW'}</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {risk?.detectedPatterns?.map(p => (
                <span key={p} style={{ background: `${scoreColor}15`, border: `1px solid ${scoreColor}30`, color: scoreColor, padding: '0.3rem 0.75rem', borderRadius: '20px', fontSize: '0.7rem', fontWeight: 500 }}>
                  {p}
                </span>
              ))}
            </div>
          </div>

          {/* Admin Emergency Card (Visible to ADMIN only) */}
          {user && user.role === 'ADMIN' && (
            <div style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', padding: '1.5rem' }}>
              <h3 style={{ fontSize: '0.85rem', fontWeight: 600, color: 'white', marginBottom: '1rem', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Shield size={16} color="#ef4444" /> Admin Emergency Override
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {account.status !== 'BLOCKED' ? (
                  <>
                    <button onClick={handleEmergencyBlock} style={{
                      width: '100%', padding: '0.75rem', background: 'rgba(255,59,48,0.1)',
                      border: '1px solid rgba(255,59,48,0.3)', borderRadius: '10px',
                      color: '#ff3b30', cursor: 'pointer', fontWeight: 600, fontSize: '0.875rem'
                    }}>
                      Direct Block Account
                    </button>
                    {account.status === 'FLAGGED' && (
                      <button onClick={handleEmergencyClear} style={{
                        width: '100%', padding: '0.75rem', background: 'rgba(48,209,88,0.1)',
                        border: '1px solid rgba(48,209,88,0.3)', borderRadius: '10px',
                        color: '#30d158', cursor: 'pointer', fontWeight: 600, fontSize: '0.875rem'
                      }}>
                        Direct Clear Account
                      </button>
                    )}
                  </>
                ) : (
                  <button onClick={handleEmergencyUnblock} style={{
                    width: '100%', padding: '0.75rem', background: 'rgba(48,209,88,0.1)',
                    border: '1px solid rgba(48,209,88,0.3)', borderRadius: '10px',
                    color: '#30d158', cursor: 'pointer', fontWeight: 600, fontSize: '0.875rem'
                  }}>
                    Direct Unblock Account
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* AI Explanation */}
      <div style={{ background: 'rgba(124,58,237,0.05)', border: '1px solid rgba(124,58,237,0.2)', borderRadius: '16px', padding: '1.5rem', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: aiExplanation ? '1rem' : 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <Brain size={20} color="#a78bfa" />
            <div>
              <div style={{ fontWeight: 600, color: 'white', fontSize: '0.95rem' }}>AI Risk Analysis</div>
              <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)' }}>Powered by Azure OpenAI</div>
            </div>
          </div>
          <button onClick={handleAiExplanation} disabled={aiLoading} style={{
            display: 'flex', alignItems: 'center', gap: '0.5rem',
            background: aiLoading ? 'rgba(124,58,237,0.1)' : 'linear-gradient(135deg, #7c3aed, #a78bfa)',
            border: 'none', borderRadius: '8px', color: 'white',
            padding: '0.5rem 1rem', fontSize: '0.8rem', fontWeight: 600,
            cursor: aiLoading ? 'not-allowed' : 'pointer'
          }}>
            {aiLoading ? <Loader size={14} style={{ animation: 'spin 1s linear infinite' }} /> : <Brain size={14} />}
            {aiLoading ? 'Analyzing...' : 'Generate AI Explanation'}
          </button>
        </div>
        {aiExplanation && (
          <div style={{ background: 'rgba(124,58,237,0.08)', borderRadius: '10px', padding: '1rem', fontSize: '0.875rem', color: 'rgba(255,255,255,0.8)', lineHeight: 1.6 }}>
            {aiExplanation}
          </div>
        )}
      </div>

      {/* Alerts */}
      {alerts.length > 0 && (
        <div style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', padding: '1.5rem', marginBottom: '1.5rem' }}>
          <h2 style={{ fontSize: '1rem', fontWeight: 600, color: 'white', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <AlertTriangle size={18} color="#ff9500" /> Alerts ({alerts.length})
          </h2>
          {alerts.map(a => (
            <div key={a.alertId} style={{ background: 'rgba(255,255,255,0.03)', borderRadius: '10px', padding: '0.75rem', marginBottom: '0.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: '0.8rem', color: 'white' }}>{a.message}</div>
                <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.4)' }}>{a.status} · {a.detectedPatterns}</div>
              </div>
              <RiskBadge level={a.riskLevel} score={a.riskScore} />
            </div>
          ))}
        </div>
      )}

      {/* Transactions */}
      <div style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', padding: '1.5rem' }}>
        <h2 style={{ fontSize: '1rem', fontWeight: 600, color: 'white', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <TrendingUp size={18} color="#00d4ff" /> Transaction History ({transactions.length})
        </h2>
        {transactions.length === 0 ? (
          <div style={{ textAlign: 'center', color: 'rgba(255,255,255,0.3)', padding: '2rem' }}>No transactions found</div>
        ) : (
          <>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                  {['TX ID', 'From', 'To', 'Amount', 'Type', 'Status', 'Time'].map(h => (
                    <th key={h} style={{ padding: '0.75rem', textAlign: 'left', fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)', fontWeight: 500 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {transactions.slice(0, txPage).map(tx => (
                  <tr key={tx.transactionId} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                    <td style={{ padding: '0.75rem', fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)' }}>{tx.transactionId?.substring(0, 8)}...</td>
                    <td style={{ padding: '0.75rem', fontSize: '0.8rem', color: 'white' }}>{tx.fromAccountId}</td>
                    <td style={{ padding: '0.75rem', fontSize: '0.8rem', color: 'white' }}>{tx.toAccountId}</td>
                    <td style={{ padding: '0.75rem', fontSize: '0.8rem', color: '#30d158', fontWeight: 600 }}>₹{tx.amount?.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</td>
                    <td style={{ padding: '0.75rem', fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)' }}>{tx.transactionType}</td>
                    <td style={{ padding: '0.75rem' }}>
                      <span style={{ fontSize: '0.7rem', padding: '0.2rem 0.6rem', borderRadius: '20px', background: tx.flagged ? 'rgba(255,59,48,0.1)' : 'rgba(48,209,88,0.1)', color: tx.flagged ? '#ff3b30' : '#30d158', border: `1px solid ${tx.flagged ? 'rgba(255,59,48,0.3)' : 'rgba(48,209,88,0.3)'}` }}>
                        {tx.flagged ? 'Flagged' : 'Clean'}
                      </span>
                    </td>
                    <td style={{ padding: '0.75rem', fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)' }}>{tx.timestamp ? new Date(tx.timestamp).toLocaleString() : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {txPage < transactions.length && (
              <button onClick={() => setTxPage(prev => prev + PAGE_SIZE)} style={{
                width: '100%', padding: '0.625rem', marginTop: '0.75rem',
                background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: '8px', color: 'rgba(255,255,255,0.5)', cursor: 'pointer', fontSize: '0.8rem'
              }}>
                Load more ({transactions.length - txPage} remaining)
              </button>
            )}
          </>
        )}
      </div>

      {/* Themed Modal for confirmations and override input prompts */}
      <ThemedModal
        {...modalConfig}
        show={modalConfig !== null}
        inputValue={reasonText}
        onInputChange={setReasonText}
        onCancel={() => setModalConfig(null)}
      />
    </div>
  );
}