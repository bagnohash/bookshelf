import { useEffect, useRef } from 'react';
import type { Shelf } from '../types';

interface DragState {
  bookId: string;
  startX: number;
  startY: number;
  active: boolean;
  ghost: HTMLDivElement | null;
  overShelfId: string | null;
  sourceShelfId: string;
}

function esc(v: string) { return v.replace(/["\\]/g, '\\$&'); }
function setJustDragged(id: string | null) {
  const w = window as unknown as { __justDraggedBookId?: string };
  if (id) w.__justDraggedBookId = id; else delete w.__justDraggedBookId;
}

export function useDragToShelf(shelves: Shelf[], onMove: (bookId: string, shelfId: string) => void) {
  const stateRef = useRef<DragState | null>(null);
  const moveRef = useRef(onMove);
  moveRef.current = onMove;

  useEffect(() => {
    const shelfAt = (x: number, y: number) => (document.elementFromPoint(x, y)?.closest('.shelf-card') as HTMLElement | null)?.dataset.shelfId ?? null;
    const clearHover = () => document.querySelectorAll('.shelf-card.drop-hover,.shelf-card.is-source').forEach(el => el.classList.remove('drop-hover','is-source'));

    const onMoveEv = (e: PointerEvent) => {
      const s = stateRef.current; if (!s) return;
      if (!s.active) {
        if (Math.hypot(e.clientX - s.startX, e.clientY - s.startY) <= 8) return;
        s.active = true;
        document.querySelector('.layout-nav')?.classList.add('is-dragging');
        document.querySelector(`.shelf-card[data-shelf-id="${esc(s.sourceShelfId)}"]`)?.classList.add('is-source');
        const ghost = document.createElement('div');
        ghost.className = 'drag-ghost';
        const img = document.querySelector(`.book[data-book-id="${esc(s.bookId)}"] img`) as HTMLImageElement | null;
        const title = document.querySelector(`.book[data-book-id="${esc(s.bookId)}"] .b-title`)?.textContent ?? '';
        if (img?.src) { const i = document.createElement('img'); i.src = img.src; i.alt=''; ghost.appendChild(i); }
        else ghost.textContent = title;
        document.body.appendChild(ghost);
        s.ghost = ghost;
      }
      if (s.ghost) {
        s.ghost.style.left = `${e.clientX - 32}px`;
        s.ghost.style.top = `${e.clientY - 48}px`;
        s.overShelfId = shelfAt(e.clientX, e.clientY);
        document.querySelectorAll('.shelf-card.drop-hover').forEach(el => el.classList.remove('drop-hover'));
        if (s.overShelfId) document.querySelector(`.shelf-card[data-shelf-id="${esc(s.overShelfId)}"]`)?.classList.add('drop-hover');
      }
    };

    const finish = (e: PointerEvent) => {
      const s = stateRef.current; if (!s) return;
      window.removeEventListener('pointermove', onMoveEv);
      s.ghost?.remove();
      document.querySelector('.layout-nav')?.classList.remove('is-dragging');
      clearHover();
      const far = Math.hypot(e.clientX - s.startX, e.clientY - s.startY) > 8;
      const target = s.active ? shelfAt(e.clientX, e.clientY) : null;
      stateRef.current = null;
      if (far && s.active && target && target !== s.sourceShelfId) {
        setJustDragged(s.bookId);
        window.setTimeout(() => setJustDragged(null), 350);
        moveRef.current(s.bookId, target);
      } else if (far && s.active) {
        setJustDragged(s.bookId);
        window.setTimeout(() => setJustDragged(null), 350);
      }
    };

    const onDown = (e: PointerEvent) => {
      const el = (e.target as HTMLElement).closest('.book.draggable') as HTMLElement | null;
      if (!el?.dataset.bookId) return;
      if ((e.target as HTMLElement).closest('button, a, input, select, textarea')) return;
      const sourceShelfId = el.closest('.shelf')?.getAttribute('data-shelf-id') ?? '';
      stateRef.current = { bookId: el.dataset.bookId, startX: e.clientX, startY: e.clientY, active:false, ghost:null, overShelfId:null, sourceShelfId };
      window.addEventListener('pointermove', onMoveEv);
      window.addEventListener('pointerup', finish, { once: true });
      window.addEventListener('pointercancel', finish, { once: true });
    };

    document.addEventListener('pointerdown', onDown);
    return () => { document.removeEventListener('pointerdown', onDown); window.removeEventListener('pointermove', onMoveEv); stateRef.current?.ghost?.remove(); };
  }, []);
  return { justDragged: (id: string) => (window as unknown as { __justDraggedBookId?: string }).__justDraggedBookId === id };
}
