import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAllAccounts } from '../services/api';
import PageHeader from '../components/PageHeader';
import RiskBadge from '../components/RiskBadge';
import { AlertTriangle, Activity, CheckCircle, ArrowLeft } from 'lucide-react';
import axios from 'axios';

const BASE_URL = 'http://localhost:8080/api';

export default function GraphView() {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('summary'); // 'summary' | 'list' | 'graph'
  const [selectedRisk, setSelectedRisk] = useState(null);
  const [selectedAccount, setSelectedAccount] = useState(null);
  const [graphData, setGraphData] = useState(null);
  const [hoveredEdge, setHoveredEdge] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    getAllAccounts().then(res => setAccounts(res.data)).finally(() => setLoading(false));
  }, []);

  const high = accounts.filter(a => a.riskLevel === 'HIGH');
  const medium = accounts.filter(a => a.riskLevel === 'MEDIUM');
  const low = accounts.filter(a => !a.riskLevel || a.riskLevel === 'LOW');

  const handleBoxClick = (risk) => {
    setSelectedRisk(risk);
    setView('list');
  };

  const handleAccountClick = async (acc) => {
    setSelectedAccount(acc);
    setView('graph');
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`${BASE_URL}/graph/account/${acc.accountId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setGraphData(res.data);
    } catch {
      setGraphData({ nodes: [], edges: [] });
    }
  };

  const getRiskColor = (level) => {
    if (level === 'HIGH') return '#ff3b30';
    if (level === 'MEDIUM') return '#ff9500';
    return '#30d158';
  };

  const getEdgeColor = (flagged) => flagged ? '#ff3b30' : '#30d158';

  const listAccounts = selectedRisk === 'HIGH' ? high : selectedRisk === 'MEDIUM' ? medium : low;

  if (loading) return (
    <div style={{ textAlign: 'center', color: 'rgba(255,255,255,0.4)', padding: '3rem' }}>Loading...</div>
  );

  return (
    <div className="animate-fade">
      <PageHeader
        title="Graph View"
        subtitle="Visual transaction network analysis"
        action={view !== 'summary' && (
          <button onClick={() => setView(view === 'graph' ? 'list' : 'summary')} style={{
            display: 'flex', alignItems: 'center', gap: '0.5rem',
            background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)',
            color: 'rgba(255,255,255,0.7)', padding: '0.5rem 1rem', borderRadius: '8px',
            cursor: 'pointer', fontSize: '0.8rem'
          }}>
            <ArrowLeft size={14} /> Back
          </button>
        )}
      />

      {/* Summary View — 3 boxes */}
      {view === 'summary' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem' }}>
          {[
            { risk: 'HIGH', count: high.length, icon: AlertTriangle, color: '#ff3b30', label: 'High Risk Accounts', desc: 'Immediate action required' },
            { risk: 'MEDIUM', count: medium.length, icon: Activity, color: '#ff9500', label: 'Medium Risk Accounts', desc: 'Under investigation' },
            { risk: 'LOW', count: low.length, icon: CheckCircle, color: '#30d158', label: 'Clean Accounts', desc: 'No suspicious activity' },
          ].map(({ risk, count, icon: Icon, color, label, desc }) => (
            <div key={risk} onClick={() => handleBoxClick(risk)} style={{
              background: `${color}08`, border: `1px solid ${color}25`,
              borderRadius: '20px', padding: '2.5rem 2rem', cursor: 'pointer',
              transition: 'all 0.3s', textAlign: 'center',
              boxShadow: `0 0 40px ${color}10`
            }}
            onMouseEnter={e => { e.currentTarget.style.background = `${color}15`; e.currentTarget.style.borderColor = `${color}50`; e.currentTarget.style.transform = 'translateY(-4px)'; }}
            onMouseLeave={e => { e.currentTarget.style.background = `${color}08`; e.currentTarget.style.borderColor = `${color}25`; e.currentTarget.style.transform = 'translateY(0)'; }}
            >
              <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: `${color}15`, border: `2px solid ${color}30`, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' }}>
                <Icon size={28} color={color} />
              </div>
              <div style={{ fontSize: '3.5rem', fontWeight: 800, color, lineHeight: 1, marginBottom: '0.5rem' }}>{count}</div>
              <div style={{ fontSize: '1rem', fontWeight: 600, color: 'white', marginBottom: '0.25rem' }}>{label}</div>
              <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.4)' }}>{desc}</div>
              <div style={{ marginTop: '1.5rem', fontSize: '0.8rem', color, opacity: 0.8 }}>Click to view accounts →</div>
            </div>
          ))}
        </div>
      )}

      {/* List View */}
      {view === 'list' && (
        <div>
          <h2 style={{ fontSize: '1rem', fontWeight: 600, color: 'white', marginBottom: '1rem' }}>
            {selectedRisk} Risk Accounts ({listAccounts.length})
            <span style={{ marginLeft: '0.5rem', fontSize: '0.8rem', color: 'rgba(255,255,255,0.4)', fontWeight: 400 }}>
              — Click an account to view its transaction graph
            </span>
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem' }}>
            {listAccounts.map(acc => (
              <div key={acc.accountId} onClick={() => handleAccountClick(acc)} style={{
                background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: '12px', padding: '1rem', cursor: 'pointer', transition: 'all 0.2s'
              }}
              onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.08)'; e.currentTarget.style.borderColor = getRiskColor(acc.riskLevel) + '40'; }}
              onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'; }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                  <div style={{ fontWeight: 600, color: 'white', fontSize: '0.9rem' }}>{acc.accountId}</div>
                  <RiskBadge level={acc.riskLevel || 'LOW'} score={acc.riskScore} />
                </div>
                <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)' }}>{acc.ownerName}</div>
                <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.3)', marginTop: '0.25rem' }}>{acc.accountType}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Graph View */}
      {view === 'graph' && selectedAccount && (
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
            <div style={{ fontWeight: 600, color: 'white' }}>
              Transaction Network: {selectedAccount.accountId}
            </div>
            <RiskBadge level={selectedAccount.riskLevel || 'LOW'} score={selectedAccount.riskScore} />
            <button onClick={() => navigate(`/account/${selectedAccount.accountId}`)} style={{
              marginLeft: 'auto', background: 'rgba(0,212,255,0.1)', border: '1px solid rgba(0,212,255,0.2)',
              color: '#00d4ff', padding: '0.4rem 0.875rem', borderRadius: '8px',
              cursor: 'pointer', fontSize: '0.8rem'
            }}>
              View Full Details →
            </button>
          </div>

          <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', padding: '1rem', marginBottom: '1rem', display: 'flex', gap: '1.5rem' }}>
            <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)' }}>
              <strong style={{ color: 'white' }}>{graphData?.nodes?.length || 0}</strong> connected accounts
            </div>
            <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)' }}>
              <strong style={{ color: 'white' }}>{graphData?.edges?.length || 0}</strong> transactions
            </div>
            <div style={{ display: 'flex', gap: '1rem', marginLeft: 'auto' }}>
              {[['Flagged transaction', '#ff3b30'], ['Clean transaction', '#30d158'], ['Medium risk', '#ff9500']].map(([label, color]) => (
                <div key={label} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.7rem', color: 'rgba(255,255,255,0.5)' }}>
                  <div style={{ width: '20px', height: '2px', background: color }} />
                  {label}
                </div>
              ))}
            </div>
          </div>

          {/* SVG Graph */}
          <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', position: 'relative', overflow: 'hidden', height: '500px' }}>
            {!graphData ? (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'rgba(255,255,255,0.4)' }}>
                Loading graph...
              </div>
            ) : (
              <svg width="100%" height="100%" style={{ position: 'absolute' }}>
                <defs>
                  <marker id="arrowRed" markerWidth="10" markerHeight="7" refX="10" refY="3.5" orient="auto">
                    <polygon points="0 0, 10 3.5, 0 7" fill="#ff3b30" opacity="0.8" />
                  </marker>
                  <marker id="arrowGreen" markerWidth="10" markerHeight="7" refX="10" refY="3.5" orient="auto">
                    <polygon points="0 0, 10 3.5, 0 7" fill="#30d158" opacity="0.8" />
                  </marker>
                </defs>

                {(() => {
                  const nodes = graphData.nodes || [];
                  const edges = graphData.edges || [];
                  const cx = 500, cy = 250, r = 180;

                  // Position nodes in circle
                  const positions = {};
                  nodes.forEach((node, i) => {
                    if (node.isCenter || node.id === selectedAccount.accountId) {
                      positions[node.id] = { x: cx, y: cy };
                    } else {
                      const angle = (i / Math.max(nodes.length - 1, 1)) * 2 * Math.PI;
                      positions[node.id] = {
                        x: cx + Math.cos(angle) * r,
                        y: cy + Math.sin(angle) * r
                      };
                    }
                  });

                  return (
                    <>
                      {/* Edges */}
                      {edges.map((edge, i) => {
                        const from = positions[edge.from];
                        const to = positions[edge.to];
                        if (!from || !to) return null;
                        const color = edge.flagged ? '#ff3b30' : '#30d158';
                        const isHovered = hoveredEdge === i;
                        return (
                          <g key={i}>
                            <line
                              x1={from.x} y1={from.y} x2={to.x} y2={to.y}
                              stroke={color} strokeWidth={isHovered ? 3 : 1.5}
                              strokeOpacity={isHovered ? 1 : 0.5}
                              markerEnd={`url(#${edge.flagged ? 'arrowRed' : 'arrowGreen'})`}
                              style={{ cursor: 'pointer' }}
                              onMouseEnter={() => setHoveredEdge(i)}
                              onMouseLeave={() => setHoveredEdge(null)}
                            />
                            {isHovered && (
                              <g>
                                <rect
                                  x={(from.x + to.x) / 2 - 80} y={(from.y + to.y) / 2 - 30}
                                  width="160" height="50" rx="8"
                                  fill="rgba(8,8,16,0.95)" stroke={color} strokeWidth="1"
                                />
                                <text x={(from.x + to.x) / 2} y={(from.y + to.y) / 2 - 12} textAnchor="middle" fill="white" fontSize="11" fontWeight="600">
                                  ₹{Number(edge.amount).toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                                </text>
                                <text x={(from.x + to.x) / 2} y={(from.y + to.y) / 2 + 6} textAnchor="middle" fill={color} fontSize="10">
                                  {edge.flagged ? 'FLAGGED' : 'CLEAN'}
                                </text>
                              </g>
                            )}
                          </g>
                        );
                      })}

                      {/* Nodes */}
                      {nodes.map((node) => {
                        const pos = positions[node.id];
                        if (!pos) return null;
                        const isCenter = node.id === selectedAccount.accountId;
                        const color = isCenter ? '#00d4ff' : getRiskColor(node.riskLevel);
                        return (
                          <g key={node.id} style={{ cursor: 'pointer' }}
                            onClick={() => !isCenter && navigate(`/account/${node.id}`)}>
                            <circle cx={pos.x} cy={pos.y} r={isCenter ? 30 : 22}
                              fill={`${color}20`} stroke={color}
                              strokeWidth={isCenter ? 3 : 2}
                              style={{ filter: isCenter ? `drop-shadow(0 0 12px ${color})` : 'none' }}
                            />
                            <text x={pos.x} y={pos.y - 4} textAnchor="middle" fill="white" fontSize={isCenter ? "11" : "9"} fontWeight="700">
                              {node.id}
                            </text>
                            {node.riskScore > 0 && (
                              <text x={pos.x} y={pos.y + 10} textAnchor="middle" fill={color} fontSize="9">
                                {node.riskScore}
                              </text>
                            )}
                          </g>
                        );
                      })}
                    </>
                  );
                })()}
              </svg>
            )}
          </div>
        </div>
      )}
    </div>
  );
}