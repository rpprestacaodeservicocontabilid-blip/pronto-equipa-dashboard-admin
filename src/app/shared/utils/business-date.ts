const luandaCalendar = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Africa/Luanda', year: 'numeric', month: '2-digit', day: '2-digit',
});

export function luandaDateKey(date = new Date()): string {
  const parts = luandaCalendar.formatToParts(date);
  return ['year', 'month', 'day'].map(key => parts.find(part => part.type === key)?.value).join('-');
}

export function formatCivilDate(value: unknown): string {
  const date = typeof value === 'string' ? /^(\d{4})-(\d{2})-(\d{2})$/.exec(value) : null;
  return date ? date[3] + '/' + date[2] + '/' + date[1] : '—';
}
