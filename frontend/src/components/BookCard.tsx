import { useEffect, useRef, useState } from 'react';
import type { Book, BookStatus, Shelf } from '../types';
import { clampProgress, polishDate } from '../utils';
import Cover from './Cover';

interface Props {
  book: Book | null;
  shelves: Shelf[];
  onClose: () => void;
  onUpdate: (book: Book, patch: { status?: BookStatus; progress?: number; rating?: number | null; shelfId?: string }) => void;
  onDelete: (book: Book) => void;
}

const STATUS_LABELS: Record<BookStatus, string> = {
  want_to_read: 'Chcę przeczytać',
  reading: 'Czytam',
  read: 'Przeczytane',
};

function starPath() {
  return (
    <path d="M12 2.6l2.9 6.1 6.7.8-4.9 4.6 1.3 6.6L12 17.5l-6 3.2 1.3-6.6L2.4 9.5l6.7-.8Z" />
  );
}

export default function BookCard({ book, shelves, onClose, onUpdate, onDelete }: Props) {
  const [editingPages, setEditingPages] = useState(false);
  const [draft, setDraft] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const panelRef = useRef<HTMLElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);

  useEffect(() => {
    if (!book) return;
    setEditingPages(false);
    setConfirmDelete(false);
    if (!wasOpen.current) closeRef.current?.focus({ preventScroll: true });
    wasOpen.current = true;
  }, [book?.id]);

  useEffect(() => {
    if (!book) {
      wasOpen.current = false;
      return;
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [book, onClose]);

  if (!book) return null;

  const total = book.pages ?? 0;
  const cur = clampProgress(book, book.progress);
  const pct = total ? Math.round((cur / total) * 100) : 0;
  const rating = book.rating ?? 0;

  const commitPages = () => {
    setEditingPages(false);
    const value = parseInt(draft, 10);
    if (!Number.isNaN(value)) onUpdate(book, { progress: value });
  };

  const meta: string[] = [];
  if (book.addedAt) meta.push(`Dodano: ${polishDate(book.addedAt)}`);
  if (book.status === 'read' && book.finishedAt) meta.push(`Ukończono: ${polishDate(book.finishedAt)}`);

  return (
    <>
      <div className="scrim open" data-testid="book-scrim" onClick={onClose} />
      <aside
        ref={panelRef}
        className="panel open"
        id="panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="panel-title"
        tabIndex={-1}
      >
        <div className="panel-top">
          <button
            ref={closeRef}
            className="close-btn"
            type="button"
            aria-label="Zamknij szczegóły"
            onClick={onClose}
          >
            ✕
          </button>
        </div>

        <div className="head">
          <div id="panel-cover">
            <Cover book={book} variant="card" />
          </div>
          <div>
            <h2 id="panel-title">{book.title}</h2>
            <p className="author">{book.author || 'Autor nieznany'}</p>
            <p className="pages-total">{total ? `${total} stron` : 'Brak liczby stron'}</p>
          </div>
        </div>

        <div className="status-row" role="group" aria-label="Status książki">
          {(Object.keys(STATUS_LABELS) as BookStatus[]).map((status) => (
            <button
              key={status}
              type="button"
              className="status-btn"
              data-status={status}
              aria-pressed={book.status === status}
              onClick={() => onUpdate(book, { status })}
            >
              {STATUS_LABELS[status]}
            </button>
          ))}
        </div>

        <div className="progress-row" id="progress-row">
          <p className="progress-label">
            <span>Strona</span>{' '}
            {editingPages ? (
              <input
                className="pages-edit"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                aria-label="Numer aktualnej strony"
                value={draft}
                ref={(el) => {
                  if (el) {
                    el.focus({ preventScroll: true });
                    el.select();
                  }
                }}
                onChange={(e) => setDraft(e.target.value)}
                onBlur={commitPages}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    (e.target as HTMLInputElement).blur();
                  }
                  if (e.key === 'Escape') {
                    e.preventDefault();
                    setEditingPages(false);
                  }
                }}
              />
            ) : (
              <button
                type="button"
                className="pages-now"
                title="Kliknij, aby wpisać numer strony"
                aria-label="Aktualna strona — kliknij, aby wpisać numer"
                onClick={() => {
                  setDraft(String(cur));
                  setEditingPages(true);
                }}
              >
                {cur}
              </button>
            )}{' '}
            <span id="pages-of">{total ? `z ${total}` : 'z —'}</span>
          </p>
          <div className="slider-wrap">
            <input
              type="range"
              className="progress-slider"
              min={0}
              max={total}
              step={1}
              value={cur}
              disabled={!total}
              aria-label="Przeczytane strony"
              aria-valuetext={total ? `${cur} z ${total}` : 'brak liczby stron'}
              style={{ ['--fill' as string]: `${pct}%` } as React.CSSProperties}
              onChange={(e) => onUpdate(book, { progress: Number(e.target.value) })}
            />
          </div>
          {!total ? (
            <p className="progress-note" id="progress-note">
              Brak liczby stron, więc nie da się ustawić postępu.
            </p>
          ) : null}
        </div>

        <div className="rating-row">
          <span className="rating-label" id="rating-label">
            Ocena
          </span>
          <span className="stars" role="radiogroup" aria-labelledby="rating-label" id="rating-stars">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                className={`star-btn${n <= rating ? ' filled' : ''}`}
                role="radio"
                aria-checked={rating === n}
                aria-label={`${n}/5`}
                tabIndex={n === (rating || 1) ? 0 : -1}
                onClick={() => onUpdate(book, { rating: rating === n ? null : n })}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                  {starPath()}
                </svg>
              </button>
            ))}
          </span>
          <span className="rating-note" id="rating-note">
            {rating ? `${rating}/5` : 'Bez oceny'}
          </span>
        </div>

        <div className="fields">
          <div className="field">
            <label htmlFor="shelf-select">Regał</label>
            <select
              id="shelf-select"
              value={book.shelfId}
              onChange={(e) => onUpdate(book, { shelfId: e.target.value })}
            >
              {shelves.map((shelf) => (
                <option key={shelf.id} value={shelf.id}>
                  {shelf.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {meta.length ? (
          <div className="meta" id="panel-meta">
            {meta.map((m) => (
              <p key={m}>{m}</p>
            ))}
          </div>
        ) : null}

        <div className="danger-zone">
          {confirmDelete ? (
            <div className="confirm" id="confirm-row">
              <p>Usunąć tę książkę?</p>
              <button className="btn btn-danger" type="button" onClick={() => onDelete(book)}>
                Usuń
              </button>
              <button className="btn" type="button" onClick={() => setConfirmDelete(false)}>
                Anuluj
              </button>
            </div>
          ) : (
            <button className="btn btn-danger" id="remove-btn" type="button" onClick={() => setConfirmDelete(true)}>
              Usuń z półki
            </button>
          )}
        </div>
      </aside>
    </>
  );
}
