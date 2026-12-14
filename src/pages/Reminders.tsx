import { useEffect, useState, type FormEvent } from 'react';
import { listReminders, addReminder, updateReminder, deleteReminder } from '@/lib/api';
import { Card, PageHeader, Button, Input, Select, Label, EmptyState, Spinner, ErrorState, Badge } from '@/components/ui';
import { Trash2, Bell } from 'lucide-react';
import type { Reminder } from '@/lib/types';

export default function Reminders() {
  const [items, setItems] = useState<Reminder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [dueAt, setDueAt] = useState('');
  const [repeatRule, setRepeatRule] = useState('');

  useEffect(() => {
    (async () => {
      try {
        setItems(await listReminders());
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Failed to load reminders');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    try {
      const created = await addReminder({
        title,
        due_at: dueAt ? new Date(dueAt).toISOString() : undefined,
        repeat_rule: repeatRule || undefined,
      });
      setItems((prev) => [created, ...prev]);
      setTitle(''); setDueAt(''); setRepeatRule('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save reminder');
    }
  }

  async function onStatus(id: string, status: Reminder['status']) {
    try {
      await updateReminder(id, { status });
      setItems((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update reminder');
    }
  }

  async function onDelete(id: string) {
    try {
      await deleteReminder(id);
      setItems((prev) => prev.filter((r) => r.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete reminder');
    }
  }

  return (
    <div>
      <PageHeader
        title="Reminders and Goals"
        subtitle="Gentle in-app reminders you create for yourself. Nothing is sent to anyone else, and no notifications leave the app."
      />
      {error && <div className="mb-4"><ErrorState message={error} /></div>}
      <Card className="mb-6">
        <form onSubmit={onSubmit} className="space-y-3">
          <div>
            <Label>Reminder</Label>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} aria-label="Reminder title" />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label>Due (optional)</Label>
              <Input type="datetime-local" value={dueAt} onChange={(e) => setDueAt(e.target.value)} aria-label="Due date" />
            </div>
            <div>
              <Label>Repeat rule (optional)</Label>
              <Select value={repeatRule} onChange={(e) => setRepeatRule(e.target.value)} aria-label="Repeat rule">
                <option value="">Does not repeat</option>
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
              </Select>
            </div>
          </div>
          <Button type="submit" disabled={!title.trim()}>Add reminder</Button>
        </form>
      </Card>
      {loading ? (
        <Spinner />
      ) : items.length === 0 ? (
        <EmptyState title="No reminders yet" hint="Reminders are personal aids, not treatment schedules." />
      ) : (
        <ul className="space-y-3">
          {items.map((r) => (
            <li key={r.id}>
              <Card>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone={r.status === 'done' ? 'neutral' : r.status === 'paused' ? 'warn' : 'brand'}>
                        <Bell size={12} className="mr-1" aria-hidden /> {r.status}
                      </Badge>
                      {r.repeat_rule && <Badge>Repeats {r.repeat_rule}</Badge>}
                    </div>
                    <p className="mt-2 text-sm">{r.title}</p>
                    {r.due_at && (
                      <p className="mt-1 text-xs text-[var(--ink-soft)]">Due: {new Date(r.due_at).toLocaleString()}</p>
                    )}
                    <div className="mt-3 flex flex-wrap gap-2">
                      {r.status !== 'open' && <Button variant="secondary" onClick={() => onStatus(r.id, 'open')}>Reopen</Button>}
                      {r.status !== 'done' && <Button variant="secondary" onClick={() => onStatus(r.id, 'done')}>Mark done</Button>}
                      {r.status !== 'paused' && <Button variant="secondary" onClick={() => onStatus(r.id, 'paused')}>Pause</Button>}
                    </div>
                  </div>
                  <Button variant="ghost" aria-label="Delete reminder" onClick={() => onDelete(r.id)}>
                    <Trash2 size={16} aria-hidden />
                  </Button>
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
