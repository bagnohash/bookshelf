import { BookStatus } from '@prisma/client';
import { syncProgress } from './books.service';

const base = { pages: 100, progress: 0, status: BookStatus.want_to_read, finishedAt: null };

describe('syncProgress', () => {
  it('sets want_to_read at 0 pages', () => {
    expect(syncProgress(base, 0).status).toBe(BookStatus.want_to_read);
  });
  it('sets reading between 1 and last page', () => {
    const result = syncProgress(base, 40);
    expect(result.status).toBe(BookStatus.reading);
    expect(result.progress).toBe(40);
  });
  it('sets read at total pages and clamps overflow', () => {
    const result = syncProgress(base, 999);
    expect(result.progress).toBe(100);
    expect(result.status).toBe(BookStatus.read);
    expect(result.finishedAt).toBeInstanceOf(Date);
  });
  it('clears finishedAt when status leaves read', () => {
    const done = { ...base, progress: 100, status: BookStatus.read, finishedAt: new Date() };
    expect(syncProgress(done, 10).finishedAt).toBeNull();
  });
  it('sets progress when status becomes read', () => {
    expect(syncProgress(base, undefined, BookStatus.read).progress).toBe(100);
  });
});
