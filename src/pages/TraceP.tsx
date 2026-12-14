import { useEffect, useState, type FormEvent } from 'react';
import { listObservations, addObservation, deleteObservation } from '@/lib/api';
import { Card, PageHeader, Button, Input, Textarea, EmptyState, Spinner, ErrorState, Badge } from '@/components/ui';
import { Trash2 } from 'lucide-react';
import type { Observation } from '@/lib/types';

export default function TraceP() {
  const [items, setItems] = useState<Observation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [observed, setObserved] = useState('');
  const [context, setContext] = useState('');

  useEffect(() => {
    (async () => {
      try {
        setItems(await listObservations());
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Failed to load check-ins');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!observed.trim()) return;
    try {
      const created = await addObservation({ observed, source: 'user_report', context: context || undefined });
      setItems((prev) => [created, ...prev]);
      setObserved('');
      setContext('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save check-in');
    }
  }

  async function onDelete(id: string) {
    try {
      await deleteObservation(id);
      setItems((prev) => prev.filter((x) => x.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete check-in');
    }
  }

  return (
    <div>
      <PageHeader
        title="TRACE-P Check-ins"
        subtitle="Record what you notice in your own words. These are your observations — MITRA never diagnoses from them."
      />
      {error && <div className="mb-4"><ErrorState message={error} /></div>}
      <Card className="mb-6">
        <form onSubmit={onSubmit} className="space-y-3">
          <Textarea
            value={observed}
            onChange={(e) => setObserved(e.target.value)}
            placeholder="What did you notice? For example: a mood shift, a sleep change, a situation that felt harder than usual."
            aria-label="Observation"
            rows={3}
          />
          <Input
            value={context}
            onChange={(e) => setContext(e.target.value)}
            placeholder="Context (optional) — when, where, what was happening"
            aria-label="Context"
          />
          <Button type="submit" disabled={!observed.trim()}>Record check-in</Button>
        </form>
      </Card>
      {loading ? (
        <Spinner />
      ) : items.length === 0 ? (
        <EmptyState title="No check-ins yet" hint="Check-ins are optional and always user-initiated." />
      ) : (
        <ul className="space-y-3">
          {items.map((o) => (
            <li key={o.id}>
              <Card>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <Badge>Self-reported</Badge>
                    <p className="mt-2 whitespace-pre-wrap text-sm">{o.observed}</p>
                    {o.context && <p className="mt-2 text-xs text-[var(--ink-soft)]">Context: {o.context}</p>}
                    <p className="mt-2 text-xs text-[var(--ink-soft)]">{new Date(o.created_at).toLocaleString()}</p>
                  </div>
                  <Button variant="ghost" aria-label="Delete check-in" onClick={() => onDelete(o.id)}>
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
