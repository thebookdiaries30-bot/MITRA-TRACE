import { useEffect, useState, type FormEvent } from 'react';
import { listEvidence, addEvidence, deleteEvidence } from '@/lib/api';
import { Card, PageHeader, Button, Input, Select, Textarea, Label, EmptyState, Spinner, ErrorState, Badge } from '@/components/ui';
import { Trash2, ExternalLink } from 'lucide-react';
import type { EvidenceRecord } from '@/lib/types';

const TYPES: EvidenceRecord['evidence_type'][] = [
  'clinical_guideline', 'systematic_review', 'meta_analysis', 'randomised_trial',
  'observational_study', 'qualitative_study', 'consensus_statement', 'educational_reference',
];

const TYPE_LABELS: Record<EvidenceRecord['evidence_type'], string> = {
  clinical_guideline: 'Clinical guideline',
  systematic_review: 'Systematic review',
  meta_analysis: 'Meta-analysis',
  randomised_trial: 'Randomised trial',
  observational_study: 'Observational study',
  qualitative_study: 'Qualitative study',
  consensus_statement: 'Consensus statement',
  educational_reference: 'Educational reference',
};

export default function Sree() {
  const [items, setItems] = useState<EvidenceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [question, setQuestion] = useState('');
  const [title, setTitle] = useState('');
  const [type, setType] = useState<EvidenceRecord['evidence_type']>('educational_reference');
  const [source, setSource] = useState('');
  const [link, setLink] = useState('');
  const [uncertainty, setUncertainty] = useState('');

  useEffect(() => {
    (async () => {
      try {
        setItems(await listEvidence());
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Failed to load evidence records');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!question.trim() || !title.trim()) return;
    try {
      const created = await addEvidence({
        question, title, evidence_type: type,
        authors_or_issuer: source || undefined,
        doi_or_url: link || undefined,
        uncertainty: uncertainty || undefined,
      });
      setItems((prev) => [created, ...prev]);
      setQuestion(''); setTitle(''); setSource(''); setLink(''); setUncertainty('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save evidence record');
    }
  }

  async function onDelete(id: string) {
    try {
      await deleteEvidence(id);
      setItems((prev) => prev.filter((x) => x.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete evidence record');
    }
  }

  return (
    <div>
      <PageHeader
        title="Scientific Reasoning & Evidence"
        subtitle="Your personal evidence repository. Record sources with their limitations and uncertainties — evidence is weighed, never treated as absolute proof."
      />
      {error && <div className="mb-4"><ErrorState message={error} /></div>}
      <Card className="mb-6">
        <form onSubmit={onSubmit} className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label>Question you are exploring</Label>
              <Input value={question} onChange={(e) => setQuestion(e.target.value)} aria-label="Research question" />
            </div>
            <div>
              <Label>Source title</Label>
              <Input value={title} onChange={(e) => setTitle(e.target.value)} aria-label="Source title" />
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label>Evidence type</Label>
              <Select value={type} onChange={(e) => setType(e.target.value as EvidenceRecord['evidence_type'])} aria-label="Evidence type">
                {TYPES.map((t) => <option key={t} value={t}>{TYPE_LABELS[t]}</option>)}
              </Select>
            </div>
            <div>
              <Label>Authors / issuer</Label>
              <Input value={source} onChange={(e) => setSource(e.target.value)} aria-label="Authors or issuer" />
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label>DOI or URL</Label>
              <Input value={link} onChange={(e) => setLink(e.target.value)} aria-label="DOI or URL" />
            </div>
            <div>
              <Label>Key uncertainty</Label>
              <Input value={uncertainty} onChange={(e) => setUncertainty(e.target.value)} aria-label="Key uncertainty" />
            </div>
          </div>
          <Button type="submit" disabled={!question.trim() || !title.trim()}>Add evidence record</Button>
        </form>
      </Card>
      {loading ? (
        <Spinner />
      ) : items.length === 0 ? (
        <EmptyState title="No evidence records yet" hint="Add sources you want to weigh as you explore questions about your wellbeing." />
      ) : (
        <ul className="space-y-3">
          {items.map((r) => (
            <li key={r.id}>
              <Card>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone="brand">{TYPE_LABELS[r.evidence_type]}</Badge>
                      <Badge>Added {new Date(r.retrieval_date).toLocaleDateString()}</Badge>
                    </div>
                    <p className="mt-2 text-sm font-medium">{r.title}</p>
                    <p className="mt-1 text-xs text-[var(--ink-soft)]">Question: {r.question}</p>
                    {r.authors_or_issuer && <p className="mt-1 text-xs text-[var(--ink-soft)]">Source: {r.authors_or_issuer}</p>}
                    {r.uncertainty && <p className="mt-1 text-xs text-[var(--warn)]">Uncertainty: {r.uncertainty}</p>}
                    {r.doi_or_url && (
                      <a
                        href={r.doi_or_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-2 inline-flex items-center gap-1 text-xs text-[var(--brand)] hover:underline"
                      >
                        <ExternalLink size={12} aria-hidden /> Open source
                      </a>
                    )}
                  </div>
                  <Button variant="ghost" aria-label="Delete evidence record" onClick={() => onDelete(r.id)}>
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
