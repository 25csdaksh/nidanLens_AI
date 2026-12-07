import { useNavigate } from 'react-router-dom';
import { useAuth } from '../features/auth/AuthContext';
import { api } from '../services/api';
import { Button, Card } from '../components/ui';

export function SettingsPage() {
  const { logout } = useAuth();
  const navigate = useNavigate();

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
        <Button variant="danger" onClick={handleDeleteAccount}>
          Delete Account & All Data
        </Button>
      </Card>
    </div>
  );
}
