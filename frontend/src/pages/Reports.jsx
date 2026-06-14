import { useState } from 'react';
import { downloadReport } from '../services/api';
import PageHeader from '../components/PageHeader';
import { FileText, Download } from 'lucide-react';

export default function Reports() {
  const [accountId, setAccountId] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleDownload = async () => {
    if (!accountId) { setError('Please enter an account ID'); return; }
    setLoading(true);
    setError('');
    try {
      const start = startDate ? new Date(startDate).toISOString() : null;
      const end = endDate ? new Date(endDate).toISOString() : null;
      const res = await downloadReport(accountId, start, end);
      const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = `fingraph-report-${accountId}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch {
      setError('Failed to generate report. Check account ID.');
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    width: '100%', padding: '0.75rem 1rem',
    background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '10px', color: 'white', fontSize: '0.9rem', outline: 'none'
  };

  return (
    <div className="animate-fade">
      <PageHeader title="Reports" subtitle="Generate and download account PDF reports" />

      <div style={{ maxWidth: '600px' }}>
        <div style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', padding: '2rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '2rem' }}>
            <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: 'rgba(0,212,255,0.1)', border: '1px solid rgba(0,212,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <FileText size={22} color="#00d4ff" />
            </div>
            <div>
              <div style={{ fontWeight: 600, color: 'white' }}>Account Report</div>
              <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.4)' }}>Full transaction and risk analysis</div>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', color: 'rgba(255,255,255,0.6)', marginBottom: '0.5rem' }}>
                Account ID *
              </label>
              <input style={inputStyle} placeholder="e.g. ACC001" value={accountId}
                onChange={e => setAccountId(e.target.value)} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: 'rgba(255,255,255,0.6)', marginBottom: '0.5rem' }}>
                  Start Date (optional)
                </label>
                <input style={inputStyle} type="datetime-local" value={startDate}
                  onChange={e => setStartDate(e.target.value)} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: 'rgba(255,255,255,0.6)', marginBottom: '0.5rem' }}>
                  End Date (optional)
                </label>
                <input style={inputStyle} type="datetime-local" value={endDate}
                  onChange={e => setEndDate(e.target.value)} />
              </div>
            </div>

            {error && (
              <div style={{ background: 'rgba(255,59,48,0.1)', border: '1px solid rgba(255,59,48,0.3)', color: '#ff3b30', padding: '0.75rem', borderRadius: '8px', fontSize: '0.8rem' }}>
                {error}
              </div>
            )}

            <button onClick={handleDownload} disabled={loading} style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
              background: 'linear-gradient(135deg, #00d4ff, #7c3aed)',
              border: 'none', borderRadius: '10px', color: 'white',
              padding: '0.875rem', fontSize: '0.9rem', fontWeight: 600,
              cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.7 : 1
            }}>
              <Download size={18} />
              {loading ? 'Generating...' : 'Generate & Download PDF'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}