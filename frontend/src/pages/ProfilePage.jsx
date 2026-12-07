import { useState } from 'react';
import { useAuth } from '../features/auth/AuthContext';
import { api } from '../services/api';
import { Button, Card, Input } from '../components/ui';

export function ProfilePage() {
  const { user, setUser } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [saved, setSaved] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    const res = await api.patch('/users/profile', { name });
    setUser(res.data.user);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div style={{ maxWidth: 640, display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <h1 style={{ fontSize: '1.65rem' }}>Profile</h1>
      <Card>
        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <Input label="Full Name" id="profile-name" value={name} onChange={(e) => setName(e.target.value)} required />
          <Input label="Email" id="profile-email" value={user?.email || ''} disabled />
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <Button type="submit">Save Changes</Button>
            {saved && <span style={{ fontSize: '0.85rem', color: 'var(--color-success)' }}>Profile updated</span>}
          </div>
        </form>
      </Card>
    </div>
  );
}
