import { useEffect, useState, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAllAccounts, getAccountGraph } from '../services/api';
import PageHeader from '../components/PageHeader';
import RiskBadge from '../components/RiskBadge';
import { AlertTriangle, Activity, CheckCircle, ArrowLeft, ZoomIn, ZoomOut, Maximize } from 'lucide-react';

export default function GraphView() {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('summary');
  const [selectedRisk, setSelectedRisk] = useState(null);
  const [selectedAccount, setSelectedAccount] = useState(null);
  const [graphData, setGraphData] = useState(null);
  const [graphLoading, setGraphLoading] = useState(false);
  const [tooltip, setTooltip] = useState(null);
  const [nodePositions, setNodePositions] = useState({});
  const [dragging, setDragging] = useState(null);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [scale, setScale] = useState(1);
  const [isPanning, setIsPanning] = useState(false);
  const [lastPan, setLastPan] = useState(null);
  const svgRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    getAllAccounts().then(res => setAccounts(res.data)).finally(() => setLoading(false));
  }, []);

  const high = accounts.filter(a => a.riskLevel === 'HIGH');
  const medium = accounts.filter(a => a.riskLevel === 'MEDIUM');
  const low = accounts.filter(a => !a.riskLevel || a.riskLevel === 'LOW');

  const getRiskColor = (level) => {
    if (level === 'HIGH') return '#ff3b30';
    if (level === 'MEDIUM') return '#ff9500';
    return '#30d158';
  };

  // Force-directed layout simulation
  const simulateForces = useCallback((nodes, edges, width = 800, height = 500) => {
    const positions = {};
    const centerX = width / 2;
    const centerY = height / 2;

    // Initial positions in circle
    nodes.forEach((node, i) => {
      if (node.isCenter) {
        positions[node.id] = { x: centerX, y: centerY, vx: 0, vy: 0 };
      } else {
        const angle = (i / Math.max(nodes.length - 1, 1)) * 2 * Math.PI;
        const r = 150 + Math.random() * 80;
        positions[node.id] = {
          x: centerX + Math.cos(angle) * r,
          y: centerY + Math.sin(angle) * r,
          vx: 0, vy: 0
        };
      }
    });

    // Run force simulation iterations
    for (let iter = 0; iter < 100; iter++) {
      // Repulsion between all nodes
      nodes.forEach(a => {
        nodes.forEach(b => {
          if (a.id === b.id) return;
          const pa = positions[a.id];
          const pb = positions[b.id];
          if (!pa || !pb) return;
          const dx = pa.x - pb.x;
          const dy = pa.y - pb.y;
          const dist = Math.sqrt(dx * dx + dy * dy) || 1;
          const force = 3000 / (dist * dist);
          pa.vx += (dx / dist) * force;
          pa.vy += (dy / dist) * force;
        });
      });

      // Attraction along edges
      edges.forEach(edge => {
        const pa = positions[edge.from];
        const pb = positions[edge.to];
        if (!pa || !pb) return;
        const dx = pb.x - pa.x;
        const dy = pb.y - pa.y;
        const dist = Math.sqrt(dx * dx + dy * dy) || 1;
        const targetDist = 120;
        const force = (dist - targetDist) * 0.05;
        pa.vx += (dx / dist) * force;
        pa.vy += (dy / dist) * force;
        pb.vx -= (dx / dist) * force;
        pb.vy -= (dy / dist) * force;
      });

      // Center attraction
      nodes.forEach(node => {
        if (node.isCenter) return;
        const p = positions[node.id];
        if (!p) return;
        p.vx += (centerX - p.x) * 0.01;
        p.vy += (centerY - p.y) * 0.01;
      });

      // Apply velocity with damping
      nodes.forEach(node => {
        if (node.isCenter) return;
        const p = positions[node.id];
        if (!p) return;
        p.vx *= 0.8;
        p.vy *= 0.8;
        p.x += p.vx;
        p.y += p.vy;
        // Keep in bounds
        p.x = Math.max(40, Math.min(width - 40, p.x));
        p.y = Math.max(40, Math.min(height - 40, p.y));
      });
    }

    return positions;
  }, []);

  const handleAccountClick = async (acc) => {
    setSelectedAccount(acc);
    setView('graph');
    setGraphLoading(true);
    setTooltip(null);
    setPan({ x: 0, y: 0 });
    setScale(1);

    try {
      const res = await getAccountGraph(acc.accountId);
      const data = res.data;
      const positions = simulateForces(
        data.nodes.map(n => ({ ...n, isCenter: n.id === acc.accountId })),
        data.edges
      );
      setNodePositions(positions);
      setGraphData(data);
    } catch {
      setGraphData({ nodes: [], edges: [] });
    } finally {
      setGraphLoading(false);
    }
  };

  // Drag node
  const handleNodeMouseDown = (e, nodeId) => {
    e.stopPropagation();
    if (nodeId === selectedAccount?.accountId) return;
    setDragging(nodeId);
  };

  const handleMouseMove = useCallback((e) => {
    if (dragging) {
      const svg = svgRef.current;
      if (!svg) return;
      const rect = svg.getBoundingClientRect();
      const x = (e.clientX - rect.left - pan.x) / scale;
      const y = (e.clientY - rect.top - pan.y) / scale;
      setNodePositions(prev => ({
        ...prev,
        [dragging]: { ...prev[dragging], x, y }
      }));
    } else if (isPanning && lastPan) {
      const dx = e.clientX - lastPan.x;
      const dy = e.clientY - lastPan.y;
      setPan(prev => ({ x: prev.x + dx, y: prev.y + dy }));
      setLastPan({ x: e.clientX, y: e.clientY });
    }
  }, [dragging, isPanning, lastPan, pan, scale]);

  const handleMouseUp = useCallback(() => {
    setDragging(null);
    setIsPanning(false);
    setLastPan(null);
  }, []);

  const handleSvgMouseDown = (e) => {
    if (e.target === svgRef.current || e.target.tagName === 'svg') {
      setIsPanning(true);
      setLastPan({ x: e.clientX, y: e.clientY });
    }
  };

  const handleWheel = (e) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? 0.9 : 1.1;
    setScale(prev => Math.max(0.3, Math.min(3, prev * delta)));
  };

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
          <button onClick={() => {
            if (view === 'graph') setView('list');
            else setView('summary');
          }} style={{
            display: 'flex', alignItems: 'center', gap: '0.5rem',
            background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)',
            color: 'rgba(255,255,255,0.7)', padding: '0.5rem 1rem', borderRadius: '8px',
            cursor: 'pointer', fontSize: '0.8rem'
          }}>
            <ArrowLeft size={14} /> Back
          </button>
        )}
      />

      {/* Summary — 3 boxes */}
      {view === 'summary' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem' }}>
          {[
            { risk: 'HIGH', count: high.length, icon: AlertTriangle, color: '#ff3b30', label: 'High Risk Accounts', desc: 'Immediate action required' },
            { risk: 'MEDIUM', count: medium.length, icon: Activity, color: '#ff9500', label: 'Medium Risk Accounts', desc: 'Under investigation' },
            { risk: 'LOW', count: low.length, icon: CheckCircle, color: '#30d158', label: 'Clean Accounts', desc: 'No suspicious activity' },
          ].map(({ risk, count, icon: Icon, color, label, desc }) => (
            <div key={risk} onClick={() => { setSelectedRisk(risk); setView('list'); }} style={{
              background: `${color}08`, border: `1px solid ${color}25`,
              borderRadius: '20px', padding: '2.5rem 2rem', cursor: 'pointer',
              transition: 'all 0.3s', textAlign: 'center'
            }}
            onMouseEnter={e => { e.currentTarget.style.background = `${color}15`; e.currentTarget.style.transform = 'translateY(-4px)'; }}
            onMouseLeave={e => { e.currentTarget.style.background = `${color}08`; e.currentTarget.style.transform = 'translateY(0)'; }}
            >
              <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: `${color}15`, border: `2px solid ${color}30`, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' }}>
                <Icon size={28} color={color} />
              </div>
              <div style={{ fontSize: '3.5rem', fontWeight: 800, color, lineHeight: 1, marginBottom: '0.5rem' }}>{count}</div>
              <div style={{ fontSize: '1rem', fontWeight: 600, color: 'white', marginBottom: '0.25rem' }}>{label}</div>
              <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.4)' }}>{desc}</div>
              <div style={{ marginTop: '1.5rem', fontSize: '0.8rem', color, opacity: 0.8 }}>Click to explore →</div>
            </div>
          ))}
        </div>
      )}

      {/* Account List */}
      {view === 'list' && (
        <div>
          <h2 style={{ fontSize: '1rem', fontWeight: 600, color: 'white', marginBottom: '1rem' }}>
            {selectedRisk} Risk — {listAccounts.length} accounts
            <span style={{ marginLeft: '0.75rem', fontSize: '0.8rem', color: 'rgba(255,255,255,0.4)', fontWeight: 400 }}>
              Click any account to view its transaction graph
            </span>
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.75rem' }}>
            {listAccounts.map(acc => (
              <div key={acc.accountId} onClick={() => handleAccountClick(acc)} style={{
                background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: '12px', padding: '1rem', cursor: 'pointer', transition: 'all 0.2s'
              }}
              onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.08)'; e.currentTarget.style.borderColor = getRiskColor(acc.riskLevel) + '40'; }}
              onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'; }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                  <div style={{ fontWeight: 700, color: 'white', fontSize: '0.9rem' }}>{acc.accountId}</div>
                  <RiskBadge level={acc.riskLevel || 'LOW'} score={acc.riskScore} />
                </div>
                <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)', marginBottom: '0.25rem' }}>{acc.ownerName}</div>
                <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.3)' }}>{acc.accountType}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Graph View */}
      {view === 'graph' && (
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
            <div style={{ fontWeight: 600, color: 'white' }}>
              {selectedAccount?.accountId} — Transaction Network
            </div>
            <RiskBadge level={selectedAccount?.riskLevel || 'LOW'} score={selectedAccount?.riskScore} />
            <button onClick={() => navigate(`/account/${selectedAccount?.accountId}`)} style={{
              marginLeft: 'auto', background: 'rgba(0,212,255,0.1)', border: '1px solid rgba(0,212,255,0.2)',
              color: '#00d4ff', padding: '0.4rem 0.875rem', borderRadius: '8px',
              cursor: 'pointer', fontSize: '0.8rem'
            }}>
              View Full Account Details →
            </button>
          </div>

          {/* Legend + controls */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginBottom: '0.75rem', padding: '0.75rem 1rem', background: 'rgba(255,255,255,0.03)', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.06)' }}>
            <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.4)' }}>
              <strong style={{ color: 'white' }}>{graphData?.nodes?.length || 0}</strong> accounts · <strong style={{ color: 'white' }}>{graphData?.edges?.length || 0}</strong> transactions
            </div>
            <div style={{ display: 'flex', gap: '1rem' }}>
              {[['Flagged', '#ff3b30'], ['Clean', '#30d158'], ['Center', '#00d4ff']].map(([label, color]) => (
                <div key={label} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.7rem', color: 'rgba(255,255,255,0.5)' }}>
                  <div style={{ width: '24px', height: '2px', background: color }} />
                  {label}
                </div>
              ))}
            </div>
            <div style={{ marginLeft: 'auto', display: 'flex', gap: '0.5rem' }}>
              <button onClick={() => setScale(s => Math.min(3, s * 1.2))} style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', width: '28px', height: '28px', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <ZoomIn size={14} />
              </button>
              <button onClick={() => setScale(s => Math.max(0.3, s * 0.8))} style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', width: '28px', height: '28px', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <ZoomOut size={14} />
              </button>
              <button onClick={() => { setPan({ x: 0, y: 0 }); setScale(1); }} style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', width: '28px', height: '28px', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Maximize size={14} />
              </button>
            </div>
            <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.3)' }}>
              Drag nodes · Scroll to zoom · Drag background to pan · Hover edges for details
            </div>
          </div>

          <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', position: 'relative', overflow: 'hidden', height: '560px' }}>
            {graphLoading ? (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', flexDirection: 'column', gap: '1rem' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '50%', border: '3px solid rgba(0,212,255,0.3)', borderTop: '3px solid #00d4ff', animation: 'spin 1s linear infinite' }} />
                <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.875rem' }}>Building graph...</div>
              </div>
            ) : !graphData || graphData.nodes.length === 0 ? (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'rgba(255,255,255,0.3)' }}>
                No transaction connections found
              </div>
            ) : (
              <svg
                ref={svgRef}
                width="100%" height="100%"
                style={{ cursor: dragging ? 'grabbing' : isPanning ? 'grabbing' : 'grab', userSelect: 'none' }}
                onMouseDown={handleSvgMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
                onWheel={handleWheel}
              >
                <defs>
                  <marker id="arrowFlagged" markerWidth="8" markerHeight="6" refX="8" refY="3" orient="auto">
                    <polygon points="0 0, 8 3, 0 6" fill="#ff3b30" opacity="0.9" />
                  </marker>
                  <marker id="arrowClean" markerWidth="8" markerHeight="6" refX="8" refY="3" orient="auto">
                    <polygon points="0 0, 8 3, 0 6" fill="#30d158" opacity="0.9" />
                  </marker>
                  <filter id="glow">
                    <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
                    <feMerge><feMergeNode in="coloredBlur"/><feMergeNode in="SourceGraphic"/></feMerge>
                  </filter>
                </defs>

                <g transform={`translate(${pan.x}, ${pan.y}) scale(${scale})`}>
                  {/* Draw edges */}
                  {graphData.edges.map((edge, i) => {
                    const from = nodePositions[edge.from];
                    const to = nodePositions[edge.to];
                    if (!from || !to) return null;
                    const color = edge.flagged ? '#ff3b30' : '#30d158';

                    // Offset for parallel edges
                    const dx = to.x - from.x;
                    const dy = to.y - from.y;
                    const len = Math.sqrt(dx * dx + dy * dy) || 1;
                    const nx = -dy / len * 8;
                    const ny = dx / len * 8;

                    const x1 = from.x + nx;
                    const y1 = from.y + ny;
                    const x2 = to.x + nx;
                    const y2 = to.y + ny;

                    return (
                      <g key={i}>
                        {/* Invisible thick line for easier hover */}
                        <line
                          x1={x1} y1={y1} x2={x2} y2={y2}
                          stroke="transparent" strokeWidth="12"
                          style={{ cursor: 'pointer' }}
                          onMouseEnter={(e) => {
                            const svg = svgRef.current;
                            const rect = svg.getBoundingClientRect();
                            setTooltip({
                              x: e.clientX - rect.left,
                              y: e.clientY - rect.top,
                              edge
                            });
                          }}
                          onMouseLeave={() => setTooltip(null)}
                        />
                        {/* Visible line */}
                        <line
                          x1={x1} y1={y1} x2={x2} y2={y2}
                          stroke={color} strokeWidth="1.5"
                          strokeOpacity="0.7"
                          markerEnd={`url(#${edge.flagged ? 'arrowFlagged' : 'arrowClean'})`}
                          style={{ pointerEvents: 'none' }}
                        />
                      </g>
                    );
                  })}

                  {/* Draw nodes */}
                  {graphData.nodes.map((node) => {
                    const pos = nodePositions[node.id];
                    if (!pos) return null;
                    const isCenter = node.id === selectedAccount?.accountId;
                    const color = isCenter ? '#00d4ff' : getRiskColor(node.riskLevel);
                    const r = isCenter ? 28 : 20;

                    return (
                      <g key={node.id}
                        style={{ cursor: isCenter ? 'default' : 'pointer' }}
                        onMouseDown={(e) => handleNodeMouseDown(e, node.id)}
                        onClick={() => !isCenter && navigate(`/account/${node.id}`)}
                      >
                        {/* Glow effect for center and high risk */}
                        {(isCenter || node.riskLevel === 'HIGH') && (
                          <circle cx={pos.x} cy={pos.y} r={r + 8}
                            fill={`${color}15`} stroke="none"
                          />
                        )}
                        {/* Node circle */}
                        <circle
                          cx={pos.x} cy={pos.y} r={r}
                          fill={isCenter ? 'rgba(0,212,255,0.2)' : node.riskLevel === 'HIGH' ? 'rgba(255,59,48,0.2)' : node.riskLevel === 'MEDIUM' ? 'rgba(255,149,0,0.15)' : 'rgba(48,209,88,0.1)'}
                          stroke={color}
                          strokeWidth={isCenter ? 2.5 : 1.5}
                        />
                        {/* Node label */}
                        <text x={pos.x} y={pos.y - 4} textAnchor="middle"
                          fill="white" fontSize={isCenter ? "10" : "8"} fontWeight="700"
                          style={{ pointerEvents: 'none' }}>
                          {node.id}
                        </text>
                        {node.riskScore > 0 && (
                          <text x={pos.x} y={pos.y + 9} textAnchor="middle"
                            fill={color} fontSize="8" fontWeight="600"
                            style={{ pointerEvents: 'none' }}>
                            {node.riskScore}
                          </text>
                        )}
                      </g>
                    );
                  })}
                </g>
              </svg>
            )}

            {/* Tooltip */}
            {tooltip && (
              <div style={{
                position: 'absolute',
                left: Math.min(tooltip.x + 12, 650),
                top: Math.max(tooltip.y - 70, 10),
                background: 'rgba(8,8,16,0.97)',
                border: `1px solid ${tooltip.edge.flagged ? '#ff3b30' : '#30d158'}`,
                borderRadius: '10px', padding: '0.75rem 1rem',
                fontSize: '0.8rem', color: 'white', zIndex: 10,
                pointerEvents: 'none', minWidth: '180px',
                boxShadow: `0 8px 24px rgba(0,0,0,0.5)`
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                  <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: tooltip.edge.flagged ? '#ff3b30' : '#30d158' }} />
                  <span style={{ fontWeight: 700, color: tooltip.edge.flagged ? '#ff3b30' : '#30d158', fontSize: '0.75rem' }}>
                    {tooltip.edge.flagged ? 'FLAGGED TRANSACTION' : 'CLEAN TRANSACTION'}
                  </span>
                </div>
                <div style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.75rem', marginBottom: '0.3rem' }}>
                  {tooltip.edge.from} → {tooltip.edge.to}
                </div>
                <div style={{ fontWeight: 700, color: '#30d158', fontSize: '0.9rem' }}>
                  ₹{Number(tooltip.edge.amount).toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                </div>
                {tooltip.edge.timestamp && (
                  <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.7rem', marginTop: '0.3rem' }}>
                    {new Date(tooltip.edge.timestamp).toLocaleString()}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}