import { useEffect, useState } from 'react';
import { api } from '../services/api';
import { Button, Card, Badge, Input, LoadingState, ErrorState } from '../components/ui';

export function AdminPage() {
  const [tab, setTab] = useState('overview');
  const [overview, setOverview] = useState(null);
  const [health, setHealth] = useState(null);
  const [users, setUsers] = useState([]);
  const [feedback, setFeedback] = useState([]);
  const [logs, setLogs] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadAll = async () => {
    setLoading(true);
    setError('');
    try {
      const [ov, hl, us, fb, lg] = await Promise.all([
        api.get('/admin/overview'),
        api.get('/admin/health'),
        api.get(`/admin/users?search=${encodeURIComponent(search)}`),
        api.get('/admin/feedback'),
        api.get('/admin/audit-logs'),
      ]);
      setOverview(ov.data);
      setHealth(hl.data);
      setUsers(us.data.users || []);
      setFeedback(fb.data.feedback || []);
      setLogs(lg.data.logs || []);
    } catch (err) {
      setError(err.message || 'Failed to load admin console');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const toggleUserStatus = async (id, currentActive) => {
    await api.patch(`/admin/users/${id}/status`, { isActive: !currentActive });
    loadAll();
  };

  const markFeedbackReviewed = async (id) => {
    await api.patch(`/admin/feedback/${id}`, { status: 'reviewed' });
    loadAll();
  };

  if (loading) return <LoadingState message="Loading admin console..." />;
  if (error) return <ErrorState message={error} onRetry={loadAll} />;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <h1 style={{ fontSize: '1.65rem' }}>Admin Console</h1>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          {['overview', 'users', 'feedback', 'audit'].map((t) => (
            <Button key={t} variant={tab === t ? 'primary' : 'secondary'} size="sm" onClick={() => setTab(t)}>
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </Button>
          ))}
        </div>
      </div>

      {tab === 'overview' && (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem' }}>
            <Card><div style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>Total Users</div><div style={{ fontSize: '1.6rem', fontWeight: 700 }}>{overview?.totalUsers ?? 0}</div></Card>
            <Card><div style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>Total Reports</div><div style={{ fontSize: '1.6rem', fontWeight: 700 }}>{overview?.totalReports ?? 0}</div></Card>
            <Card><div style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>Completed</div><div style={{ fontSize: '1.6rem', fontWeight: 700 }}>{overview?.completedReports ?? 0}</div></Card>
            <Card><div style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>Feedback</div><div style={{ fontSize: '1.6rem', fontWeight: 700 }}>{overview?.totalFeedback ?? 0}</div></Card>
          </div>
          <Card title="System Health">
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              <Badge variant={health?.backend === 'ok' ? 'success' : 'danger'}>Backend: {health?.backend}</Badge>
              <Badge variant={health?.database === 'connected' ? 'success' : 'danger'}>MongoDB: {health?.database}</Badge>
              <Badge variant={health?.aiService === 'ok' ? 'success' : 'warning'}>AI Service: {health?.aiService}</Badge>
              <Badge variant="neutral">Storage: {health?.storageProvider}</Badge>
            </div>
          </Card>
        </>
      )}

      {tab === 'users' && (
        <Card title="User Management">
          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
            <Input placeholder="Search users..." value={search} onChange={(e) => setSearch(e.target.value)} />
            <Button variant="secondary" onClick={loadAll}>Search</Button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            {users.map((u) => (
              <div key={u._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)' }}>
                <div>
                  <div style={{ fontWeight: 600 }}>{u.name} ({u.email})</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)' }}>Role: {u.role}</div>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  <Badge variant={u.isActive !== false ? 'success' : 'danger'}>{u.isActive !== false ? 'Active' : 'Disabled'}</Badge>
                  <Button size="sm" variant="secondary" onClick={() => toggleUserStatus(u._id, u.isActive !== false)}>
                    {u.isActive !== false ? 'Disable' : 'Reactivate'}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {tab === 'feedback' && (
        <Card title="Beta Feedback">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {feedback.map((f) => (
              <div key={f._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)' }}>
                <div>
                  <div style={{ fontWeight: 600 }}>{f.rating}/5 — {f.category}</div>
                  <div style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>{f.comment}</div>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  <Badge variant={f.status === 'reviewed' ? 'success' : 'warning'}>{f.status}</Badge>
                  {f.status !== 'reviewed' && (
                    <Button size="sm" variant="secondary" onClick={() => markFeedbackReviewed(f._id)}>Mark Reviewed</Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {tab === 'audit' && (
        <Card title="Admin Audit Logs">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.85rem' }}>
            {logs.map((l) => (
              <div key={l._id} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem', borderBottom: '1px solid var(--color-border)' }}>
                <span><strong>{l.action}</strong> (Target: {l.targetId || '—'})</span>
                <span style={{ color: 'var(--color-text-secondary)' }}>{new Date(l.createdAt).toLocaleString()}</span>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
