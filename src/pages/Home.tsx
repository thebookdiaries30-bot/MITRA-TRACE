import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { listConversations, listReminders, listDiaryEntries } from '@/lib/api';
import { Card, PageHeader, Badge, EmptyState, Spinner } from '@/components/ui';
import { MessageCircle, Bell, BookOpen, FlaskConical, ShieldCheck } from 'lucide-react';

export default function Home() {
  const { user, profile } = useAuth();
  const [loading, setLoading] = useState(true);
  const [conversationCount, setConversationCount] = useState(0);
  const [openReminders, setOpenReminders] = useState(0);
  const [diaryCount, setDiaryCount] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const [c, r, d] = await Promise.all([listConversations(), listReminders(), listDiaryEntries()]);
        setConversationCount(c.length);
        setOpenReminders(r.filter((x) => x.status === 'open').length);
        setDiaryCount(d.length);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Failed to load home data');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div>
      <PageHeader
        title={`Hello${profile?.display_name ? `, ${profile.display_name}` : ''}`}
        subtitle="Your CulturaMind home. Everything here is yours to review, correct, export or delete."
      />
      {error && <Card className="mb-4 text-sm text-[var(--danger)]">{error}</Card>}
      {loading ? (
        <Spinner />
      ) : (
        <>
          <div className="mb-6 grid gap-4 sm:grid-cols-3">
            <Card>
              <p className="text-xs font-medium uppercase tracking-wide text-[var(--ink-soft)]">Conversations</p>
              <p className="mt-1 text-2xl font-bold">{conversationCount}</p>
            </Card>
            <Card>
              <p className="text-xs font-medium uppercase tracking-wide text-[var(--ink-soft)]">Open reminders</p>
              <p className="mt-1 text-2xl font-bold">{openReminders}</p>
            </Card>
            <Card>
              <p className="text-xs font-medium uppercase tracking-wide text-[var(--ink-soft)]">Diary entries</p>
              <p className="mt-1 text-2xl font-bold">{diaryCount}</p>
            </Card>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Link to="/chat" className="group">
              <Card className="h-full transition-shadow group-hover:shadow-md">
                <MessageCircle className="mb-2 text-[var(--brand)]" aria-hidden />
                <p className="font-semibold">Talk with MITRA AI</p>
                <p className="mt-1 text-sm text-[var(--ink-soft)]">
                  General conversation, learning, planning and problem exploration.
                </p>
              </Card>
            </Link>
            <Link to="/voice" className="group">
              <Card className="h-full transition-shadow group-hover:shadow-md">
                <MessageCircle className="mb-2 text-[var(--brand)]" aria-hidden />
                <p className="font-semibold">Voice Conversation</p>
                <p className="mt-1 text-sm text-[var(--ink-soft)]">
                  Speech-to-text and text-to-speech with visible listening states.
                </p>
              </Card>
            </Link>
            <Link to="/trace-p" className="group">
              <Card className="h-full transition-shadow group-hover:shadow-md">
                <FlaskConical className="mb-2 text-[var(--brand)]" aria-hidden />
                <p className="font-semibold">TRACE-P check-ins</p>
                <p className="mt-1 text-sm text-[var(--ink-soft)]">
                  Voluntary, user-led observations with reviewable hypotheses.
                </p>
              </Card>
            </Link>
            <Link to="/privacy" className="group">
              <Card className="h-full transition-shadow group-hover:shadow-md">
                <ShieldCheck className="mb-2 text-[var(--brand)]" aria-hidden />
                <p className="font-semibold">Privacy and consent</p>
                <p className="mt-1 text-sm text-[var(--ink-soft)]">
                  Review what is stored, grant or revoke consent, export or delete.
                </p>
              </Card>
            </Link>
          </div>

          <div className="mt-6">
            <h2 className="mb-3 text-sm font-semibold">Reminders</h2>
            {openReminders === 0 ? (
              <EmptyState title="No open reminders" hint="Add reminders from the Reminders and Goals page." />
            ) : (
              <Card>
                <Bell className="mb-2 text-[var(--brand)]" aria-hidden />
                <p className="text-sm">You have {openReminders} open reminder{openReminders === 1 ? '' : 's'}.</p>
                <Link to="/reminders" className="mt-2 inline-block text-sm font-medium text-[var(--brand)] hover:underline">
                  View reminders
                </Link>
              </Card>
            )}
          </div>

          {profile?.display_name === null && (
            <Card className="mt-6">
              <Badge tone="brand">Tip</Badge>
              <p className="mt-2 text-sm">
                Add your name in Settings to personalise your experience.
              </p>
            </Card>
          )}
        </>
      )}
      <p className="mt-6 text-xs text-[var(--ink-soft)]">Signed in as {user?.email}</p>
    </div>
  );
}
