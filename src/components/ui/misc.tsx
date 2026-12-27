import type { ReactNode } from 'react';
import { Star } from '@/components/brand/decor';
import { cn } from '@/lib/cn';

type BadgeTone = 'neutral' | 'new' | 'soldout' | 'sale' | 'warning' | 'active' | 'success' | 'danger';

const tones: Record<BadgeTone, string> = {
  neutral: 'bg-subtle text-ink',
  new: 'bg-forest text-white',
  soldout: 'bg-ink text-white',
  sale: 'bg-terra-soft text-terra-ink',
  warning: 'bg-terra-soft text-terra-ink',
  active: 'bg-pistachio text-ink',
  success: 'bg-sage-soft text-forest',
  danger: 'bg-danger text-white',
};

export function Badge({ tone = 'neutral', children, className }: { tone?: BadgeTone; children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex h-6 items-center rounded-sm px-2 text-xs font-medium leading-none whitespace-nowrap',
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

export function EmptyState({
  title,
  description,
  action,
  className,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('flex flex-col items-center gap-3 px-6 py-16 text-center', className)}>
      <Star className="size-5" />
      <p className="font-display text-2xl text-balance">{title}</p>
      {description && <p className="max-w-md text-muted">{description}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('animate-pulse rounded-md bg-subtle', className)} aria-hidden />;
}
