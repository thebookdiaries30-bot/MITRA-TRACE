import { useEffect, useState } from 'react';
import { listKnowledgeItems } from '@/lib/api';
import { Card, PageHeader, EmptyState, Spinner, ErrorState, Badge, UnavailableNotice } from '@/components/ui';
import type { KnowledgeItem } from '@/lib/types';

export default function Knowledge() {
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
        title="Psychological Knowledge Library"
        subtitle="Reference material about psychological concepts. Every item carries its review status, evidence level and limitations — content that has not been professionally reviewed is always labelled as such."
      />
      <div className="mb-6">
        <UnavailableNotice
          feature="Professionally reviewed content"
          reason="No knowledge items have completed qualified clinical review yet. The library is read-only and stays empty rather than showing unreviewed material as guidance."
        />
      </div>
      {error && <div className="mb-4"><ErrorState message={error} /></div>}
      {loading ? (
        <Spinner />
      ) : items.length === 0 ? (
        <EmptyState
          title="Library is empty"
          hint="Items appear here only after clinical review with a named reviewer role, review date, and version history."
        />
      ) : (
        <ul className="space-y-3">
          {items.map((k) => (
            <li key={k.id}>
              <Card>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone="brand">{k.category}</Badge>
                  <Badge>{k.review_status === 'professionally_reviewed' ? 'Professionally reviewed' : 'Pending review'}</Badge>
                  <Badge>Evidence level: {k.evidence_level}</Badge>
                  <Badge>Version {k.content_version}</Badge>
                </div>
                <h2 className="mt-2 font-semibold">{k.title}</h2>
                <p className="mt-1 text-sm">{k.description}</p>
                <p className="mt-2 text-xs text-[var(--ink-soft)]">Purpose: {k.intended_purpose}</p>
                <p className="mt-1 text-xs text-[var(--ink-soft)]">Audience: {k.intended_audience} — {k.age_applicability}</p>
                <p className="mt-1 text-xs text-[var(--ink-soft)]">Evidence source: {k.evidence_source}</p>
                {k.safety_cautions && <p className="mt-2 text-xs text-[var(--warn)]">Safety: {k.safety_cautions}</p>}
                {k.limitations && <p className="mt-1 text-xs text-[var(--ink-soft)]">Limitations: {k.limitations}</p>}
                {k.reviewer_role && k.last_review_date && (
                  <p className="mt-1 text-xs text-[var(--ink-soft)]">
                    Reviewed by {k.reviewer_role} on {new Date(k.last_review_date).toLocaleDateString()}
                  </p>
                )}
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
