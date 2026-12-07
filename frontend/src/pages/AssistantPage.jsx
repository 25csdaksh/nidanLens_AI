import { useEffect, useRef, useState } from 'react';
import { Send, Bot, User, Trash2, RotateCcw, Loader2, Copy, Check } from 'lucide-react';
import { api } from '../services/api';
import { Button, Card } from '../components/ui';

const SUGGESTED_PROMPTS = [
  'What is hemoglobin? Explain in simple language.',
  'What does a lipid panel generally measure?',
  'What questions should I ask my doctor about my report?',
];

const INITIAL_MESSAGE = {
  role: 'assistant',
  content:
    'Hello! I am the nidanLens_AI educational assistant. Select a report for context or ask me about lab terminology in English, Gujarati, or Hindi.',
};

export function AssistantPage() {
  const [messages, setMessages] = useState([INITIAL_MESSAGE]);
  const [reports, setReports] = useState([]);
  const [selectedReportId, setSelectedReportId] = useState('');
  const [language, setLanguage] = useState('English');
  const [conversationId, setConversationId] = useState(null);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [lastFailedMessage, setLastFailedMessage] = useState('');
  const [copiedIdx, setCopiedIdx] = useState(null);
  const bottomRef = useRef(null);

  useEffect(() => {
    api
      .get('/reports?limit=20')
      .then((res) => setReports(res.data?.reports || []))
      .catch(() => setReports([]));
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  const handleClear = () => {
    if (messages.length > 1 && !window.confirm('Clear this conversation?')) return;
    setMessages([INITIAL_MESSAGE]);
    setConversationId(null);
    setErrorMsg('');
    setLastFailedMessage('');
  };

  const handleCopy = async (text, idx) => {
    await navigator.clipboard.writeText(text);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 2000);
  };

  const sendMessage = async (textToSend, isRetry = false) => {
    const trimmed = textToSend.trim();
    if (!trimmed || sending) return;

    setErrorMsg('');
    setLastFailedMessage('');
    if (!isRetry) {
      setMessages((prev) => [...prev, { role: 'user', content: trimmed }]);
      setInput('');
    }
    setSending(true);

    try {
      const res = await api.post('/assistant/chat', {
        message: trimmed,
        reportId: selectedReportId || undefined,
        language,
        conversationId: conversationId || undefined,
      });
      if (res.data?.conversationId) {
        setConversationId(res.data.conversationId);
      }
      setMessages((prev) => [...prev, { role: 'assistant', content: res.data.reply }]);
    } catch (err) {
      setErrorMsg(err.message || 'Unable to reach the assistant right now.');
      setLastFailedMessage(trimmed);
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  return (
    <div style={{ maxWidth: 860, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div>
          <h1 style={{ fontSize: '1.65rem' }}>Educational AI Assistant</h1>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem' }}>
            Educational explanations only — not a substitute for professional medical advice.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <select
            aria-label="Select report context"
            value={selectedReportId}
            onChange={(e) => setSelectedReportId(e.target.value)}
            style={{ padding: '0.45rem 0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-surface)', fontSize: '0.85rem' }}
          >
            <option value="">General Questions (No Report)</option>
            {reports.map((r) => (
              <option key={r._id} value={r._id}>
                {r.originalFilename}
              </option>
            ))}
          </select>
          <select
            aria-label="Select language"
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            style={{ padding: '0.45rem 0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-surface)', fontSize: '0.85rem' }}
          >
            <option value="English">English</option>
            <option value="Gujarati">Gujarati</option>
            <option value="Hindi">Hindi</option>
          </select>
          <Button variant="ghost" size="sm" onClick={handleClear}>
            <Trash2 size={15} /> Clear
          </Button>
        </div>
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
                  whiteSpace: 'pre-wrap',
                }}
              >
                {m.content}
                {m.role === 'assistant' && idx > 0 && (
                  <div style={{ marginTop: '0.4rem', display: 'flex', justifyContent: 'flex-end' }}>
                    <button
                      type="button"
                      onClick={() => handleCopy(m.content, idx)}
                      aria-label="Copy response"
                      style={{ background: 'none', border: 'none', color: 'var(--color-text-secondary)', fontSize: '0.75rem', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}
                    >
                      {copiedIdx === idx ? <Check size={12} /> : <Copy size={12} />}
                      {copiedIdx === idx ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}

          {sending && (
            <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>
              <Loader2 size={16} style={{ animation: 'spin 1s linear infinite', color: 'var(--color-primary)' }} />
              <span>Thinking...</span>
            </div>
          )}

          {errorMsg && (
            <div style={{ padding: '0.75rem', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--color-danger-bg)', color: 'var(--color-danger)', fontSize: '0.875rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem' }}>
              <span>{errorMsg}</span>
              {lastFailedMessage && (
                <Button variant="secondary" size="sm" onClick={() => sendMessage(lastFailedMessage, true)}>
                  <RotateCcw size={14} /> Retry
                </Button>
              )}
            </div>
          )}

          {messages.length === 1 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.5rem' }}>
              {SUGGESTED_PROMPTS.map((prompt) => (
                <Button key={prompt} variant="secondary" size="sm" onClick={() => sendMessage(prompt)}>
                  {prompt}
                </Button>
              ))}
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid var(--color-border)', alignItems: 'flex-end' }}>
          <textarea
            rows={1}
            placeholder="Ask about a lab parameter (Enter to send, Shift+Enter for newline)..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={sending}
            style={{
              flex: 1,
              padding: '0.625rem 0.875rem',
              fontSize: '0.925rem',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--color-border)',
              resize: 'none',
              fontFamily: 'inherit',
            }}
          />
          <Button type="submit" disabled={sending || !input.trim()}>
            <Send size={16} />
            {sending ? 'Sending...' : 'Send'}
          </Button>
        </form>
      </Card>
    </div>
  );
}
