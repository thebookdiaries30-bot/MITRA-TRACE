import { PageHeader, Card } from '@/components/ui';

export default function Placeholder({ title, area }: { title: string; area: string }) {
  return (
    <div>
      <PageHeader
        title={title}
        subtitle="This area is part of the approved MITRA–TRACE requirements and is not implemented yet."
      />
      <Card>
        <p className="text-sm">
          The {area} feature is planned in the feature register but has not been built in this
          version. Nothing on this screen pretends to work: no simulated data, no fake results.
          It will appear here in a following build stage, with its status recorded in
          FEATURE_REGISTER.csv.
        </p>
      </Card>
    </div>
  );
}
