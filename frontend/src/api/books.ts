import { api } from './client';
import type { Book, BookStatus, Paginated } from '../types';

export interface CreateBookInput {
  title: string;
  author: string;
  coverUrl?: string;
  pages?: number;
  shelfId: string;
}

export interface UpdateBookInput {
  title?: string;
  author?: string;
  coverUrl?: string | null;
  pages?: number;
  status?: BookStatus;
  progress?: number;
  rating?: number | null;
  shelfId?: string;
}

export async function listBooks(): Promise<Paginated<Book>> {
  const { data } = await api.get<Paginated<Book>>('/books', { params: { limit: 100 } });
  return data;
}

export async function listShelfBooks(shelfId: string): Promise<Paginated<Book>> {
  const { data } = await api.get<Paginated<Book>>(`/shelves/${shelfId}/books`, { params: { limit: 100 } });
  return data;
}

export async function createBook(input: CreateBookInput): Promise<Book> {
  const { data } = await api.post<Book>('/books', input);
  return data;
}

export async function updateBook(id: string, input: UpdateBookInput): Promise<Book> {
  const { data } = await api.patch<Book>(`/books/${id}`, input);
  return data;
}

export async function deleteBook(id: string): Promise<void> {
  await api.delete(`/books/${id}`);
}
