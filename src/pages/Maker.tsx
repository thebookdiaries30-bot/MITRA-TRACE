import { useEffect, useState } from 'react';
import { listConsents, listDevices, listEmergencyEvents } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { Card, PageHeader, EmptyState, Spinner, ErrorState, Badge, UnavailableNotice } from '@/components/ui';
import type { ConsentGrant, Device, EmergencyEvent } from '@/lib/types';

export default function Maker() {
  const { profile } = useAuth();
  const [consents, setConsents] = useState<ConsentGrant[]>([]);
  const [devices, setDevices] = useState<Device[]>([]);
  const [events, setEvents] = useState<EmergencyEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const [c, d, e] = await Promise.all([listConsents(), listDevices(), listEmergencyEvents()]);
        setConsents(c);
        setDevices(d);
        setEvents(e);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load console data');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const deviceCounts = devices.reduce<Record<string, number>>((acc, d) => {
    acc[d.device_type] = (acc[d.device_type] ?? 0) + 1;
    return acc;
  }, {});

  return (
    <div>
      <PageHeader
        title="Maker Console"
        subtitle="Technical health of your own installation. This screen shows only aggregate and configuration data — never other users' private content."
      />
      <div className="mb-6">
        <UnavailableNotice
          feature="Cross-user aggregate analytics with small-group suppression"
          reason="True maker analytics (registrations, active users, feature adoption across all users) require a protected maker role on the server. Until that role system is configured, this console deliberately shows only your own installation's data. Private chats, diaries, voice recordings, PHL entries and contact lists are not accessible here by design."
        />
      </div>
      {error && <div className="mb-4"><ErrorState message={error} /></div>}
      {loading ? (
        <Spinner />
      ) : (
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <Card>
              <p className="text-xs font-medium uppercase tracking-wider text-[var(--ink-soft)]">Devices in inventory</p>
              <p className="mt-1 text-3xl font-bold text-[var(--brand)]">{devices.length}</p>
            </Card>
            <Card>
              <p className="text-xs font-medium uppercase tracking-wider text-[var(--ink-soft)]">Consent purposes configured</p>
              <p className="mt-1 text-3xl font-bold text-[var(--brand)]">{consents.length}</p>
            </Card>
            <Card>
              <p className="text-xs font-medium uppercase tracking-wider text-[var(--ink-soft)]">Emergency events (all modes)</p>
              <p className="mt-1 text-3xl font-bold text-[var(--brand)]">{events.length}</p>
            </Card>
          </div>

          <Card>
            <h2 className="font-semibold text-[var(--ice)]">Device inventory by type</h2>
            {Object.keys(deviceCounts).length === 0 ? (
              <p className="mt-2 text-sm text-[var(--ink-soft)]">No devices recorded.</p>
            ) : (
              <ul className="mt-2 space-y-1.5">
                {Object.entries(deviceCounts).map(([type, count]) => (
                  <li key={type} className="flex items-center justify-between rounded-xl border px-3 py-2 text-sm" style={{ borderColor: 'var(--line)' }}>
                    <span>{type}</span>
                    <Badge>{count}</Badge>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card>
            <h2 className="font-semibold text-[var(--ice)]">Consent ledger</h2>
            {consents.length === 0 ? (
              <p className="mt-2 text-sm text-[var(--ink-soft)]">No consent grants recorded yet.</p>
            ) : (
              <ul className="mt-2 space-y-1.5">
                {consents.map((c) => (
                  <li key={c.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3 py-2 text-sm" style={{ borderColor: 'var(--line)' }}>
                    <span>{c.purpose} · {c.data_type}</span>
                    <Badge tone={c.granted ? 'brand' : 'neutral'}>{c.granted ? 'granted' : 'revoked'}</Badge>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card>
            <h2 className="font-semibold text-[var(--ice)]">Role and privacy boundaries</h2>
            <ul className="mt-2 space-y-1.5 text-sm text-[var(--ink-soft)]">
              <li>Signed-in account: {profile ? 'authenticated (user role)' : 'unauthenticated'}</li>
              <li>Maker role system: planned, not built — this console shows your own installation only</li>
              <li>Private content (chats, diary, PHL, contacts): never accessible from this console</li>
              <li>Small-group suppression (threshold 5): designed; enforceable once server-side maker analytics exist</li>
            </ul>
          </Card>

          {devices.length === 0 && consents.length === 0 && events.length === 0 && (
            <EmptyState title="Nothing to summarise yet" hint="Counts appear as the installation is used." />
          )}
        </div>
      )}
    </div>
  );
}
