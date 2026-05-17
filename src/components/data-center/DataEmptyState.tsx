import { LucideIcon } from 'lucide-react';

interface DataEmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  helper?: string;
}

export function DataEmptyState({
  icon: Icon,
  title,
  description,
  helper,
}: DataEmptyStateProps) {
  return (
    <div className="rounded-[30px] border border-dashed border-white/70 bg-white/45 px-6 py-10 text-center backdrop-blur-xl md:px-10 md:py-14">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary-100/80 text-primary-600">
        <Icon className="h-8 w-8" />
      </div>
      <h3 className="mt-5 text-xl font-semibold text-gray-800">{title}</h3>
      <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-gray-500">{description}</p>
      {helper ? (
        <p className="mx-auto mt-4 max-w-xl rounded-full border border-white/70 bg-white/70 px-4 py-2 text-xs text-gray-500">
          {helper}
        </p>
      ) : null}
    </div>
  );
}
