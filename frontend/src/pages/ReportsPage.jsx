import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Trash2, UploadCloud, Search } from 'lucide-react';
import { api } from '../services/api';
import { Button, Card, Badge, Input, LoadingState, EmptyState } from '../components/ui';

export function ReportsPage() {
  const [reports, setReports] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);

  const loadReports = (page = 1) => {
    setLoading(true);
    const params = new URLSearchParams({ page: String(page), limit: '10' });
    if (search.trim()) params.set('search', search.trim());
    if (status) params.set('status', status);

    api
      .get(`/reports?${params.toString()}`)
      .then((res) => {
        setReports(res.data?.reports || []);
        setPagination(res.data?.pagination || { page: 1, pages: 1, total: 0 });
      })
      .catch(() => setReports([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadReports(1);
  }, [status]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    loadReports(1);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Permanently delete this report and its analysis?')) return;
    await api.delete(`/reports/${id}`);
    loadReports(pagination.page);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <h1 style={{ fontSize: '1.65rem' }}>My Medical Reports</h1>
        <Link to="/reports/upload">
          <Button>
            <UploadCloud size={18} />
            Upload Report
          </Button>
        </Link>
      </div>

      <Card>
        <form onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.25rem', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: 200 }}>
            <Input
              placeholder="Search by filename or report type..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            style={{
              padding: '0.625rem 0.875rem',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--color-border)',
              backgroundColor: 'var(--color-surface)',
              fontSize: '0.9rem',
            }}
          >
            <option value="">All Statuses</option>
            <option value="completed">Completed</option>
            <option value="needs_review">Needs Review</option>
            <option value="processing">Processing</option>
            <option value="queued">Queued</option>
            <option value="failed">Failed</option>
          </select>
          <Button type="submit" variant="secondary">
            <Search size={16} />
            Search
          </Button>
        </form>

        {loading ? (
          <LoadingState message="Loading your reports..." />
        ) : reports.length === 0 ? (
          <EmptyState
            title="No reports found"
            description="Upload a lab report or adjust your search filters."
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
                  <Badge variant={report.processingStatus === 'completed' ? 'success' : report.processingStatus === 'failed' ? 'danger' : 'warning'}>
                    {report.processingStatus}
                  </Badge>
                  <Button variant="ghost" size="sm" onClick={() => handleDelete(report._id)} aria-label="Delete report">
                    <Trash2 size={16} color="var(--color-danger)" />
                  </Button>
                </div>
              </div>
            ))}

            {pagination.pages > 1 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.75rem' }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>
                  Page {pagination.page} of {pagination.pages} ({pagination.total} total)
                </span>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <Button variant="secondary" size="sm" disabled={pagination.page <= 1} onClick={() => loadReports(pagination.page - 1)}>
                    Previous
                  </Button>
                  <Button variant="secondary" size="sm" disabled={pagination.page >= pagination.pages} onClick={() => loadReports(pagination.page + 1)}>
                    Next
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
      </Card>
    </div>
  );
}
