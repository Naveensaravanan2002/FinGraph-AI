import { useEffect, useState } from 'react';
import { getAllAccounts } from '../services/api';
import PageHeader from '../components/PageHeader';
import { Network } from 'lucide-react';

export default function GraphView() {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAllAccounts().then(res => setAccounts(res.data)).finally(() => setLoading(false));
  }, []);

  const getRiskColor = (level) => {
    if (level === 'HIGH') return '#ff3b30';
    if (level === 'MEDIUM') return '#ff9500';
    return '#30d158';
  };

  return (
    <div className="animate-fade">
      <PageHeader title="Graph View" subtitle="Visual transaction network" />

      {loading ? (
        <div style={{ textAlign: 'center', color: 'rgba(255,255,255,0.4)', padding: '3rem' }}>Loading graph...</div>
      ) : (
        <div style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', padding: '2rem', minHeight: '500px', position: 'relative' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
            {accounts.map((acc, i) => {
              const color = getRiskColor(acc.riskLevel);
              const angle = (i / accounts.length) * 2 * Math.PI;
              const radius = 180;
              const x = Math.cos(angle) * radius;
              const y = Math.sin(angle) * radius;
              return (
                <div key={acc.accountId} style={{
                  position: 'absolute',
                  left: `calc(50% + ${x}px)`,
                  top: `calc(50% + ${y}px)`,
                  transform: 'translate(-50%, -50%)',
                  width: '80px', height: '80px', borderRadius: '50%',
                  background: `${color}15`, border: `2px solid ${color}`,
                  display: 'flex', flexDirection: 'column', alignItems: 'center',
                  justifyContent: 'center', cursor: 'pointer',
                  boxShadow: `0 0 20px ${color}30`,
                  transition: 'all 0.2s'
                }}
                title={`${acc.accountId} - ${acc.ownerName} - Risk: ${acc.riskScore}`}
                onMouseEnter={e => e.currentTarget.style.transform = 'translate(-50%, -50%) scale(1.2)'}
                onMouseLeave={e => e.currentTarget.style.transform = 'translate(-50%, -50%) scale(1)'}
                >
                  <div style={{ fontSize: '0.6rem', color, fontWeight: 700 }}>{acc.accountId}</div>
                  <div style={{ fontSize: '0.7rem', color, fontWeight: 800 }}>{acc.riskScore || 0}</div>
                </div>
              );
            })}
            {accounts.length === 0 && (
              <div style={{ textAlign: 'center', color: 'rgba(255,255,255,0.3)' }}>
                <Network size={48} style={{ marginBottom: '1rem', opacity: 0.3 }} />
                <div>No accounts to display</div>
              </div>
            )}
          </div>

          {/* Legend */}
          <div style={{ position: 'absolute', bottom: '1rem', right: '1rem', display: 'flex', gap: '1rem' }}>
            {[['HIGH', '#ff3b30'], ['MEDIUM', '#ff9500'], ['LOW', '#30d158']].map(([label, color]) => (
              <div key={label} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.75rem', color: 'rgba(255,255,255,0.6)' }}>
                <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: color }} />
                {label}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}