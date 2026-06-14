import { useState } from 'react';
import { downloadReport } from '../services/api';
import PageHeader from '../components/PageHeader';
import { FileText, Download, Calendar } from 'lucide-react';

export default function Reports() {
  const [accountId, setAccountId] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleDownload = async () => {
    if (!accountId.trim()) { setError('Please enter an account ID'); return; }
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      const start = startDate ? new Date(startDate).toISOString() : null;
      const end = endDate ? new Date(endDate).toISOString() : null;
      const res = await downloadReport(accountId.trim(), start, end);
      const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = `fingraph-report-${accountId}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
      setSuccess(`Report for ${accountId} downloaded successfully!`);
    } catch {
      setError('Failed to generate report. Please check the account ID.');
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    width: '100%', padding: '0.75rem 1rem',
    background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '10px', color: 'white', fontSize: '0.9rem', outline: 'none',
    transition: 'border-color 0.2s'
  };

  return (
    <div className="animate-fade">
      <PageHeader title="Reports" subtitle="Generate and download account PDF reports" />

      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <div style={{ width: '100%', maxWidth: '560px' }}>
          <div style={{
            background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: '20px', padding: '2.5rem'
          }}>
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
              <div style={{
                width: '52px', height: '52px', borderRadius: '14px',
                background: 'rgba(0,212,255,0.1)', border: '1px solid rgba(0,212,255,0.2)',
                display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}>
                <FileText size={24} color="#00d4ff" />
              </div>
              <div>
                <div style={{ fontWeight: 700, color: 'white', fontSize: '1.1rem' }}>Account Report</div>
                <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.4)' }}>
                  Includes transactions, alerts, risk analysis
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: 'rgba(255,255,255,0.6)', marginBottom: '0.5rem', fontWeight: 500 }}>
                  Account ID *
                </label>
                <input style={inputStyle} placeholder="e.g. ACC001, ACC026"
                  value={accountId} onChange={e => setAccountId(e.target.value)}
                  onFocus={e => e.target.style.borderColor = 'rgba(0,212,255,0.5)'}
                  onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
                />
              </div>

              <div>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8rem', color: 'rgba(255,255,255,0.6)', marginBottom: '0.75rem', fontWeight: 500 }}>
                  <Calendar size={14} /> Date Range (optional)
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)', marginBottom: '0.4rem' }}>From</label>
                    <input style={inputStyle} type="datetime-local" value={startDate}
                      onChange={e => setStartDate(e.target.value)}
                      onFocus={e => e.target.style.borderColor = 'rgba(0,212,255,0.5)'}
                      onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)', marginBottom: '0.4rem' }}>To</label>
                    <input style={inputStyle} type="datetime-local" value={endDate}
                      onChange={e => setEndDate(e.target.value)}
                      onFocus={e => e.target.style.borderColor = 'rgba(0,212,255,0.5)'}
                      onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
                    />
                  </div>
                </div>
              </div>

              {error && (
                <div style={{ background: 'rgba(255,59,48,0.1)', border: '1px solid rgba(255,59,48,0.3)', color: '#ff3b30', padding: '0.75rem', borderRadius: '8px', fontSize: '0.8rem' }}>
                  {error}
                </div>
              )}
              {success && (
                <div style={{ background: 'rgba(48,209,88,0.1)', border: '1px solid rgba(48,209,88,0.3)', color: '#30d158', padding: '0.75rem', borderRadius: '8px', fontSize: '0.8rem' }}>
                  {success}
                </div>
              )}

              <button onClick={handleDownload} disabled={loading} style={{
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
                background: loading ? 'rgba(255,255,255,0.1)' : 'linear-gradient(135deg, #00d4ff, #7c3aed)',
                border: 'none', borderRadius: '12px', color: 'white',
                padding: '1rem', fontSize: '0.95rem', fontWeight: 600,
                cursor: loading ? 'not-allowed' : 'pointer'
              }}>
                <Download size={18} />
                {loading ? 'Generating PDF...' : 'Download PDF Report'}
              </button>
            </div>
          </div>

          {/* Info box */}
          <div style={{ marginTop: '1rem', background: 'rgba(0,212,255,0.04)', border: '1px solid rgba(0,212,255,0.1)', borderRadius: '12px', padding: '1rem', fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)' }}>
            <div style={{ fontWeight: 600, color: 'rgba(0,212,255,0.8)', marginBottom: '0.4rem' }}>Report includes:</div>
            <div>Account details · Risk score · Detected patterns · Alert history · Transaction history with flagged entries</div>
          </div>
        </div>
      </div>
    </div>
  );
}