import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Card, PageHeader, Button, Badge } from '@/components/ui';
import { updateProfile } from '@/lib/api';
import { Check } from 'lucide-react';

const CHARACTERS = [
  {
    id: 'mitra' as const,
    name: 'MITRA',
    role: 'Primary companion',
    image: '/MITRA_TRACE_official_two_character_reference.png',
    crop: 'object-left',
    description:
      'The primary male-presenting AI companion of CulturaMind. Friendly, calm and curious.',
  },
  {
    id: 'mira' as const,
    name: 'MIRA',
    role: 'Secondary companion',
    image: '/mira-reference.png',
    crop: 'object-left',
    description:
      'The optional female-presenting AI companion. Equally fictional, equally clear about being AI.',
  },
];

export default function Characters() {
  const { profile, refreshProfile } = useAuth();
  const [saved, setSaved] = useState<string | null>(null);
  const [reducedMotion, setReducedMotion] = useState(profile?.reduced_motion ?? false);

  const current = profile?.character_id ?? 'mitra';

  async function select(id: 'mitra' | 'mira' | 'none') {
    setSaved(id);
    await updateProfile({ character_id: id, reduced_motion: reducedMotion });
    await refreshProfile();
  }

  return (
    <div>
      <PageHeader
        title="Character Selection"
        subtitle="Choose your companion. Both characters are fictional AI identities, clearly labelled as AI everywhere in the app."
      />
      <div className="grid gap-4 sm:grid-cols-2">
        {CHARACTERS.map((c) => (
          <Card key={c.id} className={current === c.id ? 'ring-2 ring-[var(--brand)]' : ''}>
            <div className="mb-3 overflow-hidden rounded-xl" style={{ background: 'var(--brand-soft)' }}>
              <img
                src={c.image}
                alt={`${c.name} — fictional AI character reference`}
                className={`h-48 w-full object-cover ${c.id === 'mitra' ? 'object-[15%_center]' : 'object-cover'}`}
                style={{ objectPosition: c.id === 'mitra' ? '15% center' : 'center' }}
              />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-bold">{c.name}</p>
                <p className="text-xs text-[var(--ink-soft)]">{c.role}</p>
              </div>
              {current === c.id && <Badge tone="brand">Selected</Badge>}
            </div>
            <p className="mt-2 text-sm text-[var(--ink-soft)]">{c.description}</p>
            <Button
              className="mt-3"
              variant={current === c.id ? 'secondary' : 'primary'}
              onClick={() => select(c.id)}
            >
              {current === c.id ? <Check size={16} aria-hidden /> : null}
              {current === c.id ? 'Selected' : `Select ${c.name}`}
            </Button>
          </Card>
        ))}
        <Card>
          <p className="font-bold">No-character mode</p>
          <p className="mt-2 text-sm text-[var(--ink-soft)]">
            Use CulturaMind without a visual companion. All conversation and wellbeing features work the same.
          </p>
          <Button
            className="mt-3"
            variant={current === 'none' ? 'secondary' : 'ghost'}
            onClick={() => select('none')}
          >
            Use no character
          </Button>
        </Card>
      </div>
      <Card className="mt-6">
        <p className="font-semibold">Appearance states</p>
        <p className="mt-1 text-sm text-[var(--ink-soft)]">
          Your companion shows restrained states — listening, speaking, thinking and disconnected — and never implies
          it has human feelings.
        </p>
        <label className="mt-3 flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={reducedMotion}
            onChange={(e) => setReducedMotion(e.target.checked)}
          />
          Prefer reduced-motion visuals (static portrait instead of animation)
        </label>
        <Button className="mt-3" variant="secondary" onClick={() => select(current as 'mitra' | 'mira' | 'none')}>
          Save appearance preference
        </Button>
        {saved && <p className="mt-2 text-xs text-[var(--brand)]">Preference saved.</p>}
      </Card>
    </div>
  );
}
