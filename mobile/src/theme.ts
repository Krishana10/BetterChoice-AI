export const theme = {
  bg: '#F3F6F4',
  card: '#FFFFFF',
  ink: '#10231C',
  muted: '#5C7268',
  line: '#E2EBE6',
  primary: '#0F6E56',
  primaryDark: '#0A4A3A',
  mint: '#E5F5EF',
  gold: '#B8860B',
  danger: '#B42318',
  shadow: '#10231C',
};

export function money(value?: number | null, currency = 'INR') {
  if (value == null || Number.isNaN(value)) return '—';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(value);
}
