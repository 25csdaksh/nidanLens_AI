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
    </div>
  );
}
