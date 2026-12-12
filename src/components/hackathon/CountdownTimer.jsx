import React, { useState, useEffect } from 'react';
import { getTimeRemaining } from '../../utils/helpers';
import { Clock } from 'lucide-react';

export default function CountdownTimer({ targetDate, label = "Registration Closes In" }) {
  const [timeLeft, setTimeLeft] = useState(() => getTimeRemaining(targetDate));

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(getTimeRemaining(targetDate));
    }, 1000);
    return () => clearInterval(timer);
  }, [targetDate]);

  if (timeLeft.isPast) {
    return (
      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-surface-secondary text-xs text-ink-muted border border-border-subtle">
        <Clock className="w-3.5 h-3.5 text-ink-muted" />
        <span>Event Concluded</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col sm:flex-row sm:items-center gap-2">
      {label && <span className="text-xs text-ink-secondary font-medium">{label}:</span>}
      <div className="flex items-center gap-1.5 font-mono text-xs">
        <div className="px-2 py-1 rounded bg-surface-warm border border-surface-warm-border text-ink-primary flex items-center gap-1">
          <span className="font-bold text-brand-500">{timeLeft.days}</span>
          <span className="text-[10px] text-ink-muted">d</span>
        </div>
        <span className="text-ink-muted">:</span>
        <div className="px-2 py-1 rounded bg-surface-warm border border-surface-warm-border text-ink-primary flex items-center gap-1">
          <span className="font-bold text-brand-500">{String(timeLeft.hours).padStart(2, '0')}</span>
          <span className="text-[10px] text-ink-muted">h</span>
        </div>
        <span className="text-ink-muted">:</span>
        <div className="px-2 py-1 rounded bg-surface-warm border border-surface-warm-border text-ink-primary flex items-center gap-1">
          <span className="font-bold text-brand-500">{String(timeLeft.minutes).padStart(2, '0')}</span>
          <span className="text-[10px] text-ink-muted">m</span>
        </div>
        <span className="text-ink-muted">:</span>
        <div className="px-2 py-1 rounded bg-surface-warm border border-surface-warm-border text-ink-primary flex items-center gap-1">
          <span className="font-bold text-brand-500">{String(timeLeft.seconds).padStart(2, '0')}</span>
          <span className="text-[10px] text-ink-muted">s</span>
        </div>
      </div>
    </div>
  );
}
