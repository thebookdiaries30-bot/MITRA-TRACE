import { useEffect, useState, type FormEvent } from 'react';
import { listDevices, addDevice, deleteDevice, addDeviceEvent } from '@/lib/api';
import { Card, PageHeader, Button, Input, Select, Label, EmptyState, Spinner, ErrorState, Badge, UnavailableNotice } from '@/components/ui';
import { Trash2, Plug } from 'lucide-react';
import type { Device } from '@/lib/types';

const TYPES: Device['device_type'][] = ['watch', 'phone', 'tablet', 'bp_monitor', 'speaker', 'other'];
const TYPE_LABELS: Record<Device['device_type'], string> = {
  watch: 'Watch / wearable', phone: 'Phone', tablet: 'Tablet',
  bp_monitor: 'Blood-pressure monitor', speaker: 'Smart speaker', other: 'Other',
};

export default function Devices() {
  const [items, setItems] = useState<Device[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [type, setType] = useState<Device['device_type']>('watch');
  const [model, setModel] = useState('');

  useEffect(() => {
    (async () => {
      try {
        setItems(await listDevices());
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Failed to load devices');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    try {
      const created = await addDevice({
        device_name: name, device_type: type, model: model || undefined,
        compatibility_status: 'unverified', supported_data_types: [],
      });
      await addDeviceEvent({ device_id: created.id, event_type: 'inventory_added', status: 'recorded' });
      setItems((prev) => [created, ...prev]);
      setName(''); setModel('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add device');
    }
  }

  async function onDelete(id: string) {
    try {
      await deleteDevice(id);
      setItems((prev) => prev.filter((d) => d.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to remove device');
    }
  }

  return (
    <div>
      <PageHeader
        title="Connected Services and Devices"
        subtitle="Keep an inventory of devices you may connect. Adding a device here records it only — no connection, pairing, or data access happens until genuine, credentialed integration exists."
      />
      <div className="mb-6">
        <UnavailableNotice
          feature="Live device pairing and health readings"
          reason="No device vendor integration is configured on this deployment. Blood-pressure values will read NOT SUPPORTED until a genuinely compatible, authorised device is connected. Nothing is estimated or simulated."
        />
      </div>
      {error && <div className="mb-4"><ErrorState message={error} /></div>}
      <Card className="mb-6">
        <form onSubmit={onSubmit} className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <Label>Device name</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} aria-label="Device name" />
            </div>
            <div>
              <Label>Type</Label>
              <Select value={type} onChange={(e) => setType(e.target.value as Device['device_type'])} aria-label="Device type">
                {TYPES.map((t) => <option key={t} value={t}>{TYPE_LABELS[t]}</option>)}
              </Select>
            </div>
            <div>
              <Label>Model (optional)</Label>
              <Input value={model} onChange={(e) => setModel(e.target.value)} aria-label="Device model" />
            </div>
          </div>
          <Button type="submit" disabled={!name.trim()}>
            <Plug size={16} aria-hidden /> Add to inventory
          </Button>
        </form>
      </Card>
      {loading ? (
        <Spinner />
      ) : items.length === 0 ? (
        <EmptyState title="No devices recorded" hint="An inventory entry does not grant any data access." />
      ) : (
        <ul className="space-y-3">
          {items.map((d) => (
            <li key={d.id}>
              <Card>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone="brand">{TYPE_LABELS[d.device_type]}</Badge>
                      <Badge>{d.compatibility_status === 'verified' ? 'Verified' : d.compatibility_status === 'unsupported' ? 'Unsupported' : 'Unverified'}</Badge>
                      <Badge>Not connected</Badge>
                    </div>
                    <p className="mt-2 text-sm">{d.device_name}{d.model ? ` — ${d.model}` : ''}</p>
                    <p className="mt-1 text-xs text-[var(--ink-soft)]">Recorded {new Date(d.created_at).toLocaleDateString()}</p>
                  </div>
                  <Button variant="ghost" aria-label="Remove device" onClick={() => onDelete(d.id)}>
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
