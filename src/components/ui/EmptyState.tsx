import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';
import { Rantang } from '../common/Rantang';

export interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({ icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div className={cn('flex flex-col items-center px-6 py-10 text-center', className)}>
      <div className="mb-4 flex h-28 w-28 items-center justify-center rounded-full bg-rose-soft/70">
        {icon ?? <Rantang className="h-20 w-20" />}
      </div>
      <p className="font-editorial text-xl font-semibold text-ink text-balance">{title}</p>
      {description && (
        <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-muted">{description}</p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
