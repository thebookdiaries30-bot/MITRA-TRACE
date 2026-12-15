import { Link } from 'react-router-dom';
import { PageHeader, Card } from '@/components/ui';

const TOPICS: { title: string; body: string; link?: { to: string; label: string } }[] = [
  {
    title: 'Getting started',
    body: 'Create an account with your email and a password of at least 8 characters. Once signed in, the Home screen gives an overview and the sidebar lists every area of the app.',
  },
  {
    title: 'Talking to MITRA AI',
    body: 'Open MITRA AI to start a conversation. Conversations are saved only if saving is enabled in your settings, and long-term memories are created only with your explicit approval. If live AI responses are not yet configured for this deployment, the app will say so honestly rather than pretend.',
    link: { to: '/chat', label: 'Open MITRA AI' },
  },
  {
    title: 'Voice conversation',
    body: 'Voice input uses your browser\'s speech recognition where it is supported. If your browser does not support it, or permission is denied, the Voice screen explains exactly what happened and text input always works as a fallback. Nothing is recorded unless you start it.',
    link: { to: '/voice', label: 'Open Voice Conversation' },
  },
  {
    title: 'Your records and privacy',
    body: 'Everything you write — check-ins, diary entries, hypotheses, evidence records — belongs to your account alone and can be edited or deleted by you at any time. Row-level security in the database means no other account, including the makers, can read your private records.',
    link: { to: '/privacy', label: 'Open Privacy and Security' },
  },
  {
    title: 'Accessibility',
    body: 'Reduced motion, text scale and high-contrast preferences are available from your character and profile screens. The app also honours your operating system\'s reduced-motion setting automatically.',
    link: { to: '/characters', label: 'Open Character Selection' },
  },
  {
    title: 'Important limitations',
    body: 'MITRA and MIRA are fictional AI characters. This application organises information and reflection; it is not a diagnostic or treatment tool and does not replace professional care. In an emergency, contact your local emergency services.',
  },
];

export default function Help() {
  return (
    <div>
      <PageHeader
        title="Help and Support"
        subtitle="How the app works, what it does with your data, and where its honest boundaries are. This page is available without signing in."
      />
      <div className="space-y-4">
        {TOPICS.map((t) => (
          <Card key={t.title}>
            <h2 className="font-semibold text-[var(--ice)]">{t.title}</h2>
            <p className="mt-1.5 text-sm text-[var(--ink-soft)]">{t.body}</p>
            {t.link && (
              <Link to={t.link.to} className="mt-2 inline-block text-sm font-medium text-[var(--brand)] hover:underline">
                {t.link.label} →
              </Link>
            )}
          </Card>
        ))}
        <Card>
          <h2 className="font-semibold text-[var(--ice)]">Still need help?</h2>
          <p className="mt-1.5 text-sm text-[var(--ink-soft)]">
            If something looks wrong or a control does not work, describe what you expected and what happened instead —
            that report goes directly to the development team.
          </p>
          <p className="mt-2 text-xs text-[var(--ink-soft)]">
            Project owner: Lokendra Shukla. Built and verified in Bolt.
          </p>
        </Card>
      </div>
    </div>
  );
}
