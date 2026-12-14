import type { Book } from './types';

export function polishDate(iso: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso.slice(0, 10);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()}`;
}

export function pluralBooks(n: number): string {
  if (n === 1) return 'książka';
  const d = n % 10;
  const h = n % 100;
  if (d >= 2 && d <= 4 && (h < 12 || h > 14)) return 'książki';
  return 'książek';
}

export function clampProgress(book: Pick<Book, 'pages'>, value: number): number {
  const v = Math.floor(Number(value) || 0);
  if (v < 0) return 0;
  if (book.pages && v > book.pages) return book.pages;
  return v;
}

export function userNameFromEmail(email: string): string {
  return email.split('@')[0] || email;
}
