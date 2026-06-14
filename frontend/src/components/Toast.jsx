import { useEffect } from 'react';
import { AlertTriangle, X, AlertCircle } from 'lucide-react';

export default function Toast({ alert, isHighRisk, onClose }) {
  const color = isHighRisk ? '#ff3b30' : '#ff9500';
  const bg = isHighRisk ? 'rgba(255,59,48,0.1)' : 'rgba(255,149,0,0.1)';
  const border = isHighRisk ? 'rgba(255,59,48,0.3)' : 'rgba(255,149,0,0.3)';

  return (
    <div style={{
      background: 'rgba(8,8,16,0.95)',
      backdropFilter: 'blur(20px)',
      border: `1px solid ${border}`,
      borderLeft: `3px solid ${color}`,
      borderRadius: '12px',
      padding: '1rem',
      minWidth: '320px',
      maxWidth: '400px',
      animation: 'slideIn 0.3s ease forwards',
      boxShadow: `0 8px 32px rgba(0,0,0,0.4), 0 0 20px ${bg}`
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
          {isHighRisk
            ? <AlertTriangle size={18} color={color} style={{ marginTop: '2px', flexShrink: 0 }} />
            : <AlertCircle size={18} color={color} style={{ marginTop: '2px', flexShrink: 0 }} />
          }
          <div>
            <div style={{ fontSize: '0.8rem', fontWeight: 700, color, marginBottom: '0.25rem' }}>
              {isHighRisk ? '🚨 HIGH RISK ALERT' : '⚠️ MEDIUM RISK ALERT'}
            </div>
            <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.8)', marginBottom: '0.25rem' }}>
              Account: <strong>{alert.accountId}</strong>
            </div>
            <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.5)' }}>
              Risk Score: <strong style={{ color }}>{alert.riskScore}</strong>
            </div>
          </div>
        </div>
        <button onClick={onClose} style={{
          background: 'none', border: 'none', color: 'rgba(255,255,255,0.4)',
          cursor: 'pointer', padding: '0', lineHeight: 1
        }}>
          <X size={16} />
        </button>
      </div>
    </div>
  );
}