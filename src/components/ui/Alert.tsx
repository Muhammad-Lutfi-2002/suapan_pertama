import type { HTMLAttributes, ReactNode } from 'react';
import { AlertTriangle, CheckCircle2, Info, XCircle } from 'lucide-react';
import { cn } from '../../lib/cn';

export type AlertTone = 'info' | 'success' | 'warning' | 'danger' | 'neutral';

const STYLES: Record<AlertTone, { box: string; icon: string; title: string }> = {
  info: { box: 'border-info/25 bg-info-soft', icon: 'text-info', title: 'text-info' },
  success: { box: 'border-leaf/25 bg-leaf-soft', icon: 'text-leaf', title: 'text-leaf-strong' },
  warning: {
    box: 'border-saffron/35 bg-saffron-soft',
    icon: 'text-saffron-strong',
    title: 'text-saffron-strong',
  },
  danger: { box: 'border-brick/25 bg-brick-soft', icon: 'text-brick', title: 'text-brick' },
  neutral: { box: 'border-line bg-tint-soft', icon: 'text-ink', title: 'text-ink' },
};

const ICONS = {
  info: Info,
  success: CheckCircle2,
  warning: AlertTriangle,
  danger: XCircle,
  neutral: Info,
} as const;

export interface AlertProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  tone?: AlertTone;
  title?: ReactNode;
  action?: ReactNode;
  icon?: ReactNode;
}

export function Alert({
  tone = 'info',
  title,
  action,
  icon,
  className,
  children,
  ...props
}: AlertProps) {
  const Icon = ICONS[tone];
  const style = STYLES[tone];
  return (
    <div
      role={tone === 'danger' ? 'alert' : 'status'}
      className={cn('flex items-start gap-3 rounded-xl border px-4 py-3.5', style.box, className)}
      {...props}
    >
      <span className={cn('mt-0.5 shrink-0', style.icon)} aria-hidden="true">
        {icon ?? <Icon className="h-5 w-5" />}
      </span>
      <div className="min-w-0 flex-1 text-sm leading-relaxed text-ink">
        {title && <p className={cn('font-bold', style.title)}>{title}</p>}
        {children && <div className={cn(title && 'mt-0.5 text-ink/90')}>{children}</div>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
