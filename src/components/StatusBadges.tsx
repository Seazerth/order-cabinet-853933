import { PAYMENT_META, PROCESSING_BADGES } from '../lib/statuses';
import type { PaymentStatus, ProcessingStatus } from '../types/order';

interface ProcessingBadgeProps {
  status: ProcessingStatus;
  compact?: boolean;
}

export function ProcessingBadge({ status, compact = false }: ProcessingBadgeProps) {
  const meta = PROCESSING_BADGES[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-medium whitespace-nowrap ${
        compact ? 'px-2.5 py-0.5 text-xs' : 'px-3 py-1 text-xs sm:text-[13px]'
      } ${meta.tone.bg} ${meta.tone.text} ${meta.tone.border}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${meta.tone.dot}`} />
      <span>{meta.label}</span>
    </span>
  );
}

interface PaymentBadgeProps {
  status: PaymentStatus;
  compact?: boolean;
}

export function PaymentBadge({ status, compact = false }: PaymentBadgeProps) {
  const meta = PAYMENT_META[status];
  return (
    <span
      title={meta.shortHint}
      className={`inline-flex items-center gap-1.5 rounded-full border font-medium whitespace-nowrap ${
        compact ? 'px-2.5 py-0.5 text-xs' : 'px-3 py-1 text-xs sm:text-[13px]'
      } ${meta.tone.bg} ${meta.tone.text} ${meta.tone.border}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${meta.tone.dot}`} />
      <span>{meta.label}</span>
    </span>
  );
}
