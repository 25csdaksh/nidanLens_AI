import { useState } from 'react';
import { Send, Bot, User } from 'lucide-react';
import { api } from '../services/api';
import { Button, Card, Input } from '../components/ui';

export function AssistantPage() {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: 'Hello! I am the nidanLens_AI educational assistant. Ask me about lab terminology, what specific tests measure, or questions to prepare for your doctor.',
    },
  ]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || sending) return;

    const userMsg = { role: 'user', content: input.trim() };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setSending(true);

    try {
      const res = await api.post('/assistant/chat', { message: userMsg.content });
      setMessages((prev) => [...prev, { role: 'assistant', content: res.data.reply }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: 'Unable to reach the assistant right now. Please try again later.' },
      ]);
    } finally {
      setSending(false);
    }
  };

  return (
    <div style={{ maxWidth: 820, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div>
        <h1 style={{ fontSize: '1.65rem' }}>Educational AI Assistant</h1>
        <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem' }}>
          Educational explanations only — not a substitute for professional medical advice.
        </p>
      </div>

      <Card style={{ display: 'flex', flexDirection: 'column', height: '65vh' }}>
        <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1rem', paddingRight: '0.5rem' }}>
          {messages.map((m, idx) => (
            <div
              key={idx}
              style={{
                display: 'flex',
                gap: '0.75rem',
                alignItems: 'flex-start',
                flexDirection: m.role === 'user' ? 'row-reverse' : 'row',
              }}
            >
              <div
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: '9999px',
                  background: m.role === 'user' ? 'var(--color-primary)' : 'var(--color-primary-light)',
                  color: m.role === 'user' ? '#fff' : 'var(--color-primary-dark)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                {m.role === 'user' ? <User size={16} /> : <Bot size={16} />}
              </div>
              <div
                style={{
                  maxWidth: '75%',
                  padding: '0.75rem 1rem',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: m.role === 'user' ? 'var(--color-primary)' : 'var(--color-surface-subtle)',
                  color: m.role === 'user' ? '#fff' : 'var(--color-text-primary)',
                  fontSize: '0.925rem',
                }}
              >
                {m.content}
              </div>
            </div>
          ))}
        </div>

        <form onSubmit={handleSend} style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid var(--color-border)' }}>
          <Input
            placeholder="Ask about a lab parameter (e.g., What does Hemoglobin A1c measure?)..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            style={{ flex: 1 }}
          />
          <Button type="submit" disabled={sending}>
            <Send size={16} />
            Send
          </Button>
        </form>
      </Card>
    </div>
  );
}
