export const kes = (n: number) => `KES ${Math.round(n).toLocaleString('en-KE')}`;
export const num = (n: number) => Math.round(n).toLocaleString('en-KE');

export const isKgUnit = (unit: string) => unit.startsWith('kg');

export const lineEstimate = (it: { unitPrice: number; qty: number; unit: string; avgKg: number | null }) =>
  isKgUnit(it.unit) ? Math.round(it.unitPrice * (it.avgKg ?? 0) * it.qty) : Math.round(it.unitPrice * it.qty);

export const unitEstimate = (l: { price: number; unit: string; avgKg: number | null }) =>
  isKgUnit(l.unit) ? Math.round(l.price * (l.avgKg ?? 0)) : Math.round(l.price);

export const soldLabel = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1).replace('.0', '')}k+` : `${n}+`);

export const cx = (...parts: Array<string | false | null | undefined>) => parts.filter(Boolean).join(' ');

export function timeAgo(iso: string) {
  const t = new Date(iso).getTime();
  if (!Number.isFinite(t)) return '';
  const mins = Math.max(0, Math.floor((Date.now() - t) / 60000));
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return days === 1 ? 'yesterday' : `${days}d ago`;
}

export function formatReady(dateStr: string) {
  const d = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(d.getTime())) return dateStr;
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${d.getDate()} ${months[d.getMonth()]}`;
}

export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const res = String(reader.result || '');
      resolve(res.includes(',') ? res.split(',')[1] : res);
    };
    reader.onerror = () => reject(new Error('Could not read that file.'));
    reader.readAsDataURL(file);
  });
}

export function orderTitle(o: { items: Array<{ title: string; qty: number }> }) {
  if (!o.items.length) return 'Order';
  const first = o.items[0];
  return o.items.length === 1 ? `${first.title} — x${first.qty}` : `${first.title} + ${o.items.length - 1} more item(s)`;
}

export function orderQty(o: { items: Array<{ qty: number }> }) {
  return o.items.reduce((a, it) => a + (it.qty || 0), 0);
}
