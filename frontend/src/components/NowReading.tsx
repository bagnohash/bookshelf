import { useState } from 'react';
import type { Book } from '../types';
import { clampProgress, pluralBooks } from '../utils';
import Cover from './Cover';

interface Props {
  books: Book[];
  onOpen: (book: Book) => void;
  onProgress: (book: Book, value: number) => void;
}

function NowTile({ book, onOpen, onProgress }: { book: Book; onOpen: () => void; onProgress: (v: number) => void }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');
  const total = book.pages ?? 0;
  const cur = clampProgress(book, book.progress);
  const pct = total ? Math.round((cur / total) * 100) : 0;

  const commit = () => {
    setEditing(false);
    const value = parseInt(draft, 10);
    if (!Number.isNaN(value)) onProgress(value);
  };

  return (
    <article className="now-card">
      <div className="now-top">
        <div className="cover-wrap">
          <Cover book={book} variant="now" />
          <span className="bookmark" aria-hidden="true" />
          <span className="now-plank" aria-hidden="true" />
        </div>
        <div className="now-head">
          <h3 className="now-title">{book.title}</h3>
          <p className="now-author">{book.author}</p>
        </div>
      </div>
      <div className="now-body">
        {total ? (
          <p className="now-progress-line">
            {editing ? (
              <input
                className="pages-edit"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                aria-label="Numer aktualnej strony"
                value={draft}
                autoFocus
                onFocus={(e) => e.target.select()}
                onChange={(e) => setDraft(e.target.value)}
                onBlur={commit}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    (e.target as HTMLInputElement).blur();
                  }
                  if (e.key === 'Escape') {
                    e.preventDefault();
                    setEditing(false);
                  }
                }}
              />
            ) : (
              <button
                type="button"
                className="now-now"
                title="Kliknij, aby wpisać stronę"
                aria-label={`Aktualna strona: ${cur}. Kliknij, aby zmienić.`}
                onClick={() => {
                  setDraft(String(cur));
                  setEditing(true);
                }}
              >
                {cur}
              </button>
            )}{' '}
            z {total}
          </p>
        ) : (
          <p className="now-progress-line">przeczytane strony: {cur}</p>
        )}
        <div
          className="now-bar"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={cur}
          aria-label="Postęp czytania"
        >
          <div className="now-bar-fill" style={{ width: `${pct}%` }} />
        </div>
        <p className="now-pct">{pct}% przeczytane</p>
        <button className="text-link now-open" type="button" onClick={onOpen}>
          Zobacz szczegóły
        </button>
      </div>
    </article>
  );
}

export default function NowReading({ books, onOpen, onProgress }: Props) {
  const [expanded, setExpanded] = useState(false);
  const reading = books.filter((b) => b.status === 'reading');
  const visible = expanded ? reading : reading.slice(0, 3);

  return (
    <section id="now-reading-wrap" aria-label="Teraz czytasz">
      <div className="section-head">
        <h2>Teraz czytasz</h2>
        <span className="count">{reading.length ? `${reading.length} ${pluralBooks(reading.length)}` : ''}</span>
      </div>
      <div id="now-reading">
        {reading.length === 0 ? (
          <p className="now-empty">
            Nie czytasz teraz żadnej książki. Wybierz książkę z półki i ustaw jej status na „Czytam”.
          </p>
        ) : (
          <>
            <div className="now-grid">
              {visible.map((book) => (
                <NowTile
                  key={book.id}
                  book={book}
                  onOpen={() => onOpen(book)}
                  onProgress={(v) => void onProgress(book, v)}
                />
              ))}
            </div>
            {reading.length > 3 ? (
              <div className="now-more-row">
                <button
                  className="btn"
                  type="button"
                  aria-expanded={expanded}
                  onClick={() => setExpanded((v) => !v)}
                >
                  {expanded ? 'Pokaż mniej' : `Pokaż pozostałe (${reading.length - 3})`}
                </button>
              </div>
            ) : null}
          </>
        )}
      </div>
    </section>
  );
}
