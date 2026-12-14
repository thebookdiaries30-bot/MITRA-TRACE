import { useEffect, useState, type FormEvent } from 'react';
import { listPracticeSessions, addPracticeSession } from '@/lib/api';
import { Card, PageHeader, Button, Input, Select, Textarea, Label, EmptyState, Spinner, ErrorState, Badge } from '@/components/ui';
import type { PracticeSession } from '@/lib/types';

export default function SocialPractice() {
  const [items, setItems] = useState<PracticeSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [scenario, setScenario] = useState('');
  const [objective, setObjective] = useState('');
  const [reflection, setReflection] = useState('');
  const [rating, setRating] = useState<PracticeSession['user_rating'] | ''>('');
  const [logFor, setLogFor] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        setItems(await listPracticeSessions());
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Failed to load practice sessions');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  async function onStart(e: FormEvent) {
    e.preventDefault();
    if (!scenario.trim()) return;
    try {
      const created = await addPracticeSession({ scenario, objective: objective || undefined });
      setItems((prev) => [created, ...prev]);
      setScenario('');
      setObjective('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to start session');
    }
  }

  async function onLog(sessionId: string) {
    if (!reflection.trim()) return;
    try {
      // Reflection is recorded as a fresh completed session alongside the planned one.
      const created = await addPracticeSession({
        scenario: items.find((s) => s.id === sessionId)?.scenario ?? 'Practice',
        reflection,
        user_rating: rating === '' ? undefined : rating,
      });
      setItems((prev) => [created, ...prev]);
      setLogFor(null);
      setReflection('');
      setRating('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to log practice');
    }
  }

  return (
    <div>
      <PageHeader
        title="Social Confidence Practice"
        subtitle="Plan a real-world social practice scenario, then log how it went. Ratings describe usefulness of the practice, not success or failure of you."
      />
      {error && <div className="mb-4"><ErrorState message={error} /></div>}
      <Card className="mb-6">
        <form onSubmit={onStart} className="space-y-3">
          <div>
            <Label>Scenario to practise</Label>
            <Input value={scenario} onChange={(e) => setScenario(e.target.value)} placeholder="e.g. Say hello to a neighbour" aria-label="Scenario" />
          </div>
          <div>
            <Label>Objective (optional)</Label>
            <Input value={objective} onChange={(e) => setObjective(e.target.value)} aria-label="Objective" />
          </div>
          <Button type="submit" disabled={!scenario.trim()}>Plan session</Button>
        </form>
      </Card>
      {loading ? (
        <Spinner />
      ) : items.length === 0 ? (
        <EmptyState title="No practice sessions yet" hint="Start by planning one small, realistic scenario." />
      ) : (
        <ul className="space-y-3">
          {items.map((s) => (
            <li key={s.id}>
              <Card>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone="brand">{s.objective ? 'Planned with objective' : 'Practice'}</Badge>
                      {s.user_rating && <Badge>{s.user_rating}</Badge>}
                    </div>
                    <p className="mt-2 text-sm">{s.scenario}</p>
                    {s.objective && <p className="mt-1 text-xs text-[var(--ink-soft)]">Objective: {s.objective}</p>}
                    {s.reflection && <p className="mt-1 text-xs text-[var(--ink-soft)]">Reflection: {s.reflection}</p>}
                    <p className="mt-2 text-xs text-[var(--ink-soft)]">{new Date(s.created_at).toLocaleString()}</p>
                  </div>
                  <Button
                    variant="secondary"
                    onClick={() => { setLogFor(logFor === s.id ? null : s.id); setReflection(''); setRating(''); }}
                  >
                    {logFor === s.id ? 'Close' : 'Log result'}
                  </Button>
                </div>
                {logFor === s.id && (
                  <form
                    onSubmit={(e) => { e.preventDefault(); onLog(s.id); }}
                    className="mt-4 space-y-3 border-t pt-4" style={{ borderColor: 'var(--line)' }}
                  >
                    <div>
                      <Label>How did it go? What did you notice?</Label>
                      <Textarea value={reflection} onChange={(e) => setReflection(e.target.value)} rows={3} aria-label="Reflection" />
                    </div>
                    <div>
                      <Label>How useful was this practice?</Label>
                      <Select value={rating ?? ''} onChange={(e) => setRating(e.target.value as PracticeSession['user_rating'])} aria-label="Usefulness rating">
                        <option value="">Choose…</option>
                        <option value="useful">Useful</option>
                        <option value="neutral">Neutral</option>
                        <option value="unhelpful">Unhelpful</option>
                      </Select>
                    </div>
                    <Button type="submit" disabled={!reflection.trim()}>Save reflection</Button>
                  </form>
                )}
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
