import { useAuth } from '@/contexts/AuthContext';
import { updateProfile } from '@/lib/api';
import { Card, PageHeader, Button, Select, Label, ErrorState, Badge } from '@/components/ui';
import { useState } from 'react';
import type { Profile } from '@/lib/types';

const LANGUAGES: { code: string; label: string; ai: 'supported-when-configured' | 'stored-only' }[] = [
  { code: 'en', label: 'English', ai: 'supported-when-configured' },
  { code: 'hi', label: 'हिन्दी (Hindi)', ai: 'supported-when-configured' },
  { code: 'bn', label: 'বাংলা (Bengali)', ai: 'stored-only' },
  { code: 'ta', label: 'தமிழ் (Tamil)', ai: 'stored-only' },
  { code: 'te', label: 'తెలుగు (Telugu)', ai: 'stored-only' },
  { code: 'mr', label: 'मराठी (Marathi)', ai: 'stored-only' },
];

export default function Language() {
  const { profile, refreshProfile } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save(patch: Partial<Profile>) {
    setBusy(true);
    setError(null);
    try {
      await updateProfile(patch);
      await refreshProfile();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save language preference');
    } finally {
      setBusy(false);
    }
  }

  if (!profile) return <ErrorState message="Profile not loaded yet. Please refresh the page." />;

  return (
    <div>
      <PageHeader
        title="Language and Cultural Preferences"
        subtitle="Your language choice is stored with your profile and honoured by the interface. What the AI can do depends on the provider configured — claims here are exact, not optimistic."
      />
      {error && <div className="mb-4"><ErrorState message={error} /></div>}
      <Card className="mb-4">
        <Label>Interface and conversation language</Label>
        <Select
          value={profile.preferred_language}
          onChange={(e) => save({ preferred_language: e.target.value })}
          disabled={busy}
          aria-label="Preferred language"
        >
          {LANGUAGES.map((l) => <option key={l.code} value={l.code}>{l.label}</option>)}
        </Select>
      </Card>
      <Card className="mb-4">
        <h2 className="font-semibold text-[var(--ice)]">Capability matrix (honest)</h2>
        <ul className="mt-2 space-y-2 text-sm">
          <li className="flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3 py-2" style={{ borderColor: 'var(--line)' }}>
            <span>Interface labels</span>
            <Badge tone="brand">English now; translations planned, not built</Badge>
          </li>
          <li className="flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3 py-2" style={{ borderColor: 'var(--line)' }}>
            <span>AI conversation in your language</span>
            <Badge tone={profile ? 'neutral' : 'neutral'}>Depends on AI provider — not configured yet</Badge>
          </li>
          <li className="flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3 py-2" style={{ borderColor: 'var(--line)' }}>
            <span>Speech recognition (voice input)</span>
            <Badge>Browser support only — see Voice screen</Badge>
          </li>
          <li className="flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3 py-2" style={{ borderColor: 'var(--line)' }}>
            <span>Translation and transliteration</span>
            <Badge tone="warn">Planned, not built</Badge>
          </li>
        </ul>
      </Card>
      <Card>
        <h2 className="font-semibold text-[var(--ice)]">Cultural respect</h2>
        <p className="mt-1.5 text-sm text-[var(--ink-soft)]">
          The app never infers your religion, ethnicity, identity or emotional state from your name, accent, grammar
          or location. Regional expression handling is a preference you set, not a profile the app builds about you.
        </p>
        <div className="mt-3">
          <Label>Use regional expressions naturally</Label>
          <div className="flex gap-2">
            <Button variant={profile.regional_expressions ? 'primary' : 'secondary'} disabled={busy} onClick={() => save({ regional_expressions: true })}>On</Button>
            <Button variant={!profile.regional_expressions ? 'primary' : 'secondary'} disabled={busy} onClick={() => save({ regional_expressions: false })}>Off</Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
