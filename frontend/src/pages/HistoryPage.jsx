import { Card, Badge, EmptyState } from '../components/ui';

export function HistoryPage() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '1.65rem' }}>Health Trends & History</h1>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.925rem' }}>
            Compare biomarkers across your historical lab reports.
          </p>
        </div>
        <Badge variant="neutral">Longitudinal View</Badge>
      </div>
      <Card>
        <EmptyState
          title="No longitudinal comparisons yet"
          description="Upload at least two reports containing matching parameters to visualize trends over time."
        />
      </Card>
    </div>
  );
}
