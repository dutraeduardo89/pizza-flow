const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const clockFormat = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' });

export const money = value => currency.format(Number.isFinite(value) ? value : 0);

export const minutesSince = (createdAt, now = Date.now()) =>
  Math.max(0, Math.floor((now - Number(createdAt || now)) / 60000));

export function formatPhone(value) {
  const digits = String(value || '').replace(/\D/g, '');
  if (digits.length === 11) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
  }
  if (digits.length === 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return String(value || '');
}

export function formatTime(timestamp) {
  const numeric = Number(timestamp);
  if (!Number.isFinite(numeric) || numeric <= 0) return '--:--';
  return clockFormat.format(new Date(numeric));
}
