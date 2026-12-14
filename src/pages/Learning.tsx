import { useEffect, useState, type FormEvent } from 'react';
import { listLearningGoals, addLearningGoal, updateLearningGoal, deleteLearningGoal } from '@/lib/api';
import { Card, PageHeader, Button, Input, Select, Label, EmptyState, Spinner, ErrorState, Badge } from '@/components/ui';
import { Trash2 } from 'lucide-react';
import type { LearningGoal } from '@/lib/types';

export default function Learning() {
  const [items, setItems] = useState<LearningGoal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [topic, setTopic] = useState('');
  const [difficulty, setDifficulty] = useState<LearningGoal['difficulty']>('beginner');
  const [pace, setPace] = useState<LearningGoal['pace']>('steady');

  useEffect(() => {
    (async () => {
      try {
        setItems(await listLearningGoals());
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Failed to load learning goals');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!topic.trim()) return;
    try {
      const created = await addLearningGoal({ topic, difficulty, pace });
      setItems((prev) => [created, ...prev]);
      setTopic('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save goal');
    }
  }

  async function onStatus(id: string, status: LearningGoal['status']) {
    try {
      await updateLearningGoal(id, { status });
      setItems((prev) => prev.map((g) => (g.id === id ? { ...g, status } : g)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update goal');
    }
  }

  async function onDelete(id: string) {
    try {
      await deleteLearningGoal(id);
      setItems((prev) => prev.filter((g) => g.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete goal');
    }
  }

  return (
    <div>
      <PageHeader
        title="Adaptive Learning"
        subtitle="Set learning goals at your own pace and difficulty. Progress tracking adapts to what you mark as completed."
      />
      {error && <div className="mb-4"><ErrorState message={error} /></div>}
      <Card className="mb-6">
        <form onSubmit={onSubmit} className="space-y-3">
          <div>
            <Label>What do you want to learn or practise?</Label>
            <Input value={topic} onChange={(e) => setTopic(e.target.value)} aria-label="Learning topic" />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label>Starting difficulty</Label>
              <Select value={difficulty} onChange={(e) => setDifficulty(e.target.value as LearningGoal['difficulty'])} aria-label="Difficulty">
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </Select>
            </div>
            <div>
              <Label>Preferred pace</Label>
              <Select value={pace} onChange={(e) => setPace(e.target.value as LearningGoal['pace'])} aria-label="Pace">
                <option value="relaxed">Relaxed</option>
                <option value="steady">Steady</option>
                <option value="intensive">Intensive</option>
              </Select>
            </div>
          </div>
          <Button type="submit" disabled={!topic.trim()}>Add learning goal</Button>
        </form>
      </Card>
      {loading ? (
        <Spinner />
      ) : items.length === 0 ? (
        <EmptyState title="No learning goals yet" hint="Goals are fully optional and you control the pace." />
      ) : (
        <ul className="space-y-3">
          {items.map((g) => (
            <li key={g.id}>
              <Card>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone="brand">{g.difficulty}</Badge>
                      <Badge>{g.pace} pace</Badge>
                      <Badge>{g.status}</Badge>
                    </div>
                    <p className="mt-2 text-sm">{g.topic}</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {g.status !== 'active' && (
                        <Button variant="secondary" onClick={() => onStatus(g.id, 'active')}>Set active</Button>
                      )}
                      {g.status !== 'paused' && (
                        <Button variant="secondary" onClick={() => onStatus(g.id, 'paused')}>Pause</Button>
                      )}
                      {g.status !== 'completed' && (
                        <Button variant="secondary" onClick={() => onStatus(g.id, 'completed')}>Mark completed</Button>
                      )}
                    </div>
                  </div>
                  <Button variant="ghost" aria-label="Delete learning goal" onClick={() => onDelete(g.id)}>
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
