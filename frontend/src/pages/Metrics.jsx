import { useEffect, useState } from 'react';
import { getMetrics } from '../services/api';
import StatCard from '../components/StatCard';
import PageHeader from '../components/PageHeader';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Activity, CheckCircle, XCircle, AlertTriangle, Clock, Zap } from 'lucide-react';

export default function Metrics() {
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMetrics().then(res => setMetrics(res.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ textAlign: 'center', color: 'rgba(255,255,255,0.4)', padding: '3rem' }}>Loading metrics...</div>;
  if (!metrics) return null;

  const patternData = [
    { name: 'Cycle', value: metrics.cycleDetections || 0, color: '#ff3b30' },
    { name: 'Structuring', value: metrics.structuringDetections || 0, color: '#ff9500' },
    { name: 'Rapid', value: metrics.rapidMovementDetections || 0, color: '#00d4ff' },
    { name: 'Mule', value: metrics.muleDetections || 0, color: '#7c3aed' },
  ];

  const accuracyData = [
    { name: 'Confirmed Fraud', value: metrics.confirmedFraud || 0, color: '#ff3b30' },
    { name: 'False Positives', value: metrics.falsePositives || 0, color: '#ff9500' },
    { name: 'Escalated', value: metrics.escalated || 0, color: '#00d4ff' },
  ];

  return (
    <div className="animate-fade">
      <PageHeader title="Performance Metrics" subtitle="System accuracy and detection analytics" />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', marginBottom: '2rem' }}>
        <StatCard title="Total Transactions" value={metrics.totalTransactions} icon={Activity} color="#00d4ff" />
        <StatCard title="Total Alerts" value={metrics.totalAlerts} icon={AlertTriangle} color="#ff9500" />
        <StatCard title="Accuracy" value={`${metrics.accuracyPercentage?.toFixed(1)}%`} icon={CheckCircle} color="#30d158" />
        <StatCard title="Confirmed Fraud" value={metrics.confirmedFraud} icon={XCircle} color="#ff3b30" />
        <StatCard title="False Positives" value={metrics.falsePositives} icon={AlertTriangle} color="#ff9500" />
        <StatCard title="Avg Detection" value={`${metrics.avgDetectionTimeMs?.toFixed(0)}ms`} icon={Clock} color="#7c3aed" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
        {/* Pattern breakdown bar chart */}
        <div style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', padding: '1.5rem' }}>
          <h2 style={{ fontSize: '1rem', fontWeight: 600, color: 'white', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Zap size={18} color="#00d4ff" /> Detection by Pattern
          </h2>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={patternData}>
              <XAxis dataKey="name" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: 'rgba(8,8,16,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: 'white' }} />
              <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                {patternData.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Accuracy pie chart */}
        <div style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', padding: '1.5rem' }}>
          <h2 style={{ fontSize: '1rem', fontWeight: 600, color: 'white', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <CheckCircle size={18} color="#30d158" /> Alert Resolution
          </h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
            <ResponsiveContainer width={160} height={160}>
              <PieChart>
                <Pie data={accuracyData} cx="50%" cy="50%" innerRadius={45} outerRadius={70} dataKey="value" paddingAngle={3}>
                  {accuracyData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {accuracyData.map(({ name, value, color }) => (
                <div key={name} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: color, flexShrink: 0 }} />
                  <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.7)' }}>{name}</div>
                  <div style={{ fontSize: '0.8rem', color: 'white', fontWeight: 600, marginLeft: 'auto' }}>{value}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}