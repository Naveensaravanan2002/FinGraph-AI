export default function StatCard({ title, value, subtitle, icon: Icon, color = '#00d4ff', onClick }) {
  return (
    <div onClick={onClick} style={{
      background: 'rgba(255,255,255,0.04)',
      backdropFilter: 'blur(20px)',
      border: '1px solid rgba(255,255,255,0.08)',
      borderRadius: '16px', padding: '1.5rem',
      cursor: onClick ? 'pointer' : 'default',
      transition: 'all 0.2s ease',
      position: 'relative', overflow: 'hidden'
    }}
    onMouseEnter={e => { if (onClick) e.currentTarget.style.borderColor = color + '40'; }}
    onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'; }}
    >
      <div style={{ position: 'absolute', top: 0, right: 0, width: '80px', height: '80px',
        background: `radial-gradient(circle, ${color}15, transparent)`, borderRadius: '50%',
        transform: 'translate(20px, -20px)' }} />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            {title}
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 700, color: 'white', lineHeight: 1 }}>
            {value ?? '—'}
          </div>
          {subtitle && (
            <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)', marginTop: '0.4rem' }}>
              {subtitle}
            </div>
          )}
        </div>
        {Icon && (
          <div style={{
            width: '44px', height: '44px', borderRadius: '12px',
            background: `${color}15`, border: `1px solid ${color}30`,
            display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}>
            <Icon size={22} color={color} />
          </div>
        )}
      </div>
    </div>
  );
}