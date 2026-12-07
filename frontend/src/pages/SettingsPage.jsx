import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Download } from 'lucide-react';
import { useAuth } from '../features/auth/AuthContext';
import { api } from '../services/api';
import { Button, Card } from '../components/ui';

export function SettingsPage() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [exporting, setExporting] = useState(false);
  const [rating, setRating] = useState(5);
  const [category, setCategory] = useState('worked_well');
  const [comment, setComment] = useState('');
  const [feedbackSent, setFeedbackSent] = useState(false);

  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;
    await api.post('/feedback', { rating: Number(rating), category, comment: comment.trim() });
    setComment('');
    setFeedbackSent(true);
    setTimeout(() => setFeedbackSent(false), 3000);
  };

  const handleExportData = async () => {
    setExporting(true);
    try {
      const res = await api.get('/users/export');
      const blob = new Blob([JSON.stringify(res.data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `nidanlens-export-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setExporting(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (!window.confirm('Are you sure? This permanently deletes your account and all medical reports.')) return;
    await api.delete('/users/account');
    await logout();
    navigate('/');
  };

  return (
    <div style={{ maxWidth: 640, display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <h1 style={{ fontSize: '1.65rem' }}>Settings & Privacy</h1>
      <Card title="Data Privacy & Retention">
        <p style={{ fontSize: '0.9rem', color: 'var(--color-text-secondary)', marginBottom: '1rem' }}>
          Your uploaded medical documents are stored privately and are never shared or used to train public models.
        </p>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <Button variant="secondary" onClick={handleExportData} disabled={exporting}>
            <Download size={16} />
            {exporting ? 'Exporting...' : 'Export My Data (JSON)'}
          </Button>
          <Button variant="danger" onClick={handleDeleteAccount}>
            Delete Account & All Data
          </Button>
        </div>
      </Card>

      <Card title="Beta Feedback" subtitle="Share suggestions or report issues (do not include personal medical data)">
        <form onSubmit={handleFeedbackSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <select
              aria-label="Feedback rating"
              value={rating}
              onChange={(e) => setRating(e.target.value)}
              style={{ padding: '0.45rem 0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}
            >
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>{n} Stars</option>
              ))}
            </select>
            <select
              aria-label="Feedback category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              style={{ padding: '0.45rem 0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}
            >
              <option value="worked_well">What worked well</option>
              <option value="confusing">What was confusing</option>
              <option value="feature_suggestion">Feature suggestion</option>
              <option value="bug_report">Bug report</option>
            </select>
          </div>
          <textarea
            rows={3}
            placeholder="Your feedback..."
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            required
            maxLength={1000}
            style={{ padding: '0.625rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', fontFamily: 'inherit' }}
          />
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <Button type="submit" size="sm">Submit Feedback</Button>
            {feedbackSent && <span style={{ fontSize: '0.85rem', color: 'var(--color-success)' }}>Thank you for your feedback!</span>}
          </div>
        </form>
      </Card>
    </div>
  );
}
