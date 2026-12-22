import { CURRENCY_OPTIONS, DEFAULT_PREFERENCES, SETTINGS_STORAGE_KEY } from './constants';

export function getPreferences() {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PREFERENCES };
    return { ...DEFAULT_PREFERENCES, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_PREFERENCES };
  }
}

export function savePreferences(prefs) {
  const merged = { ...getPreferences(), ...prefs };
  localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(merged));
  return merged;
}

export function formatCurrency(amount, currencyCode) {
  const prefs = getPreferences();
  const code = currencyCode || prefs.currency || 'USD';
  const match = CURRENCY_OPTIONS.find((item) => item.code === code) || CURRENCY_OPTIONS[0];
  const numeric = Number.isFinite(Number(amount)) ? Number(amount) : 0;

  return new Intl.NumberFormat(match.locale, {
    style: 'currency',
    currency: match.code,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(numeric);
}

export function formatDate(dateValue) {
  if (!dateValue) return '—';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(date);
}

export function toInputDate(dateValue) {
  if (!dateValue) return '';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().split('T')[0];
}

export function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
