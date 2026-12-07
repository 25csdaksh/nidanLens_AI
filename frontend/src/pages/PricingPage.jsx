import { useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { api } from '../services/api';
import { Button, Card, Badge, LoadingState } from '../components/ui';

export function PricingPage() {
  const [plans, setPlans] = useState([]);
  const [billing, setBilling] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    Promise.all([api.get('/billing/plans'), api.get('/billing/me').catch(() => null)])
      .then(([pRes, bRes]) => {
        setPlans(pRes.data?.plans || []);
        setBilling(bRes?.data?.subscription || null);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleUpgrade = async () => {
    setMessage('');
    try {
      await api.post('/billing/create-order', {});
      setMessage('Checkout order created. Complete payment in Razorpay.');
    } catch (err) {
      setMessage(err.message || 'Payment gateway is not configured yet.');
    }
  };

  if (loading) return <LoadingState message="Loading plans..." />;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div>
        <h1 style={{ fontSize: '1.65rem' }}>Plans & Billing</h1>
        <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.925rem' }}>
          Proposed beta pricing — upgrade only when Razorpay is configured.
        </p>
      </div>

      {message && (
        <div style={{ padding: '0.75rem 1rem', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--color-info-bg)', color: 'var(--color-info)', fontSize: '0.9rem' }}>
          {message}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
        {plans.map((plan) => {
          const isCurrent = billing?.plan === plan.id;
          return (
            <Card key={plan.id} title={plan.name} action={isCurrent ? <Badge variant="success">Current Plan</Badge> : null}>
              <div style={{ fontSize: '2rem', fontWeight: 700, marginBottom: '1rem' }}>
                ₹{plan.monthlyPriceInr}
                <span style={{ fontSize: '0.9rem', fontWeight: 400, color: 'var(--color-text-secondary)' }}>/month</span>
              </div>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
                {plan.features.map((f) => (
                  <li key={f} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <CheckCircle2 size={16} color="var(--color-primary)" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
              {plan.id === 'premium' && !isCurrent && (
                <Button style={{ width: '100%' }} onClick={handleUpgrade}>
                  Upgrade to Premium
                </Button>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}
