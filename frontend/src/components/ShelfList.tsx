import { useMemo } from 'react';
import type { Book, Shelf } from '../types';
import { pluralBooks } from '../utils';

interface Props {
  shelves: Shelf[];
  books: Book[];
  activeShelfId: string | null;
  dropShelfId: string | null;
  onSelect: (id: string) => void;
  onAddShelf: () => void;
}

const SPINE_COLORS = ['#2e4a3a', '#7a3b2e', '#3a4a6b', '#6b5636', '#4a2e4a', '#5b3a29', '#33524f'];

function idHash(id: string): number {
  const s = String(id || '');
  let n = 0;
  for (let i = 0; i < s.length; i++) n = (n * 31 + s.charCodeAt(i)) >>> 0;
  return n;
}

function spineStyle(book: Book, idx: number): React.CSSProperties {
  const r = idHash(book.id);
  const height = 42 + (r % 5) * 4 + ((r >> 3) % 3) * 2;
  let width = 11;
  if (book.pages && book.pages > 0) {
    let pt = (book.pages - 50) / 650;
    if (pt < 0) pt = 0;
    if (pt > 1) pt = 1;
    width = Math.round(7 + pt * 8);
  }
  return {
    height: `${height}px`,
    width: `${width}px`,
    background: SPINE_COLORS[(idx + (r % 3)) % SPINE_COLORS.length],
  };
}

export default function ShelfList({ shelves, books, activeShelfId, dropShelfId, onSelect, onAddShelf }: Props) {
  const byShelf = useMemo(() => {
    const map = new Map<string, Book[]>();
    shelves.forEach((s) => map.set(s.id, []));
    books.forEach((b) => {
      const arr = map.get(b.shelfId);
      if (arr) arr.push(b);
    });
    return map;
  }, [shelves, books]);

  return (
    <div>
      <div className="layout-nav-wrap">
        <div className="layout-nav" id="shelf-nav">
          {shelves.map((shelf) => {
            const list = byShelf.get(shelf.id) ?? [];
            const isActive = shelf.id === activeShelfId;
            return (
              <div
                key={shelf.id}
                data-shelf-id={shelf.id}
                data-active={isActive ? 'true' : undefined}
                className={`shelf-card${isActive ? ' active' : ''}${dropShelfId === shelf.id ? ' drop-hover' : ''}`}
                role="button"
                tabIndex={0}
                aria-current={isActive ? "true" : undefined}
                aria-pressed={isActive}
                aria-label={`Regał ${shelf.name}, ${list.length} ${pluralBooks(list.length)}`}
                onClick={() => onSelect(shelf.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelect(shelf.id);
                  }
                }}
              >
                <span className="shelf-card-head">
                  <span className="shelf-card-name">{shelf.name}</span>
                  <span className="shelf-card-count">{list.length}</span>
                </span>
                <span className="preview-strip">
                  {list.length === 0 ? (
                    <span className="preview-empty">Pusty regał</span>
                  ) : (
                    <>
                      {list.slice(0, 24).map((book, idx) => (
                        <span
                          key={book.id}
                          className="spine"
                          title={`${book.title} — ${book.author ?? ''}`}
                          aria-hidden="true"
                          style={spineStyle(book, idx)}
                        >
                          <span className="spine-band" />
                          {book.status === 'reading' ? <span className="spine-bookmark" /> : null}
                        </span>
                      ))}
                      {list.length > 24 ? <span className="preview-more">+{list.length - 24}</span> : null}
                    </>
                  )}
                  <span className="drop-slot" aria-hidden="true" />
                </span>
                <span className="preview-plank" aria-hidden="true" />
                <span className="preview-plank-shadow" aria-hidden="true" />
              </div>
            );
          })}
          <button className="text-link add-shelf-under btn add-shelf-btn" type="button" id="add-shelf-btn" onClick={onAddShelf}>
            + Nowy regał
          </button>
        </div>
      </div>
    </div>
  );
}
