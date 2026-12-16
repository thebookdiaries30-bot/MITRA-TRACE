import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { listConversations, listMessages, deleteConversation, updateConversation } from '@/lib/api';
import { Card, PageHeader, Button, Input, EmptyState, Spinner, ErrorState, Badge } from '@/components/ui';
import { Trash2, Search, Archive } from 'lucide-react';
import type { Conversation } from '@/lib/types';

export default function History() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');

  useEffect(() => {
    (async () => {
      try {
        setConversations(await listConversations());
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Failed to load history');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  async function onArchive(c: Conversation) {
    await updateConversation(c.id, { archived: !c.archived });
    setConversations((prev) => prev.map((x) => (x.id === c.id ? { ...x, archived: !c.archived } : x)));
  }

  async function onDelete(id: string) {
    await deleteConversation(id);
    setConversations((prev) => prev.filter((c) => c.id !== id));
  }

  async function onExport() {
    try {
      const withMessages = await Promise.all(
        conversations.map(async (c) => ({ ...c, messages: await listMessages(c.id) })),
      );
      const blob = new Blob([JSON.stringify({ exported_at: new Date().toISOString(), conversations: withMessages }, null, 2)], {
        type: 'application/json',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `mitra-trace-conversations-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Export failed');
    }
  }

  const filtered = conversations.filter((c) => c.title.toLowerCase().includes(query.toLowerCase()));

  return (
    <div>
      <PageHeader
        title="Conversation History"
        subtitle="Review, archive or delete saved conversations. Saving can be turned off per conversation or globally in Settings."
      />
      {error && <div className="mb-4"><ErrorState message={error} /></div>}
      <div className="mb-4 flex items-center gap-2">
        <Search size={16} aria-hidden className="text-[var(--ink-soft)]" />
        <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search conversation titles" aria-label="Search conversations" />
        <Button variant="secondary" onClick={onExport} disabled={loading || conversations.length === 0}>
          Export all
        </Button>
      </div>
      {loading ? (
        <Spinner />
      ) : filtered.length === 0 ? (
        <EmptyState title="No conversations found" hint="Start one from MITRA AI." />
      ) : (
        <ul className="space-y-2">
          {filtered.map((c) => (
            <li key={c.id}>
              <Card className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{c.title}</p>
                  <p className="mt-1 flex items-center gap-2 text-xs text-[var(--ink-soft)]">
                    {c.archived && <Badge>archived</Badge>}
                    {new Date(c.updated_at).toLocaleString()}
                  </p>
                </div>
                <div className="flex gap-1">
                  <Button variant="ghost" onClick={() => onArchive(c)} aria-label="Toggle archive">
                    <Archive size={16} aria-hidden />
                  </Button>
                  <Button variant="ghost" onClick={() => onDelete(c.id)} aria-label={`Delete conversation: ${c.title}`}>
                    <Trash2 size={16} aria-hidden />
                  </Button>
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-4 text-xs text-[var(--ink-soft)]">
        Deleting a conversation removes its messages permanently. Export downloads every saved conversation with its messages as a JSON file.
      </p>
      <Link to="/chat" className="mt-2 inline-block text-sm font-medium text-[var(--brand)] hover:underline">
        Open MITRA AI
      </Link>
    </div>
  );
}
