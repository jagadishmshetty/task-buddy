import { cn } from '../lib/utils';
import { Priority } from '../types';

interface PriorityBadgeProps {
  priority: Priority;
  className?: string;
}

export function PriorityBadge({ priority, className }: PriorityBadgeProps) {
  const colors = {
    high: 'bg-red-100 text-red-700 border-red-200',
    medium: 'bg-amber-100 text-amber-700 border-amber-200',
    low: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  };

  return (
    <span className={cn(
      'px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider border',
      colors[priority],
      className
    )}>
      {priority}
    </span>
  );
}
