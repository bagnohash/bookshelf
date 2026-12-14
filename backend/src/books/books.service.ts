import { Injectable, NotFoundException } from '@nestjs/common';
import { BookStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { paged, parsePagination, type PageQuery } from '../common/pagination';
import type { CreateBookDto } from './dto/create-book.dto';
import type { UpdateBookDto } from './dto/update-book.dto';

type BookLike = { pages: number | null; progress: number; status: BookStatus; finishedAt: Date | null };

export function syncProgress(book: BookLike, progress?: number, status?: BookStatus): BookLike {
  let nextProgress = book.progress;
  let nextStatus = status ?? book.status;

  if (typeof progress === 'number') {
    nextProgress = Math.max(0, progress);
    if (book.pages && nextProgress > book.pages) nextProgress = book.pages;
  }

  if (typeof progress === 'number') {
    if (book.pages) {
      if (nextProgress >= book.pages) nextStatus = BookStatus.read;
      else if (nextProgress > 0) nextStatus = BookStatus.reading;
      else nextStatus = BookStatus.want_to_read;
    } else {
      nextStatus = nextProgress > 0 ? BookStatus.reading : BookStatus.want_to_read;
    }
  } else if (status) {
    if (status === BookStatus.read && book.pages) nextProgress = book.pages;
    if (status === BookStatus.reading && nextProgress === 0) nextProgress = Math.min(10, book.pages ?? 10);
    if (status === BookStatus.want_to_read) nextProgress = 0;
  }

  return {
    ...book,
    progress: nextProgress,
    status: nextStatus,
    finishedAt: nextStatus === BookStatus.read ? book.finishedAt ?? new Date() : null,
  };
}

@Injectable()
export class BooksService {
  constructor(private readonly prisma: PrismaService) {}

  async list(userId: string, query: PageQuery) {
    const { limit, offset } = parsePagination(query);
    const where = { shelf: { userId } };
    const [data, total] = await this.prisma.$transaction([
      this.prisma.book.findMany({ where, orderBy: [{ addedAt: 'asc' }], skip: offset, take: limit }),
      this.prisma.book.count({ where }),
    ]);
    return paged(data, total, limit, offset);
  }

  async getOwned(id: string, userId: string) {
    const book = await this.prisma.book.findFirst({ where: { id, shelf: { userId } } });
    if (!book) throw new NotFoundException('Book not found');
    return book;
  }

  async create(userId: string, dto: CreateBookDto) {
    const shelf = await this.prisma.shelf.findFirst({ where: { id: dto.shelfId, userId } });
    if (!shelf) throw new NotFoundException('Shelf not found');
    return this.prisma.book.create({
      data: {
        title: dto.title.trim(),
        author: dto.author.trim(),
        coverUrl: dto.coverUrl?.trim() ? dto.coverUrl.trim() : null,
        pages: dto.pages ?? null,
        shelfId: dto.shelfId,
      },
    });
  }

  async update(id: string, userId: string, dto: UpdateBookDto) {
    const book = await this.getOwned(id, userId);

    if (dto.shelfId && dto.shelfId !== book.shelfId) {
      const shelf = await this.prisma.shelf.findFirst({ where: { id: dto.shelfId, userId } });
      if (!shelf) throw new NotFoundException('Shelf not found');
    }

    const pages = dto.pages ?? book.pages;
    const base = { ...book, pages };
    const synced = syncProgress(base, dto.progress, dto.status);

    return this.prisma.book.update({
      where: { id },
      data: {
        title: dto.title?.trim(),
        author: dto.author?.trim(),
        coverUrl: dto.coverUrl === undefined ? undefined : dto.coverUrl ? dto.coverUrl.trim() : null,
        pages: dto.pages,
        progress: synced.progress,
        status: synced.status,
        finishedAt: synced.finishedAt,
        rating: dto.rating === undefined ? undefined : dto.rating === 0 ? null : dto.rating,
        shelfId: dto.shelfId,
      },
    });
  }

  async remove(id: string, userId: string) {
    await this.getOwned(id, userId);
    await this.prisma.book.delete({ where: { id } });
    return { deleted: true };
  }
}
