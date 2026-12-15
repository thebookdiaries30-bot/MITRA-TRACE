import { useEffect, useState, useRef, type FormEvent } from 'react';
import { supabase } from '@/lib/supabase';
import { createConversation, listMessages, addMessage, listConversations, trackEvent } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { Card, Button, Input, PageHeader, Badge, Spinner, ErrorState, EmptyState, UnavailableNotice } from '@/components/ui';
import { Send, Plus, Square, RotateCcw, UserRound, Users } from 'lucide-react';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  status?: 'unconfigured' | 'provider_error';
}

const CHARACTER_PROMPTS: Record<'mitra' | 'mira', string> = {
  mitra:
    'You are MITRA, a warm, thoughtful male-presenting AI companion inside the CulturaMind app. You are patient and respectful, and you help users understand ideas and organise their thoughts. You are an AI, not a human, therapist or doctor, and you never claim otherwise. Distinguish facts, inferences and suggestions. Acknowledge uncertainty. Never fabricate sources. Encourage professional help when concerns are serious.',
  mira:
    'You are MIRA, a warm, thoughtful female-presenting AI companion inside the CulturaMind app. You are patient and respectful, and you provide the same core capabilities as MITRA: helping users understand ideas and organise their thoughts. You are an AI, not a human, therapist or doctor, and you never claim otherwise. Distinguish facts, inferences and suggestions. Acknowledge uncertainty. Never fabricate sources. Encourage professional help when concerns are serious.',
};

export default function Chat() {
  const { user, profile } = useAuth();
  const [conversations, setConversations] = useState<{ id: string; title: string }[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [character, setCharacter] = useState<'mitra' | 'mira'>('mitra');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastFailed, setLastFailed] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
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
        const conv = await listConversations();
        const current = conv.find((x) => x.id === activeId);
        if (current && (current.character_id === 'mitra' || current.character_id === 'mira')) {
          setCharacter(current.character_id);
        }
        setMessages(rows.filter((r) => r.role !== 'system').map((r) => ({ id: r.id, role: r.role as 'user' | 'assistant', content: r.content })));
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Failed to load messages');
      }
    })();
  }, [activeId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  async function callGateway(chat: ChatMessage[], char: 'mitra' | 'mira', signal: AbortSignal) {
    const { data: sessionData } = await supabase.auth.getSession();
    const token = sessionData.session?.access_token;
    if (!token) throw new Error('Session expired. Please sign in again.');
    const res = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/mitra-ai`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      signal,
      body: JSON.stringify({
        messages: [
          { role: 'system', content: CHARACTER_PROMPTS[char] },
          ...chat.map((m) => ({ role: m.role, content: m.content })),
        ],
      }),
    });
    if (!res.ok) throw new Error(`AI gateway request failed (${res.status})`);
    return res.json();
  }

  async function deliver(convId: string, json: { status?: string; content?: unknown; message?: string }) {
    if (json.status === 'unconfigured') {
      setMessages((prev) => [...prev, { id: `local-${Date.now()}`, role: 'assistant', content: json.message ?? 'AI provider not configured.', status: 'unconfigured' }]);
    } else if (json.status === 'ok' && typeof json.content === 'string') {
      const saved = await addMessage({ conversation_id: convId, role: 'assistant', content: json.content });
      setMessages((prev) => [...prev, { id: saved?.id ?? `local-a-${Date.now()}`, role: 'assistant', content: json.content as string }]);
    } else {
      setMessages((prev) => [...prev, { id: `local-${Date.now()}`, role: 'assistant', content: json.message ?? 'The AI provider returned an error.', status: 'provider_error' }]);
    }
  }

  async function exchange(convId: string, history: ChatMessage[], text: string, char: 'mitra' | 'mira') {
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      const json = await callGateway([...history, { id: 'pending', role: 'user', content: text }], char, controller.signal);
      await deliver(convId, json);
      setLastFailed(null);
    } catch (err) {
      if (controller.signal.aborted) return;
      setLastFailed(text);
      throw err;
    }
  }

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
        const conv = await createConversation(text.slice(0, 60), character, savingEnabled);
        convId = conv.id;
        setActiveId(conv.id);
        if (savingEnabled) setConversations((prev) => [{ id: conv.id, title: conv.title }, ...prev]);
      }
      const userMsg = await addMessage({ conversation_id: convId, role: 'user', content: text });
      setMessages((prev) => [...prev, { id: userMsg?.id ?? `local-user-${Date.now()}`, role: 'user', content: text }]);
      if (userMsg) trackEvent('chat', 'message_sent');
      await exchange(convId, messages, text, character);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send message');
    } finally {
      setBusy(false);
      abortRef.current = null;
    }
  }

  function onStop() {
    abortRef.current?.abort();
  }

  async function onRetry() {
    if (!lastFailed || busy || !activeId) return;
    setBusy(true);
    setError(null);
    try {
      await exchange(activeId, messages, lastFailed, character);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Retry failed');
    } finally {
      setBusy(false);
    }
  }

  function onCharacter(next: 'mitra' | 'mira') {
    if (busy || next === character) return;
    setCharacter(next);
    setActiveId(null);
    setMessages([]);
  }

  const savingEnabled = profile?.conversation_saving_enabled ?? true;

  return (
    <div>
      <PageHeader
        title="MITRA AI"
        subtitle="General conversation, learning and problem exploration. MITRA and MIRA are AI companions — not humans, not therapists."
      />
      {!savingEnabled && (
        <div className="mb-4">
          <UnavailableNotice
            feature="Conversation saving is off"
            reason="You turned off history saving in Privacy and Security. This conversation works, but nothing is stored — closing the screen erases it. Turn saving back on there if you want it kept."
          />
        </div>
      )}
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
          <div className="rounded-xl border p-2" style={{ borderColor: 'var(--line)' }} role="group" aria-label="Character selection">
            <p className="mb-1.5 px-1 text-xs font-semibold uppercase tracking-wider text-[var(--ink-soft)]">Companion</p>
            <div className="flex gap-1.5">
              <button
                onClick={() => onCharacter('mitra')}
                aria-pressed={character === 'mitra'}
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-sm transition-colors ${
                  character === 'mitra' ? 'bg-[var(--brand-soft)] font-medium text-[var(--brand)]' : 'text-[var(--ink)] hover:bg-[rgba(55,224,245,0.08)]'
                }`}
              >
                <UserRound size={15} aria-hidden /> MITRA
              </button>
              <button
                onClick={() => onCharacter('mira')}
                aria-pressed={character === 'mira'}
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-sm transition-colors ${
                  character === 'mira' ? 'bg-[var(--brand-soft)] font-medium text-[var(--brand)]' : 'text-[var(--ink)] hover:bg-[rgba(55,224,245,0.08)]'
                }`}
              >
                <Users size={15} aria-hidden /> MIRA
              </button>
            </div>
            <p className="mt-1.5 px-1 text-xs text-[var(--ink-soft)]">Switching starts a fresh conversation; saved ones stay in history.</p>
          </div>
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
                title={`Start a conversation with ${character === 'mitra' ? 'MITRA' : 'MIRA'}`}
                hint="Ask a question, explore a problem, or just talk. They will tell you when they do not know something."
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
            {busy && <Spinner label={`${character === 'mitra' ? 'MITRA' : 'MIRA'} is thinking`} />}
            <div ref={bottomRef} />
          </div>
          {lastFailed && !busy && (
            <div className="mt-3 flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-sm" style={{ borderColor: 'rgba(255,206,107,0.4)', background: 'rgba(255,206,107,0.08)' }}>
              <span className="text-[var(--warn)]">Your last message did not get a response.</span>
              <Button variant="secondary" onClick={onRetry}><RotateCcw size={14} aria-hidden /> Retry</Button>
            </div>
          )}
          <form onSubmit={onSend} className="mt-3 flex gap-2 border-t pt-3" style={{ borderColor: 'var(--line)' }}>
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`Message ${character === 'mitra' ? 'MITRA' : 'MIRA'}…`}
              aria-label={`Message to ${character === 'mitra' ? 'MITRA' : 'MIRA'}`}
            />
            {busy ? (
              <Button variant="danger" onClick={onStop}><Square size={16} aria-hidden /> Stop</Button>
            ) : (
              <Button type="submit" disabled={!input.trim()}>
                <Send size={16} aria-hidden /> Send
              </Button>
            )}
          </form>
        </Card>
      </div>
    </div>
  );
}
