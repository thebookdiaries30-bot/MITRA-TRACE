import { useEffect, useState, type FormEvent } from 'react';
import {
  listContacts, addContact, deleteContact,
  listEmergencyEvents, addEmergencyEvent, updateEmergencyStatus,
} from '@/lib/api';
import { Card, PageHeader, Button, Input, Select, Label, EmptyState, Spinner, ErrorState, Badge } from '@/components/ui';
import { Trash2, LifeBuoy } from 'lucide-react';
import type { EmergencyEvent, TrustedContact } from '@/lib/types';

const STATES: EmergencyEvent['status'][] = [
  'requested', 'confirmed', 'queued', 'sending', 'sent',
  'delivery_confirmed', 'failed', 'cancelled', 'unknown',
];

const STATE_LABELS: Record<EmergencyEvent['status'], string> = {
  requested: 'REQUESTED', confirmed: 'CONFIRMED', queued: 'QUEUED', sending: 'SENDING',
  sent: 'SENT', delivery_confirmed: 'DELIVERY-CONFIRMED', failed: 'FAILED',
  cancelled: 'CANCELLED', unknown: 'UNKNOWN',
};

export default function Emergency() {
  const [contacts, setContacts] = useState<TrustedContact[]>([]);
  const [events, setEvents] = useState<EmergencyEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [contactName, setContactName] = useState('');
  const [channel, setChannel] = useState('');
  const [category, setCategory] = useState<TrustedContact['category']>('personal');

  useEffect(() => {
    (async () => {
      try {
        const [c, ev] = await Promise.all([listContacts(), listEmergencyEvents()]);
        setContacts(c);
        setEvents(ev);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Failed to load emergency data');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  async function onAddContact(e: FormEvent) {
    e.preventDefault();
    if (!contactName.trim() || !channel.trim()) return;
    try {
      const created = await addContact({ contact_name: contactName, contact_channel: channel, category });
      setContacts((prev) => [created, ...prev]);
      setContactName(''); setChannel('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add contact');
    }
  }

  async function onDeleteContact(id: string) {
    try {
      await deleteContact(id);
      setContacts((prev) => prev.filter((c) => c.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to remove contact');
    }
  }

  async function startTestEvent() {
    try {
      const created = await addEmergencyEvent({ mode: 'test', message_preview: 'Test event — no message is sent to anyone.' });
      setEvents((prev) => [created, ...prev]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to start test event');
    }
  }

  async function advance(ev: EmergencyEvent, status: EmergencyEvent['status']) {
    try {
      const updated = await updateEmergencyStatus(ev.id, status);
      setEvents((prev) => prev.map((x) => (x.id === ev.id ? updated : x)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update status');
    }
  }

  return (
    <div>
      <PageHeader
        title="MAER Emergency Centre"
        subtitle="Trusted contacts and a fully labelled test workflow. No message is ever sent from this screen — delivery requires a messaging integration that is not configured."
      />
      {error && <div className="mb-4"><ErrorState message={error} /></div>}

      <Card className="mb-6">
        <h2 className="font-semibold text-[var(--ice)]">Trusted contacts</h2>
        <p className="mt-1 text-xs text-[var(--ink-soft)]">
          Contacts you may choose to share information with during a real emergency. You approve every event; nothing is sent automatically.
        </p>
        <form onSubmit={onAddContact} className="mt-3 space-y-3">
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <Label>Name</Label>
              <Input value={contactName} onChange={(e) => setContactName(e.target.value)} aria-label="Contact name" />
            </div>
            <div>
              <Label>Channel (phone, email…)</Label>
              <Input value={channel} onChange={(e) => setChannel(e.target.value)} aria-label="Contact channel" />
            </div>
            <div>
              <Label>Category</Label>
              <Select value={category} onChange={(e) => setCategory(e.target.value as TrustedContact['category'])} aria-label="Contact category">
                <option value="personal">Personal</option>
                <option value="professional">Professional</option>
                <option value="medical">Medical</option>
              </Select>
            </div>
          </div>
          <Button type="submit" disabled={!contactName.trim() || !channel.trim()}>Add contact</Button>
        </form>
        {contacts.length > 0 && (
          <ul className="mt-4 space-y-2">
            {contacts.map((c) => (
              <li key={c.id} className="flex items-center justify-between rounded-xl border px-3 py-2" style={{ borderColor: 'var(--line)' }}>
                <div>
                  <p className="text-sm">{c.contact_name} <span className="text-xs text-[var(--ink-soft)]">· {c.contact_channel} · {c.category}</span></p>
                  <p className="text-xs text-[var(--warn)]">Not yet verified — verification requires a channel integration</p>
                </div>
                <Button variant="ghost" aria-label="Remove contact" onClick={() => onDeleteContact(c.id)}>
                  <Trash2 size={16} aria-hidden />
                </Button>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card className="mb-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-semibold text-[var(--ice)]">Test workflow (synthetic)</h2>
            <p className="mt-1 text-xs text-[var(--ink-soft)]">
              Exercises the exact status machine used in real events. Every event here is labelled TEST and reaches no one.
            </p>
          </div>
          <Button onClick={startTestEvent}><LifeBuoy size={16} aria-hidden /> Start test event</Button>
        </div>
      </Card>

      {loading ? (
        <Spinner />
      ) : events.length === 0 ? (
        <EmptyState title="No emergency events" hint="Real and test events will appear here with their full status history." />
      ) : (
        <ul className="space-y-3">
          {events.map((ev) => (
            <li key={ev.id}>
              <Card>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone={ev.mode === 'test' ? 'warn' : 'brand'}>{ev.mode === 'test' ? 'TEST EVENT' : 'REAL EVENT'}</Badge>
                  <Badge tone={ev.status === 'failed' || ev.status === 'cancelled' ? 'danger' : 'neutral'}>
                    {STATE_LABELS[ev.status]}
                  </Badge>
                  <span className="text-xs text-[var(--ink-soft)]">{new Date(ev.created_at).toLocaleString()}</span>
                </div>
                {ev.message_preview && <p className="mt-2 text-sm">{ev.message_preview}</p>}
                <details className="mt-2">
                  <summary className="cursor-pointer text-xs text-[var(--brand)]">Status history ({ev.status_history.length})</summary>
                  <ul className="mt-1 space-y-0.5">
                    {ev.status_history.map((h, i) => (
                      <li key={i} className="text-xs text-[var(--ink-soft)]">{STATE_LABELS[h.status as EmergencyEvent['status']] ?? h.status} — {new Date(h.at).toLocaleTimeString()}</li>
                    ))}
                  </ul>
                </details>
                {ev.mode === 'test' && ev.status !== 'delivery_confirmed' && ev.status !== 'cancelled' && ev.status !== 'failed' && (
                  <div className="mt-3">
                    <Label>Move to state (test only)</Label>
                    <Select value={ev.status} onChange={(e) => advance(ev, e.target.value as EmergencyEvent['status'])} aria-label="Set test event status">
                      {STATES.map((s) => <option key={s} value={s}>{STATE_LABELS[s]}</option>)}
                    </Select>
                  </div>
                )}
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
