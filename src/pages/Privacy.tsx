import { useEffect, useState } from 'react';
import { listConsents, upsertConsent } from '@/lib/api';
import { Card, PageHeader, Button, Spinner, ErrorState, Badge } from '@/components/ui';
import { ShieldCheck } from 'lucide-react';
import type { ConsentGrant } from '@/lib/types';

const PURPOSES: { purpose: ConsentGrant['purpose']; dataType: string; label: string; description: string }[] = [
  { purpose: 'conversation_saving', dataType: 'conversation_content', label: 'Saving conversations', description: 'Keep a history of your MITRA AI conversations so you can reopen them later.' },
  { purpose: 'long_term_memory', dataType: 'memory_content', label: 'Long-term memory', description: 'Allow approved facts to persist between conversations. Nothing is remembered without your approval.' },
  { purpose: 'diary', dataType: 'diary_content', label: 'Wellbeing diary', description: 'Store diary entries you write. Only you can read them.' },
  { purpose: 'trace_p', dataType: 'observation_content', label: 'TRACE-P check-ins', description: 'Store the check-ins and observations you record.' },
  { purpose: 'microphone', dataType: 'audio_input', label: 'Microphone', description: 'Use your microphone for voice conversation. Audio is processed only while you are actively speaking.' },
  { purpose: 'analytics', dataType: 'usage_events', label: 'Anonymous usage analytics', description: 'Share minimal technical events (feature opened, app version) to improve reliability. Never your private content.' },
];

export default function Privacy() {
  const [consents, setConsents] = useState<ConsentGrant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        setConsents(await listConsents());
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Failed to load consent settings');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  async function setConsent(purpose: ConsentGrant['purpose'], dataType: string, granted: boolean) {
    setBusy(purpose);
    try {
      const saved = await upsertConsent({ purpose, data_type: dataType, granted, recipient: 'local-only' });
      setConsents((prev) => {
        const rest = prev.filter((c) => c.purpose !== saved.purpose || c.data_type !== saved.data_type);
        return [saved, ...rest];
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save consent');
    } finally {
      setBusy(null);
    }
  }

  const state = (purpose: string, dataType: string) =>
    consents.find((c) => c.purpose === purpose && c.data_type === dataType);

  return (
    <div>
      <PageHeader
        title="Privacy and Security"
        subtitle="Every permission is yours to give and yours to take back. Consent is recorded per purpose, and revoking one stops future use immediately."
      />
      {error && <div className="mb-4"><ErrorState message={error} /></div>}
      <Card className="mb-6">
        <div className="flex items-start gap-3">
          <ShieldCheck className="mt-0.5 shrink-0 text-[var(--brand)]" size={20} aria-hidden />
          <div className="text-sm text-[var(--ink-soft)]">
            <p className="font-medium text-[var(--ice)]">How your data is protected</p>
            <p className="mt-1">
              Every record is stored with your account identity and protected in the database itself — no other
              account, including the makers, can read your private content. Secrets used by AI features live only on
              the server. Audit events record who did what to your records without recording their content.
            </p>
          </div>
        </div>
      </Card>
      {loading ? (
        <Spinner />
      ) : (
        <ul className="space-y-3">
          {PURPOSES.map((p) => {
            const c = state(p.purpose, p.dataType);
            const granted = c?.granted ?? false;
            return (
              <li key={p.purpose}>
                <Card>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <h2 className="font-semibold text-[var(--ice)]">{p.label}</h2>
                        <Badge tone={granted ? 'brand' : 'neutral'}>{granted ? 'Granted' : 'Not granted'}</Badge>
                      </div>
                      <p className="mt-1 text-sm text-[var(--ink-soft)]">{p.description}</p>
                      {c?.granted && c.granted_at && (
                        <p className="mt-1 text-xs text-[var(--ink-soft)]">Granted {new Date(c.granted_at).toLocaleString()}</p>
                      )}
                      {c && !c.granted && c.revoked_at && (
                        <p className="mt-1 text-xs text-[var(--ink-soft)]">Revoked {new Date(c.revoked_at).toLocaleString()}</p>
                      )}
                    </div>
                    <div className="flex gap-2">
                      {!granted ? (
                        <Button disabled={busy === p.purpose} onClick={() => setConsent(p.purpose, p.dataType, true)}>Grant</Button>
                      ) : (
                        <Button variant="danger" disabled={busy === p.purpose} onClick={() => setConsent(p.purpose, p.dataType, false)}>Revoke</Button>
                      )}
                    </div>
                  </div>
                </Card>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
