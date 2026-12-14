import { api } from './client';
import type { Paginated, Shelf } from '../types';

export async function listShelves(): Promise<Paginated<Shelf>> {
  const { data } = await api.get<Paginated<Shelf>>('/shelves', { params: { limit: 100 } });
  return data;
}

export async function createShelf(name: string): Promise<Shelf> {
  const { data } = await api.post<Shelf>('/shelves', { name });
  return data;
}

export async function renameShelf(id: string, name: string): Promise<Shelf> {
  const { data } = await api.patch<Shelf>(`/shelves/${id}`, { name });
  return data;
}

export async function deleteShelf(id: string): Promise<void> {
  await api.delete(`/shelves/${id}`);
}
