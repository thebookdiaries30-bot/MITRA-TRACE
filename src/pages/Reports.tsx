import { useEffect, useState } from 'react';
import { listDiaryEntries, listObservations, listPracticeSessions } from '@/lib/api';
import { Card, PageHeader, Spinner, ErrorState, EmptyState, Badge } from '@/components/ui';
import type { DiaryEntry, Observation, PracticeSession } from '@/lib/types';

export default function Reports() {
  const [diary, setDiary] = useState<DiaryEntry[]>([]);
  const [observations, setObservations] = useState<Observation[]>([]);
  const [practice, setPractice] = useState<PracticeSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const [d, o, p] = await Promise.all([listDiaryEntries(), listObservations(), listPracticeSessions()]);
        setDiary(d);
        setObservations(o);
        setPractice(p);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Failed to load report data');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const last30 = (items: { created_at: string }[]) => {
    const cutoff = Date.now() - 30 * 24 * 60 * 60 * 1000;
    return items.filter((x) => new Date(x.created_at).getTime() >= cutoff).length;
  };

  if (loading) return <Spinner label="Preparing your report" />;

  return (
    <div>
      <PageHeader
        title="Reports and Charts"
        subtitle="Simple counts of records you created, with their sources shown. These are activity summaries — not measurements of your wellbeing, mood, or progress."
      />
      {error && <div className="mb-4"><ErrorState message={error} /></div>}

      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        {[
          { label: 'Diary entries', total: diary.length, recent: last30(diary) },
          { label: 'TRACE-P check-ins', total: observations.length, recent: last30(observations) },
          { label: 'Practice sessions', total: practice.length, recent: last30(practice) },
        ].map((s) => (
          <Card key={s.label}>
            <p className="text-xs font-medium uppercase tracking-wider text-[var(--ink-soft)]">{s.label}</p>
            <p className="mt-1 text-3xl font-bold text-[var(--brand)]">{s.total}</p>
            <p className="mt-1 text-xs text-[var(--ink-soft)]">{s.recent} in the last 30 days</p>
          </Card>
        ))}
      </div>

      {diary.length === 0 && observations.length === 0 && practice.length === 0 ? (
        <EmptyState
          title="Nothing to report yet"
          hint="Records appear here as you use the diary, TRACE-P check-ins, and practice sessions. Empty means empty — nothing is estimated."
        />
      ) : (
        <Card>
          <h2 className="font-semibold text-[var(--ice)]">Recent activity</h2>
          <ul className="mt-3 space-y-2">
            {[
              ...diary.map((d) => ({ at: d.created_at, kind: 'Diary entry', text: d.entry_text })),
              ...observations.map((o) => ({ at: o.created_at, kind: 'Check-in', text: o.observed })),
              ...practice.map((p) => ({ at: p.created_at, kind: 'Practice', text: p.scenario })),
            ]
              .sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime())
              .slice(0, 10)
              .map((item, i) => (
                <li key={i} className="flex items-start justify-between gap-3 rounded-xl border px-3 py-2" style={{ borderColor: 'var(--line)' }}>
                  <div className="min-w-0">
                    <Badge>{item.kind}</Badge>
                    <p className="mt-1 truncate text-sm">{item.text}</p>
                  </div>
                  <span className="shrink-0 text-xs text-[var(--ink-soft)]">{new Date(item.at).toLocaleDateString()}</span>
                </li>
              ))}
          </ul>
          <p className="mt-3 text-xs text-[var(--ink-soft)]">
            Gaps mean days when nothing was recorded. A missing day is unknown, not a bad day.
          </p>
        </Card>
      )}
    </div>
  );
}
