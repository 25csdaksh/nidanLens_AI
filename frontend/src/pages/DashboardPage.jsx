import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { UploadCloud, FileText, Activity, AlertTriangle, ArrowRight } from 'lucide-react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { useAuth } from '../features/auth/AuthContext';
import { api } from '../services/api';
import { Button, Card, Badge, EmptyState } from '../components/ui';

const DEMO_TREND_DATA = [
  { date: 'Jan', hemoglobin: 13.8 },
  { date: 'Mar', hemoglobin: 14.1 },
  { date: 'Jun', hemoglobin: 13.9 },
  { date: 'Sep', hemoglobin: 14.3 },
];

export function DashboardPage() {
  const { user } = useAuth();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showOnboarding, setShowOnboarding] = useState(
    () => localStorage.getItem('nidan_onboarding_done') !== 'true'
  );

  const dismissOnboarding = () => {
    localStorage.setItem('nidan_onboarding_done', 'true');
    setShowOnboarding(false);
  };

  useEffect(() => {
    api
      .get('/reports')
      .then((res) => setReports(res.data?.reports || []))
      .catch(() => setReports([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Welcome Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.65rem' }}>Welcome back, {user?.name?.split(' ')[0] || 'there'}</h1>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.925rem' }}>
            Here is an overview of your uploaded medical reports and educational insights.
          </p>
        </div>
        <Link to="/reports/upload">
          <Button>
            <UploadCloud size={18} />
            Upload New Report
          </Button>
        </Link>
      </div>

      {showOnboarding && (
        <Card
          title="Welcome to nidanLens_AI"
          subtitle="Quick 3-step guide to getting started"
          action={
            <Button variant="ghost" size="sm" onClick={dismissOnboarding}>
              Skip guide
            </Button>
          }
        >
          <p style={{ fontSize: '0.9rem', color: 'var(--color-text-secondary)', marginBottom: '0.75rem' }}>
            1. <strong>Upload</strong> a PDF, JPG, or PNG lab report. 2. <strong>Review</strong> extracted values and units. 3. <strong>Explore</strong> educational explanations and ask questions. nidanLens_AI is educational only and does not diagnose or prescribe.
          </p>
          <Button size="sm" onClick={dismissOnboarding}>
            Got it
          </Button>
        </Card>
      )}

      {/* Summary Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
        <Card>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>Total Reports</span>
            <FileText size={18} color="var(--color-primary)" />
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 700, marginTop: '0.5rem' }}>{reports.length}</div>
        </Card>
        <Card>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>Analyzed</span>
            <Activity size={18} color="var(--color-accent)" />
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 700, marginTop: '0.5rem' }}>
            {reports.filter((r) => r.processingStatus === 'completed').length}
          </div>
        </Card>
        <Card>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>Needs Review</span>
            <AlertTriangle size={18} color="var(--color-warning)" />
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 700, marginTop: '0.5rem' }}>
            {reports.filter((r) => r.processingStatus === 'needs_review').length}
          </div>
        </Card>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '1.5rem' }}>
        {/* Recent Reports */}
        <Card
          title="Recent Reports"
          action={
            <Link to="/reports" style={{ fontSize: '0.85rem', color: 'var(--color-primary)', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
              View all <ArrowRight size={14} />
            </Link>
          }
        >
          {loading ? (
            <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem' }}>Loading reports...</p>
          ) : reports.length === 0 ? (
            <EmptyState
              title="No reports uploaded yet"
              description="Upload your first lab report (PDF, JPG, or PNG) to extract parameters and view educational explanations."
              actionLabel="Upload Report"
              onAction={() => (window.location.href = '/reports/upload')}
            />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {reports.slice(0, 4).map((r) => (
                <Link
                  key={r._id}
                  to={`/reports/${r._id}`}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '0.75rem',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--color-border)',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 500, fontSize: '0.925rem' }}>{r.originalFilename}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)' }}>
                      {new Date(r.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                  <Badge variant={r.processingStatus === 'completed' ? 'success' : 'warning'}>
                    {r.processingStatus}
                  </Badge>
                </Link>
              ))}
            </div>
          )}
        </Card>

        {/* Sample Trend Chart */}
        <Card
          title="Parameter Trend Preview"
          subtitle="Hemoglobin (g/dL)"
          action={<Badge variant="info">DEMO DATA</Badge>}
        >
          <div style={{ width: '100%', height: 220 }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={DEMO_TREND_DATA}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis dataKey="date" stroke="var(--color-text-secondary)" fontSize={12} />
                <YAxis domain={[12, 16]} stroke="var(--color-text-secondary)" fontSize={12} />
                <Tooltip />
                <Line type="monotone" dataKey="hemoglobin" stroke="var(--color-primary)" strokeWidth={2.5} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </div>
  );
}
