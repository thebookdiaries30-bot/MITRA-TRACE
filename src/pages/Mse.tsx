import { useEffect, useState } from 'react';
import { listKnowledgeItems } from '@/lib/api';
import { Card, PageHeader, EmptyState, Spinner, ErrorState, Badge, UnavailableNotice } from '@/components/ui';
import type { KnowledgeItem } from '@/lib/types';

export default function Mse() {
  const [items, setItems] = useState<KnowledgeItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        setItems(await listKnowledgeItems());
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Failed to load knowledge library');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div>
      <PageHeader
        title="MITRA-MSE Education"
        subtitle="Learn what a Mental State Examination is, what each domain describes, and how to prepare observations to discuss with a clinician. This is education — MITRA never performs or scores an MSE."
      />
      <div className="mb-6">
        <UnavailableNotice
          feature="Clinically reviewed content"
          reason="No professionally reviewed MSE education content has been authored yet. The library below will fill as reviewed material is approved by qualified professionals."
        />
      </div>
      {error && <div className="mb-4"><ErrorState message={error} /></div>}
      {loading ? (
        <Spinner />
      ) : items.length === 0 ? (
        <EmptyState
          title="Knowledge library is empty"
          hint="Content appears here only after qualified clinical review. Nothing is invented to fill the gap."
        />
      ) : (
        <ul className="space-y-3">
          {items.map((k) => (
            <li key={k.id}>
              <Card>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone="brand">{k.category}</Badge>
                  <Badge>
                    {k.review_status === 'professionally_reviewed' ? 'Professionally reviewed' : 'Pending review'}
                  </Badge>
                  <Badge>Evidence level: {k.evidence_level}</Badge>
                </div>
                <h2 className="mt-2 font-semibold">{k.title}</h2>
                <p className="mt-1 text-sm">{k.description}</p>
                <p className="mt-2 text-xs text-[var(--ink-soft)]">Intended purpose: {k.intended_purpose}</p>
                <p className="mt-1 text-xs text-[var(--ink-soft)]">Audience: {k.intended_audience} — {k.age_applicability}</p>
                {k.safety_cautions && <p className="mt-2 text-xs text-[var(--warn)]">Safety: {k.safety_cautions}</p>}
                {k.limitations && <p className="mt-1 text-xs text-[var(--ink-soft)]">Limitations: {k.limitations}</p>}
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
