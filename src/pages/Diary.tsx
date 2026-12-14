import { useEffect, useState, type FormEvent } from 'react';
import { listDiaryEntries, addDiaryEntry, updateDiaryEntry, deleteDiaryEntry } from '@/lib/api';
import { Card, PageHeader, Button, Input, Textarea, EmptyState, Spinner, ErrorState, Badge } from '@/components/ui';
import { Trash2, Pencil, Check } from 'lucide-react';
import type { DiaryEntry } from '@/lib/types';

export default function Diary() {
  const [entries, setEntries] = useState<DiaryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [text, setText] = useState('');
  const [tags, setTags] = useState('');
  const [context, setContext] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        setEntries(await listDiaryEntries());
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Failed to load diary');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!text.trim()) return;
    try {
      if (editingId) {
        await updateDiaryEntry(editingId, {
          entry_text: text, tags: tags.split(',').map((t) => t.trim()).filter(Boolean), user_context: context || null,
        });
        setEntries((prev) => prev.map((x) => (x.id === editingId ? { ...x, entry_text: text, user_context: context } : x)));
        setEditingId(null);
      } else {
        const entry = await addDiaryEntry(
          text,
          tags.split(',').map((t) => t.trim()).filter(Boolean),
          context || null,
        );
        setEntries((prev) => [entry, ...prev]);
      }
      setText(''); setTags(''); setContext('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save entry');
    }
  }

  async function onDelete(id: string) {
    try {
      await deleteDiaryEntry(id);
      setEntries((prev) => prev.filter((x) => x.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete entry');
    }
  }

  return (
    <div>
      <PageHeader
        title="Wellbeing Diary"
        subtitle="Fully voluntary and user-created. Nothing is recorded through passive observation, and only you can see your entries."
      />
      {error && <div className="mb-4"><ErrorState message={error} /></div>}
      <Card className="mb-6">
        <form onSubmit={onSubmit} className="space-y-3">
          <Textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="What would you like to record? Write in your own words."
            aria-label="Diary entry"
            rows={4}
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <Input value={tags} onChange={(e) => setTags(e.target.value)} placeholder="Tags (comma separated)" aria-label="Tags" />
            <Input value={context} onChange={(e) => setContext(e.target.value)} placeholder="Context (optional)" aria-label="Context" />
          </div>
          <div className="flex gap-2">
            <Button type="submit" disabled={!text.trim()}>
              {editingId ? <><Check size={16} aria-hidden /> Save changes</> : 'Add entry'}
            </Button>
            {editingId && (
              <Button variant="ghost" onClick={() => { setEditingId(null); setText(''); setTags(''); setContext(''); }}>
                Cancel
              </Button>
            )}
          </div>
        </form>
      </Card>
      {loading ? (
        <Spinner />
      ) : entries.length === 0 ? (
        <EmptyState title="No diary entries yet" hint="Entries are optional — record only what you choose." />
      ) : (
        <ul className="space-y-3">
          {entries.map((en) => (
            <li key={en.id}>
              <Card>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="whitespace-pre-wrap text-sm">{en.entry_text}</p>
                    {en.tags.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1">
                        {en.tags.map((t) => <Badge key={t}>{t}</Badge>)}
                      </div>
                    )}
                    {en.user_context && <p className="mt-2 text-xs text-[var(--ink-soft)]">Context: {en.user_context}</p>}
                    <p className="mt-2 text-xs text-[var(--ink-soft)]">{new Date(en.created_at).toLocaleString()}</p>
                  </div>
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      aria-label="Edit entry"
                      onClick={() => { setEditingId(en.id); setText(en.entry_text); setTags(en.tags.join(', ')); setContext(en.user_context ?? ''); }}
                    >
                      <Pencil size={16} aria-hidden />
                    </Button>
                    <Button variant="ghost" aria-label="Delete entry" onClick={() => onDelete(en.id)}>
                      <Trash2 size={16} aria-hidden />
                    </Button>
                  </div>
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
