export function formatCurrency(amount) {
  if (typeof amount !== 'number') return amount;
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0
  }).format(amount);
}

export function formatDate(dateString) {
  if (!dateString) return 'TBD';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return 'TBD';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
}

export function getTimeRemaining(targetDate) {
  const total = Date.parse(targetDate) - Date.now();
  if (!Number.isFinite(total) || total <= 0) {
    return { total: 0, days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true };
  }

  const seconds = Math.floor((total / 1000) % 60);
  const minutes = Math.floor((total / 1000 / 60) % 60);
  const hours = Math.floor((total / (1000 * 60 * 60)) % 24);
  const days = Math.floor(total / (1000 * 60 * 60 * 24));

  return {
    total,
    days,
    hours,
    minutes,
    seconds,
    isPast: false
  };
}

export function getDifficultyColor(difficulty) {
  switch (difficulty?.toLowerCase()) {
    case 'easy':
      return 'text-emerald-700 bg-emerald-50 border-emerald-200';
    case 'medium':
      return 'text-amber-700 bg-amber-50 border-amber-200';
    case 'hard':
      return 'text-rose-700 bg-rose-50 border-rose-200';
    case 'extreme':
      return 'text-purple-700 bg-purple-50 border-purple-200';
    default:
      return 'text-ink-secondary bg-surface-secondary border-border-subtle';
  }
}

export function getInitials(name = 'H') {
  return String(name)
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('') || 'H';
}
