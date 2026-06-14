import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { getAccount, getAccountRisk, getAccountTransactions, getAccountAlerts, downloadReport } from '../services/api';
import RiskBadge from '../components/RiskBadge';
import PageHeader from '../components/PageHeader';
import { Download, User, TrendingUp, AlertTriangle } from 'lucide-react';

export default function AccountDetail() {
  const { accountId } = useParams();
  const [account, setAccount] = useState(null);
  const [risk, setRisk] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      getAccount(accountId),
      getAccountRisk(accountId),
      getAccountTransactions(accountId),
      getAccountAlerts(accountId)
    ]).then(([acc, rsk, txs, als]) => {
      setAccount(acc.data);
      setRisk(rsk.data);
      setTransactions(txs.data);
      setAlerts(als.data);
    }).finally(() => setLoading(false));
  }, [accountId]);

  const handleDownload = async () => {
    try {
      const res = await downloadReport(accountId);
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = `report-${accountId}.pdf`;
      a.click();
    } catch { alert('Failed to download report'); }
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
        {/* Account info */}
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
              { label: 'Balance', value: account.balance ? `₹${account.balance?.toLocaleString('en-IN')}` : '—' },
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

        {/* Risk Score */}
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
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                {['TX ID', 'From', 'To', 'Amount', 'Type', 'Status', 'Time'].map(h => (
                  <th key={h} style={{ padding: '0.75rem', textAlign: 'left', fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)', fontWeight: 500 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {transactions.map(tx => (
                <tr key={tx.transactionId} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                  <td style={{ padding: '0.75rem', fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)' }}>{tx.transactionId?.substring(0, 8)}...</td>
                  <td style={{ padding: '0.75rem', fontSize: '0.8rem', color: 'white' }}>{tx.fromAccountId}</td>
                  <td style={{ padding: '0.75rem', fontSize: '0.8rem', color: 'white' }}>{tx.toAccountId}</td>
                  <td style={{ padding: '0.75rem', fontSize: '0.8rem', color: '#30d158', fontWeight: 600 }}>₹{tx.amount?.toLocaleString('en-IN')}</td>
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
        )}
      </div>
    </div>
  );
}