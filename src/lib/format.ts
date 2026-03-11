export function compactNumber(value: number): string {
  return new Intl.NumberFormat('en', {
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(value);
}

export function formatDate(value: string): string {
  return new Intl.DateTimeFormat('en', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(value));
}

export function formatRelativeDate(value: string): string {
  const now = Date.now();
  const then = new Date(value).getTime();
  const diffDays = Math.round((then - now) / (1000 * 60 * 60 * 24));
  const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });

  if (Math.abs(diffDays) < 1) {
    const diffHours = Math.round((then - now) / (1000 * 60 * 60));
    return rtf.format(diffHours, 'hour');
  }

  return rtf.format(diffDays, 'day');
}

export function formatRepoSize(sizeInKb: number): string {
  if (sizeInKb > 1024) {
    return `${(sizeInKb / 1024).toFixed(1)} MB`;
  }

  return `${sizeInKb} KB`;
}
