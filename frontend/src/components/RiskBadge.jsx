export default function RiskBadge({ level, score }) {
  const config = {
    HIGH: { color: '#ff3b30', bg: 'rgba(255,59,48,0.1)', border: 'rgba(255,59,48,0.3)' },
    MEDIUM: { color: '#ff9500', bg: 'rgba(255,149,0,0.1)', border: 'rgba(255,149,0,0.3)' },
    LOW: { color: '#30d158', bg: 'rgba(48,209,88,0.1)', border: 'rgba(48,209,88,0.3)' },
  };
  const c = config[level] || config.LOW;

  return (
    <span style={{
      background: c.bg, border: `1px solid ${c.border}`,
      color: c.color, padding: '0.25rem 0.75rem',
      borderRadius: '20px', fontSize: '0.75rem', fontWeight: 600,
      display: 'inline-flex', alignItems: 'center', gap: '0.4rem'
    }}>
      <span style={{
        width: '6px', height: '6px', borderRadius: '50%',
        background: c.color, display: 'inline-block',
        animation: level === 'HIGH' ? 'pulse 2s infinite' : 'none'
      }} />
      {level} {score !== undefined && `· ${score}`}
    </span>
  );
}