import { useState, type FormEvent } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { updateProfile } from '@/lib/api';
import { Card, PageHeader, Button, Select, Label, ErrorState, Badge } from '@/components/ui';
import type { Profile } from '@/lib/types';

export default function Settings() {
  const { profile, refreshProfile } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  async function save(patch: Partial<Profile>) {
    setBusy(true);
    setSaved(false);
    setError(null);
    try {
      await updateProfile(patch);
      await refreshProfile();
      setSaved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save settings');
    } finally {
      setBusy(false);
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
  }

  if (!profile) return <ErrorState message="Profile not loaded yet. Please refresh the page." />;

  return (
    <div>
      <PageHeader
        title="Settings"
        subtitle="Communication style, accessibility, and memory controls. Changes apply to your account immediately."
      />
      {error && <div className="mb-4"><ErrorState message={error} /></div>}
      {saved && !error && (
        <div className="mb-4 rounded-2xl border p-3 text-sm" style={{ borderColor: 'rgba(85,230,165,0.4)', background: 'rgba(85,230,165,0.08)', color: '#b8f0d4' }}>
          Settings saved.
        </div>
      )}
      <form onSubmit={onSubmit}>
        <Card className="mb-4">
          <h2 className="font-semibold text-[var(--ice)]">Conversation style</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <div>
              <Label>How MITRA and MIRA should talk</Label>
              <Select
                value={profile.communication_style}
                onChange={(e) => save({ communication_style: e.target.value as Profile['communication_style'] })}
                disabled={busy}
                aria-label="Communication style"
              >
                <option value="friendly">Friendly</option>
                <option value="formal">Formal</option>
                <option value="concise">Concise</option>
                <option value="detailed">Detailed</option>
              </Select>
            </div>
            <div>
              <Label>Preferred language</Label>
              <Select
                value={profile.preferred_language}
                onChange={(e) => save({ preferred_language: e.target.value })}
                disabled={busy}
                aria-label="Preferred language"
              >
                <option value="en">English</option>
                <option value="hi">हिन्दी (Hindi)</option>
                <option value="bn">বাংলা (Bengali)</option>
                <option value="ta">தமிழ் (Tamil)</option>
                <option value="te">తెలుగు (Telugu)</option>
                <option value="mr">मराठी (Marathi)</option>
              </Select>
              <p className="mt-1 text-xs text-[var(--ink-soft)]">
                Selection is stored now; AI replies follow your configured language once the AI provider is connected.
              </p>
            </div>
          </div>
        </Card>

        <Card className="mb-4">
          <h2 className="font-semibold text-[var(--ice)]">Accessibility</h2>
          <div className="mt-3 space-y-2">
            {([
              ['reduced_motion', 'Reduced motion', 'Freezes all ambient animation immediately.'],
              ['high_contrast', 'Higher contrast', 'Strengthens text and border contrast.'],
              ['captions_enabled', 'Captions for voice content', 'Shows spoken content as text when supported.'],
            ] as const).map(([key, label, hint]) => (
              <label key={key} className="flex items-start justify-between gap-3 rounded-xl border px-3 py-2.5" style={{ borderColor: 'var(--line)' }}>
                <span>
                  <span className="block text-sm text-[var(--ink)]">{label}</span>
                  <span className="block text-xs text-[var(--ink-soft)]">{hint}</span>
                </span>
                <input
                  type="checkbox"
                  checked={profile[key]}
                  onChange={(e) => save({ [key]: e.target.checked })}
                  disabled={busy}
                  aria-label={label}
                />
              </label>
            ))}
          </div>
        </Card>

        <Card>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-semibold text-[var(--ice)]">Data controls</h2>
              <p className="mt-1 text-sm text-[var(--ink-soft)]">
                Conversation saving and long-term memory have their own switches, kept with their permissions.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Badge tone={profile.conversation_saving_enabled ? 'brand' : 'neutral'}>
                History saving {profile.conversation_saving_enabled ? 'on' : 'off'}
              </Badge>
              <Badge tone={profile.long_term_memory_enabled ? 'brand' : 'neutral'}>
                Long-term memory {profile.long_term_memory_enabled ? 'on' : 'off'}
              </Badge>
            </div>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button variant="secondary" disabled={busy} onClick={() => save({ conversation_saving_enabled: !profile.conversation_saving_enabled })}>
              {profile.conversation_saving_enabled ? 'Turn off history saving' : 'Turn on history saving'}
            </Button>
            <Button variant="secondary" disabled={busy} onClick={() => save({ long_term_memory_enabled: !profile.long_term_memory_enabled })}>
              {profile.long_term_memory_enabled ? 'Turn off long-term memory' : 'Turn on long-term memory'}
            </Button>
          </div>
          <p className="mt-2 text-xs text-[var(--ink-soft)]">
            Turning these off stops future saving; existing records stay under your control on the History and Memory screens.
          </p>
        </Card>
      </form>
    </div>
  );
}
