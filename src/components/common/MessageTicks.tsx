import React from 'react';
import { Check, CheckCheck } from 'lucide-react';
import type { MessageDeliveryStatus } from '../../types/connecta';

interface MessageTicksProps {
  status: MessageDeliveryStatus;
  onTealBubble?: boolean;
  className?: string;
}

export function MessageTicks({
  status,
  onTealBubble = false,
  className = '',
}: MessageTicksProps) {
  if (status === 'sent') {
    return (
      <Check
        aria-label="Sent"
        className={`w-3.5 h-3.5 shrink-0 ${
          onTealBubble ? 'text-white/75' : 'text-slate-400 dark:text-slate-500'
        } ${className}`}
      />
    );
  }

  if (status === 'delivered') {
    return (
      <CheckCheck
        aria-label="Delivered"
        className={`w-3.5 h-3.5 shrink-0 ${
          onTealBubble ? 'text-white/80' : 'text-slate-400 dark:text-slate-500'
        } ${className}`}
      />
    );
  }

  return (
    <CheckCheck
      aria-label="Seen"
      className={`w-3.5 h-3.5 shrink-0 ${
        onTealBubble ? 'text-[#CCFBF1]' : 'text-[#16A6A1]'
      } ${className}`}
    />
  );
}
