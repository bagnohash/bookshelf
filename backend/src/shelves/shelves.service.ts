import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { paged, parsePagination, type PageQuery } from '../common/pagination';
import type { CreateShelfDto } from './dto/create-shelf.dto';
import type { UpdateShelfDto } from './dto/update-shelf.dto';

@Injectable()
export class ShelvesService {
  constructor(private readonly prisma: PrismaService) {}

  async list(userId: string, query: PageQuery) {
    const { limit, offset } = parsePagination(query);
    const [data, total] = await this.prisma.$transaction([
      this.prisma.shelf.findMany({
        where: { userId },
        orderBy: [{ createdAt: 'asc' }],
        skip: offset,
        take: limit,
        include: { _count: { select: { books: true } } },
      }),
      this.prisma.shelf.count({ where: { userId } }),
    ]);
    const shelves = data.map(({ _count, ...shelf }) => ({ ...shelf, bookCount: _count.books }));
    return paged(shelves, total, limit, offset);
  }

  async getOwned(id: string, userId: string) {
    const shelf = await this.prisma.shelf.findFirst({ where: { id, userId } });
    if (!shelf) throw new NotFoundException('Shelf not found');
    return shelf;
  }

  async create(userId: string, dto: CreateShelfDto) {
    return this.prisma.shelf.create({ data: { name: dto.name.trim(), userId } });
  }

  async update(id: string, userId: string, dto: UpdateShelfDto) {
    await this.getOwned(id, userId);
    return this.prisma.shelf.update({
      where: { id },
      data: dto.name ? { name: dto.name.trim() } : {},
    });
  }

  async remove(id: string, userId: string) {
    await this.getOwned(id, userId);
    const count = await this.prisma.book.count({ where: { shelfId: id } });
    if (count > 0) {
      throw new BadRequestException('Shelf is not empty');
    }
    await this.prisma.shelf.delete({ where: { id } });
    return { deleted: true };
  }

  async books(id: string, userId: string, query: PageQuery) {
    await this.getOwned(id, userId);
    const { limit, offset } = parsePagination(query);
    const [data, total] = await this.prisma.$transaction([
      this.prisma.book.findMany({
        where: { shelfId: id },
        orderBy: [{ addedAt: 'asc' }],
        skip: offset,
        take: limit,
      }),
      this.prisma.book.count({ where: { shelfId: id } }),
    ]);
    return paged(data, total, limit, offset);
  }
}
