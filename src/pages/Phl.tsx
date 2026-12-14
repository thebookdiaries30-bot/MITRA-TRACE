import { useEffect, useState, type FormEvent } from 'react';
import {
  listObservations, listHypotheses, addHypothesis, updateHypothesis, deleteHypothesis,
} from '@/lib/api';
import { Card, PageHeader, Button, Select, Input, Textarea, Label, EmptyState, Spinner, ErrorState, Badge } from '@/components/ui';
import { Trash2, Scale } from 'lucide-react';
import type { Hypothesis, Observation, ReviewState } from '@/lib/types';

const REVIEW_LABELS: Record<ReviewState, string> = {
  not_reviewed: 'Not reviewed',
  accepted_possibility: 'Accepted as a possibility',
  corrected: 'Corrected by you',
  rejected: 'Rejected',
  deferred: 'Deferred',
  professional_reviewed: 'Professionally reviewed',
};

export default function Phl() {
  const [observations, setObservations] = useState<Observation[]>([]);
  const [items, setItems] = useState<Hypothesis[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [observationId, setObservationId] = useState('');
  const [explanation, setExplanation] = useState('');
  const [uncertainty, setUncertainty] = useState('');
  const [followUp, setFollowUp] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const [obs, hyp] = await Promise.all([listObservations(), listHypotheses()]);
        setObservations(obs);
        setItems(hyp);
        if (obs.length > 0) setObservationId(obs[0].id);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Failed to load ledger');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!observationId || !explanation.trim()) return;
    try {
      const created = await addHypothesis({
        observation_id: observationId,
        candidate_explanation: explanation,
        uncertainty: uncertainty.trim() || 'Not yet assessed',
        follow_up_question: followUp.trim() || undefined,
      });
      setItems((prev) => [created, ...prev]);
      setExplanation('');
      setUncertainty('');
      setFollowUp('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save hypothesis');
    }
  }

  async function onReview(id: string, review_state: ReviewState) {
    const current = items.find((h) => h.id === id);
    if (!current) return;
    try {
      await updateHypothesis(id, { review_state }, {
        change_note: `Review state changed to "${REVIEW_LABELS[review_state]}"`,
        previous_state: current.review_state,
        new_state: review_state,
      });
      setItems((prev) => prev.map((h) => (h.id === id ? { ...h, review_state } : h)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update review state');
    }
  }

  async function onDelete(id: string) {
    try {
      await deleteHypothesis(id);
      setItems((prev) => prev.filter((h) => h.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete hypothesis');
    }
  }

  const observationLabel = (id: string) => {
    const o = observations.find((x) => x.id === id);
    return o ? o.observed.slice(0, 80) + (o.observed.length > 80 ? '…' : '') : 'Deleted observation';
  };

  return (
    <div>
      <PageHeader
        title="Psychological Hypothesis Ledger"
        subtitle="Possible explanations linked to your check-ins. Every entry is a hypothesis to review — never a diagnosis."
      />
      {error && <div className="mb-4"><ErrorState message={error} /></div>}
      <Card className="mb-6">
        {observations.length === 0 ? (
          <p className="text-sm text-[var(--ink-soft)]">
            Record a TRACE-P check-in first — hypotheses are always linked to an observation.
          </p>
        ) : (
          <form onSubmit={onSubmit} className="space-y-3">
            <div>
              <Label>Linked check-in</Label>
              <Select value={observationId} onChange={(e) => setObservationId(e.target.value)} aria-label="Linked observation">
                {observations.map((o) => (
                  <option key={o.id} value={o.id}>{observationLabel(o.id)}</option>
                ))}
              </Select>
            </div>
            <div>
              <Label>Candidate explanation (a possibility, not a conclusion)</Label>
              <Textarea value={explanation} onChange={(e) => setExplanation(e.target.value)} rows={2} aria-label="Candidate explanation" />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Input value={uncertainty} onChange={(e) => setUncertainty(e.target.value)} placeholder="What makes this uncertain?" aria-label="Uncertainty" />
              <Input value={followUp} onChange={(e) => setFollowUp(e.target.value)} placeholder="Follow-up question (optional)" aria-label="Follow-up question" />
            </div>
            <Button type="submit" disabled={!explanation.trim()}>Add hypothesis</Button>
          </form>
        )}
      </Card>
      {loading ? (
        <Spinner />
      ) : items.length === 0 ? (
        <EmptyState title="No hypotheses yet" hint="Hypotheses appear here after you create them from a check-in." />
      ) : (
        <ul className="space-y-3">
          {items.map((h) => (
            <li key={h.id}>
              <Card>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone="brand">
                        <Scale size={12} className="mr-1" aria-hidden /> Hypothesis
                      </Badge>
                      <Badge>{REVIEW_LABELS[h.review_state]}</Badge>
                    </div>
                    <p className="mt-2 text-sm">{h.candidate_explanation}</p>
                    <p className="mt-2 text-xs text-[var(--ink-soft)]">From check-in: {observationLabel(h.observation_id)}</p>
                    <p className="mt-1 text-xs text-[var(--ink-soft)]">Uncertainty: {h.uncertainty}</p>
                    {h.follow_up_question && (
                      <p className="mt-1 text-xs text-[var(--ink-soft)]">Follow-up: {h.follow_up_question}</p>
                    )}
                    <div className="mt-3">
                      <Label>Review this hypothesis</Label>
                      <Select
                        value={h.review_state}
                        onChange={(e) => onReview(h.id, e.target.value as ReviewState)}
                        aria-label={`Review state for hypothesis on ${observationLabel(h.observation_id)}`}
                      >
                        {(Object.keys(REVIEW_LABELS) as ReviewState[]).map((s) => (
                          <option key={s} value={s}>{REVIEW_LABELS[s]}</option>
                        ))}
                      </Select>
                    </div>
                  </div>
                  <Button variant="ghost" aria-label="Delete hypothesis" onClick={() => onDelete(h.id)}>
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
