import { useEffect, useState, type FormEvent } from 'react';
import { listObservations, addObservation, deleteObservation, listHypotheses } from '@/lib/api';
import { Card, PageHeader, Button, Input, Select, Label, EmptyState, Spinner, ErrorState, Badge } from '@/components/ui';
import { Trash2, Compass } from 'lucide-react';
import type { Hypothesis, Observation } from '@/lib/types';

const PROMPTS = [
  'When did I first notice this?',
  'What else was happening that day?',
  'Has this happened in similar situations before?',
  'What would I want to understand better about it?',
];

export default function ProblemExplorer() {
  const [observations, setObservations] = useState<Observation[]>([]);
  const [hypotheses, setHypotheses] = useState<Hypothesis[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [situation, setSituation] = useState('');
  const [goal, setGoal] = useState('');
  const [structured, setStructured] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const [obs, hyp] = await Promise.all([listObservations(), listHypotheses()]);
        setObservations(obs);
        setHypotheses(hyp);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Failed to load explorer data');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!situation.trim()) return;
    try {
      const created = await addObservation({
        observed: goal.trim()
          ? `Situation: ${situation.trim()} — what I want to understand: ${goal.trim()}`
          : situation.trim(),
        source: 'user_report',
        context: 'Problem Explorer',
      });
      setObservations((prev) => [created, ...prev]);
      setSituation('');
      setGoal('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to record exploration');
    }
  }

  const linkedCount = (obsId: string) => hypotheses.filter((h) => h.observation_id === obsId).length;

  return (
    <div>
      <PageHeader
        title="Problem Explorer"
        subtitle="Break a worry or situation into a structured exploration: describe it, say what you want to understand, and move pieces to the Hypothesis Ledger when you are ready."
      />
      {error && <div className="mb-4"><ErrorState message={error} /></div>}
      <Card className="mb-6">
        <form onSubmit={onSubmit} className="space-y-3">
          <div>
            <Label>Situation or problem, in your words</Label>
            <Input value={situation} onChange={(e) => setSituation(e.target.value)} aria-label="Situation" />
          </div>
          <div>
            <Label>What would you like to understand about it? (optional)</Label>
            <Input value={goal} onChange={(e) => setGoal(e.target.value)} aria-label="Exploration goal" />
          </div>
          <label className="flex items-center gap-2 text-sm text-[var(--ink-soft)]">
            <input
              type="checkbox"
              checked={structured}
              onChange={(e) => setStructured(e.target.checked)}
              aria-label="Show guiding questions"
            />
            Show guiding questions
          </label>
          {structured && (
            <ul className="space-y-1 rounded-xl border p-3 text-sm text-[var(--ink-soft)]" style={{ borderColor: 'var(--line)' }}>
              {PROMPTS.map((q) => <li key={q} className="flex items-center gap-2"><Compass size={14} aria-hidden /> {q}</li>)}
            </ul>
          )}
          <Button type="submit" disabled={!situation.trim()}>Record exploration</Button>
          <p className="text-xs text-[var(--ink-soft)]">
            Explorations are saved as TRACE-P check-ins (labelled "Problem Explorer"), so they appear in your timeline and can be linked to hypotheses.
          </p>
        </form>
      </Card>
      {loading ? (
        <Spinner />
      ) : observations.length === 0 ? (
        <EmptyState title="No explorations yet" hint="Start by describing one situation, however small." />
      ) : (
        <ul className="space-y-3">
          {observations.map((o) => (
            <li key={o.id}>
              <Card>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge>{o.context === 'Problem Explorer' ? 'Exploration' : 'Check-in'}</Badge>
                      {linkedCount(o.id) > 0 && <Badge tone="brand">{linkedCount(o.id)} linked hypothesis{linkedCount(o.id) > 1 ? 's' : ''}</Badge>}
                    </div>
                    <p className="mt-2 whitespace-pre-wrap text-sm">{o.observed}</p>
                    <p className="mt-2 text-xs text-[var(--ink-soft)]">{new Date(o.created_at).toLocaleString()}</p>
                  </div>
                  {o.context === 'Problem Explorer' && (
                    <Button variant="ghost" aria-label="Delete exploration" onClick={async () => {
                      try {
                        await deleteObservation(o.id);
                        setObservations((prev) => prev.filter((x) => x.id !== o.id));
                      } catch (err) {
                        setError(err instanceof Error ? err.message : 'Failed to delete');
                      }
                    }}>
                      <Trash2 size={16} aria-hidden />
                    </Button>
                  )}
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
