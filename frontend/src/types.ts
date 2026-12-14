export type BookStatus = 'want_to_read' | 'reading' | 'read';

export interface User {
  id: string;
  email: string;
  createdAt: string;
}

export interface Shelf {
  id: string;
  name: string;
  userId: string;
  createdAt: string;
  bookCount?: number;
}

export interface Book {
  id: string;
  title: string;
  author: string;
  coverUrl: string | null;
  pages: number | null;
  progress: number;
  rating: number | null;
  status: BookStatus;
  finishedAt: string | null;
  shelfId: string;
  addedAt: string;
}

export interface Paginated<T> {
  data: T[];
  total: number;
  count: number;
  offset: number;
  limit: number;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
}
