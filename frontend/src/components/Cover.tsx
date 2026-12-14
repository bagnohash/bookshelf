import { useState } from 'react';
import type { Book } from '../types';

interface Props {
  book: Pick<Book, 'title' | 'coverUrl'>;
  variant?: 'now' | 'book' | 'card';
  className?: string;
}

export default function Cover({ book, variant = 'book', className }: Props) {
  const [failed, setFailed] = useState(false);

  // Matches prototype sizing: now-card covers are 64x96 (.no-cover too),
  // book grid uses .cover-fallback, library card uses .cover-fallback.big.
  const fallbackClass =
    className ??
    (variant === 'now' ? 'no-cover' : variant === 'card' ? 'cover-fallback big' : 'cover-fallback');

  if (!book.coverUrl || failed) {
    return <span className={fallbackClass}>{book.title}</span>;
  }
  return (
    <img
      src={book.coverUrl}
      alt=""
      loading="lazy"
      draggable={false}
      onError={() => setFailed(true)}
    />
  );
}
