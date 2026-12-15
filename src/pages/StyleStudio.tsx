import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { updateProfile } from '@/lib/api';
import { Card, PageHeader, Button, Input, Label, ErrorState, Badge, UnavailableNotice } from '@/components/ui';
import { Sparkles } from 'lucide-react';
import type { Profile } from '@/lib/types';

export default function StyleStudio() {
  const { profile, refreshProfile } = useAuth();
  const [accent, setAccent] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (profile?.accent_preference) setAccent(profile.accent_preference);
  }, [profile?.accent_preference]);

  async function save(patch: Partial<Profile>) {
    setBusy(true);
    setError(null);
    try {
      await updateProfile(patch);
      await refreshProfile();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save style preference');
    } finally {
      setBusy(false);
    }
  }

  if (!profile) return <ErrorState message="Profile not loaded yet. Please refresh the page." />;

  return (
    <div>
      <PageHeader
        title="Style Studio"
        subtitle="Personal accent details for your character. Garment colour changes require real outfit assets — this studio will never recolour a uniform and pretend it is a new outfit."
      />
      <div className="mb-6">
        <UnavailableNotice
          feature="Outfit and garment changes"
          reason="The approved character artwork has fixed navy-and-cyan uniforms. Swapping garment colours would misrepresent the official designs, so outfit changes are blocked until compatible assets are supplied. Accent personalisation below is genuine."
        />
      </div>
      {error && <div className="mb-4"><ErrorState message={error} /></div>}
      <Card className="mb-4">
        <h2 className="font-semibold text-[var(--ice)]">Accent preference</h2>
        <p className="mt-1 text-sm text-[var(--ink-soft)]">
          A short style note (for example, "cyan thread on the sleeve") stored with your profile. It describes your
          preference and is applied only when compatible assets exist.
        </p>
        <div className="mt-3 flex flex-wrap items-end gap-3">
          <div className="min-w-0 flex-1">
            <Label>Your accent note</Label>
            <Input value={accent} onChange={(e) => setAccent(e.target.value)} maxLength={80} aria-label="Accent preference" />
          </div>
          <Button disabled={busy || accent === (profile.accent_preference ?? '')} onClick={() => save({ accent_preference: accent.trim() || null })}>
            <Sparkles size={16} aria-hidden /> Save accent
          </Button>
        </div>
        {profile.accent_preference && (
          <p className="mt-2 text-xs text-[var(--ink-soft)]">Saved accent: {profile.accent_preference}</p>
        )}
      </Card>
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-semibold text-[var(--ice)]">Character artwork</h2>
            <p className="mt-1 text-sm text-[var(--ink-soft)]">Official MITRA and MIRA references with their standard uniforms.</p>
          </div>
          <Badge tone="brand">Official designs preserved</Badge>
        </div>
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border p-3 text-center" style={{ borderColor: 'var(--line)' }}>
            <img src="/MITRA_TRACE_official_two_character_reference.png" alt="MITRA and MIRA official character reference" className="mx-auto max-h-48 rounded-xl object-contain" />
            <p className="mt-2 text-xs text-[var(--ink-soft)]">MITRA and MIRA — official reference</p>
          </div>
          <div className="rounded-2xl border p-3 text-center" style={{ borderColor: 'var(--line)' }}>
            <img src="/mira-reference.png" alt="MIRA character reference" className="mx-auto max-h-48 rounded-xl object-contain" />
            <p className="mt-2 text-xs text-[var(--ink-soft)]">MIRA — official reference</p>
          </div>
        </div>
      </Card>
    </div>
  );
}
