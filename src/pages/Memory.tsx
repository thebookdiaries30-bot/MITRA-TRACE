import { useEffect, useState } from 'react';
import { listMemories, addMemory, deleteMemory } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { Card, PageHeader, Button, Input, EmptyState, Spinner, ErrorState, Badge } from '@/components/ui';
import { Trash2, Plus } from 'lucide-react';

export default function Memory() {
  const { profile } = useAuth();
  const [memories, setMemories] = useState<LongTermMemory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const [memoryEnabled, setMemoryEnabled] = useState(profile?.long_term_memory_enabled ?? true);

  useEffect(() => {
    (async () => {
      try {
        setMemories(await listMemories());
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Failed to load memories');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  async function onAdd() {
    if (!draft.trim()) return;
    try {
      const m = await addMemory(draft.trim(), 'user_approved');
      setMemories((prev) => [m, ...prev]);
      setDraft('');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to save memory');
    }
  }

  async function onDelete(id: string) {
    try {
      await deleteMemory(id);
      setMemories((prev) => prev.filter((m) => m.id !== id));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to delete memory');
    }
  }

  return (
    <div>
      <PageHeader
        title="Personal Memory"
        subtitle="Long-term memory is separate from conversation history and only stores what you explicitly approve."
      />
      {error && <div className="mb-4"><ErrorState message={error} /></div>}
      <Card className="mb-4">
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={memoryEnabled}
            onChange={(e) => setMemoryEnabled(e.target.checked)}
          />
          Long-term memory enabled
        </label>
        <p className="mt-2 text-xs text-[var(--ink-soft)]">
          When disabled, nothing new is saved to memory. Existing entries remain until you delete them. MITRA never
          silently converts a conversation into a permanent memory.
        </p>
      </Card>
      <Card className="mb-4">
        <div className="flex gap-2">
          <Input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Add something you want MITRA to remember, e.g. 'I prefer detailed explanations'"
            aria-label="New memory"
          />
          <Button onClick={onAdd} disabled={!draft.trim()}>
            <Plus size={16} aria-hidden /> Add
          </Button>
        </div>
      </Card>
      {loading ? (
        <Spinner />
      ) : memories.length === 0 ? (
        <EmptyState title="No memories saved" hint="Memory entries appear here with their source and date." />
      ) : (
        <ul className="space-y-2">
          {memories.map((m) => (
            <li key={m.id}>
              <Card className="flex items-start justify-between gap-3 py-3">
                <div>
                  <p className="text-sm">{m.content}</p>
                  <p className="mt-1 flex items-center gap-2 text-xs text-[var(--ink-soft)]">
                    <Badge>{m.source === 'user_approved' ? 'Added by you' : 'Approved from conversation'}</Badge>
                    {new Date(m.created_at).toLocaleDateString()}
                  </p>
                </div>
                <Button variant="ghost" onClick={() => onDelete(m.id)} aria-label={`Delete memory: ${m.content}`}>
                  <Trash2 size={16} aria-hidden />
                </Button>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

import type { LongTermMemory } from '@/lib/types';
