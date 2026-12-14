import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as booksApi from '../api/books';
import * as shelvesApi from '../api/shelves';
import { apiErrorMessage } from '../api/client';
import AddBookModal from '../components/AddBookModal';
import BookCard from '../components/BookCard';
import Header from '../components/Header';
import NowReading from '../components/NowReading';
import ShelfDetail from '../components/ShelfDetail';
import ShelfList from '../components/ShelfList';
import Toast from '../components/Toast';
import { useDragToShelf } from '../hooks/useDragToShelf';
import type { Book, Shelf, User } from '../types';
import type { UpdateBookInput } from '../api/books';

interface Props { user: User; onLogout: () => void; }

export default function ShelfPage({ user, onLogout }: Props) {
  const [shelves, setShelves] = useState<Shelf[]>([]);
  const [books, setBooks] = useState<Book[]>([]);
  const [activeShelfId, setActiveShelfId] = useState<string | null>(null);
  const [selectedBookId, setSelectedBookId] = useState<string | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [showHint, setShowHint] = useState(() => { try { return localStorage.getItem('bookshelf-drag-hint-seen') !== '1'; } catch { return true; } });

  const toastTimer = useRef<number>(0);
  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(''), 2400);
  }, []);

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const [s, b] = await Promise.all([shelvesApi.listShelves(), booksApi.listBooks()]);
      setShelves(s.data); setBooks(b.data);
      setActiveShelfId(prev => prev && s.data.some(x => x.id === prev) ? prev : (s.data[0]?.id ?? null));
    } catch (e) { setError(apiErrorMessage(e, 'Nie udało się wczytać półki. Odśwież stronę albo zaloguj się ponownie.')); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const activeShelf = shelves.find(s => s.id === activeShelfId) ?? null;
  const shelfBooks = useMemo(() => activeShelf ? books.filter(b => b.shelfId === activeShelf.id) : [], [books, activeShelf]);
  const selectedBook = books.find(b => b.id === selectedBookId) ?? null;

  const applyBook = (updated: Book) => setBooks(prev => prev.map(b => b.id === updated.id ? updated : b));

  const updateBook = useCallback(async (book: Book, patch: UpdateBookInput) => {
    const prev = books;
    // optimistic for progress/status UI consistency is handled by server response; keep simple server-first
    try { applyBook(await booksApi.updateBook(book.id, patch)); }
    catch (e) { setBooks(prev); showToast(apiErrorMessage(e, 'Nie udało się zapisać książki.')); }
  }, [books, showToast]);

  const handleMove = useCallback(async (bookId: string, shelfId: string) => {
    const book = books.find(b => b.id === bookId); if (!book || book.shelfId === shelfId) return;
    const prev = books;
    setBooks(prev.map(b => b.id === bookId ? { ...b, shelfId } : b));
    try { const updated = await booksApi.updateBook(bookId, { shelfId }); applyBook(updated); showToast(`Przeniesiono „${updated.title}”`); }
    catch (e) { setBooks(prev); showToast(apiErrorMessage(e, 'Nie udało się przenieść książki.')); }
  }, [books, showToast]);

  useDragToShelf(shelves, handleMove);

  const addShelf = async () => {
    try { const s = await shelvesApi.createShelf('Nowy regał'); setShelves(prev => [...prev, s]); setActiveShelfId(s.id); showToast('Dodano nowy regał'); }
    catch (e) { showToast(apiErrorMessage(e, 'Nie udało się dodać regału.')); }
  };

  const rename = async (name: string) => {
    if (!activeShelf) return;
    try { const s = await shelvesApi.renameShelf(activeShelf.id, name); setShelves(prev => prev.map(x => x.id === s.id ? s : x)); }
    catch (e) { showToast(apiErrorMessage(e, 'Nie udało się zmienić nazwy.')); }
  };

  const deleteShelf = async () => {
    if (!activeShelf) return;
    try { await shelvesApi.deleteShelf(activeShelf.id); const rest = shelves.filter(s => s.id !== activeShelf.id); setShelves(rest); setActiveShelfId(rest[0]?.id ?? null); showToast('Usunięto regał'); }
    catch (e) { showToast(apiErrorMessage(e, 'Regał nie jest pusty albo nie udało się go usunąć.')); }
  };

  const addBook = async (values: Parameters<typeof booksApi.createBook>[0]) => {
    try { const b = await booksApi.createBook(values); setBooks(prev => [...prev, b]); setActiveShelfId(b.shelfId); setShowAdd(false); showToast(`Dodano „${b.title}”`); }
    catch (e) { showToast(apiErrorMessage(e, 'Nie udało się dodać książki.')); }
  };

  const deleteBook = async (book: Book) => {
    try { await booksApi.deleteBook(book.id); setBooks(prev => prev.filter(b => b.id !== book.id)); setSelectedBookId(null); showToast(`Usunięto „${book.title}”`); }
    catch (e) { showToast(apiErrorMessage(e, 'Nie udało się usunąć książki.')); }
  };

  return (
    <>
      <Header user={user} onAddBook={() => setShowAdd(true)} onLogout={onLogout} />
      <main className="wrap">
        {loading ? <p style={{marginTop:24}}>Ładowanie półki…</p> : null}
        {error ? <p className="field-error" role="alert" style={{marginTop:16}}>{error} <button type="button" className="text-link" onClick={() => void load()}>Spróbuj ponownie</button></p> : null}
        {!loading && !error ? (
          <>
            <NowReading books={books} onOpen={(b) => setSelectedBookId(b.id)} onProgress={(b, v) => void updateBook(b, { progress: v })} />
            <section className="zone" aria-label="Moje regały">
              <div className="section-head">
                <h2>Moje regały</h2>
                <div className="spacer"><button className="btn btn-primary" type="button" onClick={() => setShowAdd(true)} disabled={shelves.length===0}>Dodaj książkę</button></div>
              </div>
              <div className="layout">
                <div>
                  <ShelfList shelves={shelves} books={books} activeShelfId={activeShelfId} dropShelfId={null} onSelect={setActiveShelfId} onAddShelf={addShelf} />
                </div>
                <section className="layout-detail" aria-live="polite">
                  <ShelfDetail shelf={activeShelf} books={shelfBooks} canDelete={!!activeShelf && shelfBooks.length===0} onOpenBook={(b)=>setSelectedBookId(b.id)} onRename={(n)=>void rename(n)} onDeleteShelf={()=>void deleteShelf()} onAddBook={()=>setShowAdd(true)} />
                  {showHint && books.length>0 ? <p className="drag-hint">Przeciągnij książkę na regał po lewej, aby ją tam przenieść. <button type="button" className="text-link" onClick={()=>{ try{localStorage.setItem('bookshelf-drag-hint-seen','1');}catch{} setShowHint(false);}}>Rozumiem</button></p> : null}
                </section>
              </div>
            </section>
          </>
        ) : null}
      </main>
      {selectedBook ? <BookCard book={selectedBook} shelves={shelves} onClose={()=>setSelectedBookId(null)} onUpdate={(b,p)=>void updateBook(b,p)} onDelete={(b)=>void deleteBook(b)} /> : null}
      {showAdd && shelves.length>0 ? <AddBookModal shelves={shelves} defaultShelfId={activeShelfId} onClose={()=>setShowAdd(false)} onSubmit={(v)=>void addBook(v)} /> : null}
      <Toast message={toast} />
    </>
  );
}
