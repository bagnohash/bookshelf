import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { bookSchema, type BookValues } from '../schemas';
import type { Shelf } from '../types';

interface Props {
  shelves: Shelf[];
  defaultShelfId: string | null;
  onClose: () => void;
  onSubmit: (values: { title: string; author: string; pages?: number; coverUrl?: string; shelfId: string }) => void;
}

export default function AddBookModal({ shelves, defaultShelfId, onClose, onSubmit }: Props) {
  const form = useForm<BookValues>({
    resolver: zodResolver(bookSchema),
    defaultValues: {
      title: '',
      author: '',
      pages: 0,
      coverUrl: '',
      shelfId: defaultShelfId ?? shelves[0]?.id ?? '',
    },
  });

  useEffect(() => {
    document.getElementById('book-title')?.focus({ preventScroll: true });
    form.reset({
      title: '',
      author: '',
      pages: 0,
      coverUrl: '',
      shelfId: defaultShelfId ?? shelves[0]?.id ?? '',
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [defaultShelfId, shelves]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  const errors = form.formState.errors;

  return (
    <>
      <div className="scrim open" onClick={onClose} />
      <div className="modal open" role="dialog" aria-modal="true" aria-labelledby="add-title">
        <h2 id="add-title">Dodaj książkę</h2>
        <p className="sub">Podaj szczegóły książki.</p>

        <form
          noValidate
          onSubmit={form.handleSubmit((values) => {
            onSubmit({
              title: values.title.trim(),
              author: values.author.trim(),
              pages: values.pages && values.pages > 0 ? values.pages : undefined,
              coverUrl: values.coverUrl?.trim() ? values.coverUrl.trim() : undefined,
              shelfId: values.shelfId,
            });
          })}
        >
          <div className="fields" style={{ marginTop: 0 }}>
            <div className="field">
              <label htmlFor="book-title">Tytuł</label>
              <input
                {...form.register('title')}
                type="text"
                id="book-title"
                placeholder="np. Diuna"
                aria-invalid={Boolean(errors.title)}
                aria-describedby={errors.title ? 'book-title-error' : undefined}
              />
              <p className="field-error" id="book-title-error">
                {errors.title?.message}
              </p>
            </div>

            <div className="field">
              <label htmlFor="book-author">Autor</label>
              <input
                {...form.register('author')}
                type="text"
                id="book-author"
                placeholder="np. Frank Herbert"
                aria-invalid={Boolean(errors.author)}
                aria-describedby={errors.author ? 'book-author-error' : undefined}
              />
              <p className="field-error" id="book-author-error">
                {errors.author?.message}
              </p>
            </div>

            <div className="field">
              <label htmlFor="book-pages">Liczba stron</label>
              <input
                {...form.register('pages', { valueAsNumber: true })}
                type="number"
                id="book-pages"
                inputMode="numeric"
                min={1}
                placeholder="np. 688"
                aria-invalid={Boolean(errors.pages)}
                aria-describedby={errors.pages ? 'book-pages-error' : 'book-pages-hint'}
              />
              <p className="field-hint" id="book-pages-hint">
                Opcjonalnie. Zostaw puste, jeśli nie znasz.
              </p>
              <p className="field-error" id="book-pages-error">
                {errors.pages?.message}
              </p>
            </div>

            <div className="field">
              <label htmlFor="book-cover">Adres okładki (URL)</label>
              <input
                {...form.register('coverUrl')}
                type="text"
                id="book-cover"
                inputMode="url"
                placeholder="https://… (opcjonalnie)"
                aria-invalid={Boolean(errors.coverUrl)}
                aria-describedby={errors.coverUrl ? 'book-cover-error' : undefined}
              />
              <p className="field-error" id="book-cover-error">
                {errors.coverUrl?.message}
              </p>
            </div>

            <div className="field">
              <label htmlFor="book-shelf">Regał</label>
              <select
                {...form.register('shelfId')}
                id="book-shelf"
                aria-invalid={Boolean(errors.shelfId)}
                aria-describedby={errors.shelfId ? 'book-shelf-error' : undefined}
              >
                {shelves.map((shelf) => (
                  <option key={shelf.id} value={shelf.id}>
                    {shelf.name}
                  </option>
                ))}
              </select>
              <p className="field-error" id="book-shelf-error">
                {errors.shelfId?.message}
              </p>
            </div>
          </div>

          <div className="modal-foot" style={{ gap: 10 }}>
            <button className="btn" type="button" onClick={onClose}>
              Zamknij
            </button>
            <button className="btn btn-primary" type="submit" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting ? 'Dodawanie…' : 'Dodaj książkę'}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}
