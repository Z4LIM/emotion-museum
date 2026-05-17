import { LucideIcon } from 'lucide-react';
import { Card } from '../ui';

interface DataSummaryCardProps {
  title: string;
  value: string;
  description: string;
  icon: LucideIcon;
}

export function DataSummaryCard({ title, value, description, icon: Icon }: DataSummaryCardProps) {
  return (
    <Card variant="glass" className="h-full border border-white/45 p-5 md:p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="mt-3 text-3xl font-semibold text-gray-800 md:text-4xl">{value}</p>
        </div>
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary-100/80 text-primary-600">
          <Icon className="h-6 w-6" />
        </div>
      </div>
      <p className="mt-4 text-sm leading-7 text-gray-500">{description}</p>
    </Card>
  );
}
