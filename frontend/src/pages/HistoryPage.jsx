import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { api } from '../services/api';
import { Card, Badge, LoadingState, EmptyState } from '../components/ui';

export function HistoryPage() {
  const [reports, setReports] = useState([]);
  const [parameters, setParameters] = useState([]);
  const [selectedParam, setSelectedParam] = useState('');
  const [trend, setTrend] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/history')
      .then((res) => {
        setReports(res.data?.reports || []);
        const avail = res.data?.availableParameters || [];
        setParameters(avail);
        if (avail.length > 0) setSelectedParam(avail[0]);
      })
      .catch(() => setReports([]))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!selectedParam) return;
    api
      .get(`/history/${encodeURIComponent(selectedParam)}`)
      .then((res) => setTrend(res.data))
      .catch(() => setTrend(null));
  }, [selectedParam]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.65rem' }}>Health Trends & History</h1>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.925rem' }}>
            Compare unit-consistent biomarkers across your historical lab reports.
          </p>
        </div>
        <Badge variant="neutral">Longitudinal View</Badge>
      </div>

      {parameters.length > 0 && (
        <Card
          title="Parameter Trend"
          subtitle={trend?.unit ? `Unit: ${trend.unit}` : 'Select a parameter'}
          action={
            <select
              value={selectedParam}
              onChange={(e) => setSelectedParam(e.target.value)}
              style={{ padding: '0.45rem 0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-surface)', fontSize: '0.85rem' }}
            >
              {parameters.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          }
        >
          {trend?.points?.length >= 2 ? (
            <div style={{ width: '100%', height: 240 }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trend.points.map((pt) => ({ ...pt, label: new Date(pt.date).toLocaleDateString() }))}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                  <XAxis dataKey="label" stroke="var(--color-text-secondary)" fontSize={12} />
                  <YAxis stroke="var(--color-text-secondary)" fontSize={12} />
                  <Tooltip />
                  <Line type="monotone" dataKey="value" stroke="var(--color-primary)" strokeWidth={2.5} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem' }}>
              At least two unit-consistent reports with {selectedParam} are needed to plot a trend.
            </p>
          )}
        </Card>
      )}

      <Card title="Report History">
        {loading ? (
          <LoadingState message="Loading report history..." />
        ) : reports.length === 0 ? (
          <EmptyState
            title="No longitudinal comparisons yet"
            description="Upload at least two reports containing matching parameters to visualize trends over time."
          />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {reports.map((r) => (
              <Link
                key={r._id}
                to={`/reports/${r._id}`}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '0.75rem 1rem',
                  border: '1px solid var(--color-border)',
                  borderRadius: 'var(--radius-md)',
                }}
              >
                <span style={{ fontWeight: 500 }}>{r.originalFilename}</span>
                <span style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>
                  {new Date(r.createdAt).toLocaleDateString()}
                </span>
              </Link>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
