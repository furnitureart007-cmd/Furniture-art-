export function formatPkr(amount: number): string {
  const rounded = Math.round(amount);
  return `PKR ${rounded.toLocaleString('en-PK')}`;
}

export function getEffectivePricePkr(pricePkr: number, discountPercent: number): number {
  if (!discountPercent || discountPercent <= 0) return pricePkr;
  return Math.round(pricePkr * (1 - discountPercent / 100));
}

export function calculateDeliveryFeePkr(subtotalPkr: number, city: string): number {
  if (subtotalPkr === 0) return 0;
  if (subtotalPkr >= 150000) return 0; // Complimentary white-glove delivery over PKR 150,000
  const normalized = city.trim().toLowerCase();
  if (normalized === 'jhang') return 2500;
  if (normalized === 'lahore' || normalized === 'faisalabad') return 3500;
  if (normalized === 'islamabad' || normalized === 'rawalpindi') return 5500;
  return 6500;
}

export function sanitizeId(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 96) || `item-${Date.now()}`;
}

export function formatFirestoreDate(val: unknown): string {
  if (!val) return 'Just now';
  if (typeof val === 'object' && val !== null && 'toDate' in val && typeof (val as { toDate: () => Date }).toDate === 'function') {
    return (val as { toDate: () => Date }).toDate().toLocaleDateString('en-PK', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  }
  if (val instanceof Date) {
    return val.toLocaleDateString('en-PK', { year: 'numeric', month: 'short', day: 'numeric' });
  }
  return String(val);
}

export const WHATSAPP_NUMBER = '923008459210';

export function normalizeWhatsAppNumber(raw?: string): string {
  if (!raw) return WHATSAPP_NUMBER;
  const digits = raw.replace(/\D+/g, '');
  if (!digits) return WHATSAPP_NUMBER;
  if (digits.startsWith('00')) return digits.slice(2);
  if (digits.startsWith('0') && digits.length >= 10) return `92${digits.slice(1)}`;
  return digits;
}

export function buildWhatsAppUrl(message: string, phone?: string): string {
  const num = normalizeWhatsAppNumber(phone);
  return `https://wa.me/${num}?text=${encodeURIComponent(message)}`;
}
