import { useEffect, useRef, useState } from 'react';
import type { Book, Shelf } from '../types';
import { pluralBooks } from '../utils';
import Cover from './Cover';

interface Props {
  shelf: Shelf | null;
  books: Book[];
  canDelete: boolean;
  onOpenBook: (book: Book) => void;
  onRename: (name: string) => void;
  onDeleteShelf: () => void;
  onAddBook: () => void;
}

const pencilIcon = (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M17 3a2.8 2.8 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
  </svg>
);

export default function ShelfDetail({
  shelf,
  books,
  canDelete,
  onOpenBook,
  onRename,
  onDeleteShelf,
  onAddBook,
}: Props) {
  const [renaming, setRenaming] = useState(false);
  const [draft, setDraft] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setRenaming(false);
    setConfirmDelete(false);
  }, [shelf?.id]);

  useEffect(() => {
    if (renaming) inputRef.current?.focus();
  }, [renaming]);

  if (!shelf) {
    return (
      <div className="shelf" data-shelf-id="">
        <p className="empty-shelf">Nie masz jeszcze żadnego regału. Dodaj pierwszy regał przyciskiem obok.</p>
      </div>
    );
  }

  const commitRename = () => {
    setRenaming(false);
    const name = draft.trim();
    if (name && name !== shelf.name) onRename(name);
  };

  return (
    <div className="shelf" data-shelf-id={shelf.id} id="shelf-detail">
      <div className="shelf-head">
        {renaming ? (
          <input
            ref={inputRef}
            className="rename-input"
            type="text"
            value={draft}
            autoComplete="off"
            aria-label="Nowa nazwa regału"
            onChange={(e) => setDraft(e.target.value)}
            onBlur={commitRename}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                (e.target as HTMLInputElement).blur();
              }
              if (e.key === 'Escape') {
                e.preventDefault();
                setRenaming(false);
              }
            }}
          />
        ) : (
          <h2 className="shelf-title detail-title">
            <span className="shelf-title-text">{shelf.name}</span>
            <button
              className="icon-btn name-pencil shelf-edit"
              type="button"
              aria-label="Zmień nazwę regału"
              title="Zmień nazwę"
              onClick={() => {
                setDraft(shelf.name);
                setRenaming(true);
              }}
            >
              {pencilIcon}
            </button>
          </h2>
        )}
        <span className="shelf-count">
          {books.length} {pluralBooks(books.length)}
        </span>
      </div>

      <div className="shelf-body">
        {books.length === 0 ? (
          <p className="empty-shelf">Ten regał jest pusty. Dodaj książkę przyciskiem poniżej.</p>
        ) : (
          <div className="grid" id="book-grid">
            {books.map((book) => (
              <article
                key={book.id}
                className="book draggable"
                data-book-id={book.id}
                role="button"
                tabIndex={0}
                aria-label={`Otwórz kartę: ${book.title}`}
                onClick={(e) => {
                  const w = window as unknown as { __justDraggedBookId?: string };
                  if (w.__justDraggedBookId === book.id) return;
                  onOpenBook(book);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onOpenBook(book);
                  }
                }}
              >
                <span className="cover-box">
                  <Cover book={book} />
                </span>
                {book.status === 'reading' ? <span className="bookmark" aria-hidden="true" /> : null}
                {book.status === 'read' ? <span className="stamp">Przeczytane</span> : null}
                <span className="b-title">{book.title}</span>
                <span className="b-author">{book.author}</span>
              </article>
            ))}
          </div>
        )}
        <span className="plank" aria-hidden="true" />
        <span className="plank-shadow" aria-hidden="true" />
      </div>

      <div className="shelf-actions">
        <button className="btn btn-primary" type="button" onClick={onAddBook}>
          + Dodaj książkę
        </button>
        {canDelete ? (
          confirmDelete ? (
            <span className="confirm" role="alert">
              <p>Usunąć pusty regał „{shelf.name}”?</p>
              <button className="btn btn-danger" type="button" onClick={onDeleteShelf}>
                Tak, usuń regał
              </button>
              <button className="btn" type="button" onClick={() => setConfirmDelete(false)}>
                Anuluj
              </button>
            </span>
          ) : (
            <button className="btn btn-danger" type="button" onClick={() => setConfirmDelete(true)}>
              Usuń regał
            </button>
          )
        ) : null}
      </div>
    </div>
  );
}
