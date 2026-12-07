import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Trash2, UploadCloud } from 'lucide-react';
import { api } from '../services/api';
import { Button, Card, Badge, LoadingState, EmptyState } from '../components/ui';

export function ReportsPage() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadReports = () => {
    setLoading(true);
    api
      .get('/reports')
      .then((res) => setReports(res.data?.reports || []))
      .catch(() => setReports([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadReports();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Permanently delete this report and its analysis?')) return;
    await api.delete(`/reports/${id}`);
    loadReports();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1 style={{ fontSize: '1.65rem' }}>My Medical Reports</h1>
        <Link to="/reports/upload">
          <Button>
            <UploadCloud size={18} />
            Upload Report
          </Button>
        </Link>
      </div>

      <Card>
        {loading ? (
          <LoadingState message="Loading your reports..." />
        ) : reports.length === 0 ? (
          <EmptyState
            title="No reports found"
            description="Upload a lab report to get started."
            actionLabel="Upload Report"
            onAction={() => (window.location.href = '/reports/upload')}
          />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {reports.map((report) => (
              <div
                key={report._id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '0.85rem 1rem',
                  border: '1px solid var(--color-border)',
                  borderRadius: 'var(--radius-md)',
                }}
              >
                <Link to={`/reports/${report._id}`} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flex: 1 }}>
                  <FileText size={20} color="var(--color-primary)" />
                  <div>
                    <div style={{ fontWeight: 600 }}>{report.originalFilename}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)' }}>
                      Uploaded {new Date(report.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                </Link>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <Badge variant={report.processingStatus === 'completed' ? 'success' : 'warning'}>
                    {report.processingStatus}
                  </Badge>
                  <Button variant="ghost" size="sm" onClick={() => handleDelete(report._id)} aria-label="Delete report">
                    <Trash2 size={16} color="var(--color-danger)" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
