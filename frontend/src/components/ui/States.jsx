import { Loader2, FileQuestion, AlertCircle } from 'lucide-react';
import { Button } from './Button';

export function LoadingState({ message = 'Loading...' }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '3rem 1rem', color: 'var(--color-text-secondary)', gap: '0.75rem' }}>
      <Loader2 size={28} style={{ animation: 'spin 1s linear infinite', color: 'var(--color-primary)' }} />
      <p style={{ fontSize: '0.925rem' }}>{message}</p>
      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

export function EmptyState({ title, description, actionLabel, onAction }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', padding: '3rem 1.5rem', gap: '0.75rem' }}>
      <div style={{ width: 48, height: 48, borderRadius: '12px', background: 'var(--color-surface-subtle)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-text-secondary)' }}>
        <FileQuestion size={24} />
      </div>
      <h4 style={{ fontSize: '1.05rem' }}>{title}</h4>
      <p style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)', maxWidth: 380 }}>{description}</p>
      {actionLabel && onAction && (
        <Button onClick={onAction} style={{ marginTop: '0.5rem' }}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
}

export function ErrorState({ title = 'Something went wrong', message, onRetry }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', padding: '2.5rem 1.5rem', gap: '0.75rem', border: '1px solid var(--color-danger-bg)', borderRadius: 'var(--radius-lg)', background: '#FFF5F5' }}>
      <AlertCircle size={28} color="var(--color-danger)" />
      <h4 style={{ fontSize: '1rem', color: 'var(--color-danger)' }}>{title}</h4>
      {message && <p style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>{message}</p>}
      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry}>
          Try Again
        </Button>
      )}
    </div>
  );
}
