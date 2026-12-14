import { useEffect, useState, type FormEvent } from 'react';
import { listBiopsychosocial, addBiopsychosocial, deleteBiopsychosocial } from '@/lib/api';
import { Card, PageHeader, Button, Select, Textarea, Label, EmptyState, Spinner, ErrorState, Badge } from '@/components/ui';
import { Trash2 } from 'lucide-react';
import type { BiopsychosocialRecord } from '@/lib/types';

const DIMENSIONS: BiopsychosocialRecord['dimension'][] = ['biological', 'psychological', 'social', 'strengths'];

const DIMENSION_LABELS: Record<BiopsychosocialRecord['dimension'], string> = {
  biological: 'Biological (sleep, health, medication history)',
  psychological: 'Psychological (mood, thoughts, coping)',
  social: 'Social (relationships, work, money, housing)',
  strengths: 'Strengths (what helps you cope)',
};

export default function Biopsychosocial() {
  const [items, setItems] = useState<BiopsychosocialRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dimension, setDimension] = useState<BiopsychosocialRecord['dimension']>('psychological');
  const [content, setContent] = useState('');

  useEffect(() => {
    (async () => {
      try {
        setItems(await listBiopsychosocial());
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Failed to load workspace');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!content.trim()) return;
    try {
      const created = await addBiopsychosocial({ dimension, content, source: 'user_entered' });
      setItems((prev) => [created, ...prev]);
      setContent('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save record');
    }
  }

  async function onDelete(id: string) {
    try {
      await deleteBiopsychosocial(id);
      setItems((prev) => prev.filter((x) => x.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete record');
    }
  }

  return (
    <div>
      <PageHeader
        title="Biopsychosocial Workspace"
        subtitle="Organise what affects your wellbeing across life areas. Everything here is entered by you; clinicians can review it with you if you choose to share it."
      />
      {error && <div className="mb-4"><ErrorState message={error} /></div>}
      <Card className="mb-6">
        <form onSubmit={onSubmit} className="space-y-3">
          <div>
            <Label>Area of life</Label>
            <Select value={dimension} onChange={(e) => setDimension(e.target.value as BiopsychosocialRecord['dimension'])} aria-label="Dimension">
              {DIMENSIONS.map((d) => <option key={d} value={d}>{DIMENSION_LABELS[d]}</option>)}
            </Select>
          </div>
          <div>
            <Label>What do you want to record?</Label>
            <Textarea value={content} onChange={(e) => setContent(e.target.value)} rows={3} aria-label="Record content" />
          </div>
          <Button type="submit" disabled={!content.trim()}>Add record</Button>
        </form>
      </Card>
      {loading ? (
        <Spinner />
      ) : items.length === 0 ? (
        <EmptyState title="Workspace is empty" hint="Add notes area by area — biological, psychological, social, and your strengths." />
      ) : (
        <div className="space-y-6">
          {DIMENSIONS.map((d) => {
            const group = items.filter((x) => x.dimension === d);
            if (group.length === 0) return null;
            return (
              <section key={d} aria-label={DIMENSION_LABELS[d]}>
                <h2 className="mb-2 text-sm font-semibold text-[var(--ice)]">{DIMENSION_LABELS[d]}</h2>
                <ul className="space-y-3">
                  {group.map((r) => (
                    <li key={r.id}>
                      <Card>
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0 flex-1">
                            <p className="whitespace-pre-wrap text-sm">{r.content}</p>
                            <div className="mt-2 flex flex-wrap items-center gap-2">
                              <Badge>Entered by you</Badge>
                              <span className="text-xs text-[var(--ink-soft)]">{new Date(r.created_at).toLocaleString()}</span>
                            </div>
                          </div>
                          <Button variant="ghost" aria-label="Delete record" onClick={() => onDelete(r.id)}>
                            <Trash2 size={16} aria-hidden />
                          </Button>
                        </div>
                      </Card>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
