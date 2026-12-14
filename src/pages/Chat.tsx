import { useEffect, useState, useRef, type FormEvent } from 'react';
import { supabase } from '@/lib/supabase';
import { createConversation, listMessages, addMessage, listConversations, trackEvent } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { Card, Button, Input, PageHeader, Badge, Spinner, ErrorState, EmptyState } from '@/components/ui';
import { Send, Plus } from 'lucide-react';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  status?: 'unconfigured' | 'provider_error';
}

export default function Chat() {
  const { user } = useAuth();
  const [conversations, setConversations] = useState<{ id: string; title: string }[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    (async () => {
      try {
        const c = await listConversations();
        setConversations(c.filter((x) => !x.archived).map((x) => ({ id: x.id, title: x.title })));
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Failed to load conversations');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  useEffect(() => {
    if (!activeId) return;
    (async () => {
      try {
        const rows = await listMessages(activeId);
        setMessages(rows.filter((r) => r.role !== 'system').map((r) => ({ id: r.id, role: r.role as 'user' | 'assistant', content: r.content })));
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Failed to load messages');
      }
    })();
  }, [activeId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  async function onSend(e: FormEvent) {
    e.preventDefault();
    const text = input.trim();
    if (!text || busy || !user) return;
    setBusy(true);
    setError(null);
    setInput('');
    try {
      let convId = activeId;
      if (!convId) {
        const conv = await createConversation(text.slice(0, 60), 'mitra');
        convId = conv.id;
        setActiveId(conv.id);
        setConversations((prev) => [{ id: conv.id, title: conv.title }, ...prev]);
      }
      const userMsg = await addMessage({ conversation_id: convId, role: 'user', content: text });
      setMessages((prev) => [...prev, { id: userMsg.id, role: 'user', content: text }]);
      trackEvent('chat', 'message_sent');

      const { data: sessionData } = await supabase.auth.getSession();
      const token = sessionData.session?.access_token;
      if (!token) throw new Error('Session expired. Please sign in again.');
      const res = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/mitra-ai`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          messages: [
            {
              role: 'system',
              content:
                'You are MITRA, a friendly AI companion inside the CulturaMind app. You are not a human and must not claim human feelings. You are not a therapist and do not diagnose. Distinguish facts, inferences and suggestions. Encourage professional help when concerns are serious.',
            },
            ...messages.map((m) => ({ role: m.role, content: m.content })),
            { role: 'user', content: text },
          ],
        }),
      });
      if (!res.ok) throw new Error(`AI gateway request failed (${res.status})`);
      const json = await res.json();
      if (json.status === 'unconfigured') {
        setMessages((prev) => [...prev, { id: `local-${Date.now()}`, role: 'assistant', content: json.message, status: 'unconfigured' }]);
      } else if (json.status === 'ok' && typeof json.content === 'string') {
        const saved = await addMessage({ conversation_id: convId!, role: 'assistant', content: json.content });
        setMessages((prev) => [...prev, { id: saved.id, role: 'assistant', content: json.content }]);
      } else {
        setMessages((prev) => [...prev, { id: `local-${Date.now()}`, role: 'assistant', content: json.message ?? 'The AI provider returned an error.', status: 'provider_error' }]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send message');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="MITRA AI"
        subtitle="General conversation, learning and problem exploration. MITRA is an AI companion, not a human or a therapist."
      />
      {error && <div className="mb-4"><ErrorState message={error} /></div>}
      <div className="grid gap-4 lg:grid-cols-[240px_1fr]">
        <div className="space-y-2">
          <Button
            variant="secondary"
            className="w-full"
            onClick={() => { setActiveId(null); setMessages([]); }}
          >
            <Plus size={16} aria-hidden /> New conversation
          </Button>
          {loading ? (
            <Spinner />
          ) : conversations.length === 0 ? (
            <p className="px-1 text-xs text-[var(--ink-soft)]">No saved conversations yet.</p>
          ) : (
            <ul className="space-y-1">
              {conversations.map((c) => (
                <li key={c.id}>
                  <button
                    onClick={() => setActiveId(c.id)}
                    className={`w-full truncate rounded-lg px-3 py-2 text-left text-sm ${
                      activeId === c.id ? 'bg-[var(--brand-soft)] font-medium text-[var(--brand)]' : 'text-[var(--ink)] hover:bg-[rgba(55,224,245,0.08)]'
                    }`}
                  >
                    {c.title}
                  </button>
                </li>
              ))}
            </ul>
          )}
          <p className="px-1 pt-2 text-xs text-[var(--ink-soft)]">
            Conversations are saved to your account. You can review or delete them in Conversation History.
          </p>
        </div>

        <Card className="flex min-h-[420px] flex-col">
          <div className="flex-1 space-y-3 overflow-y-auto">
            {messages.length === 0 ? (
              <EmptyState
                title="Start a conversation"
                hint="Ask a question, explore a problem, or just talk. MITRA will tell you when it does not know something."
              />
            ) : (
              messages.map((m) => (
                <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm ${
                      m.role === 'user'
                        ? 'bg-[var(--brand)] text-white'
                        : 'border border-[var(--line)] bg-[var(--surface)]'
                    }`}
                  >
                    {m.status && (
                      <div className="mb-1.5">
                        <Badge tone="warn">{m.status === 'unconfigured' ? 'AI provider not configured' : 'Provider error'}</Badge>
                      </div>
                    )}
                    <p className="whitespace-pre-wrap">{m.content}</p>
                  </div>
                </div>
              ))
            )}
            {busy && <Spinner label="MITRA is thinking" />}
            <div ref={bottomRef} />
          </div>
          <form onSubmit={onSend} className="mt-3 flex gap-2 border-t pt-3" style={{ borderColor: 'var(--line)' }}>
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Message MITRA…"
              aria-label="Message to MITRA"
            />
            <Button type="submit" disabled={busy || !input.trim()}>
              <Send size={16} aria-hidden /> Send
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
