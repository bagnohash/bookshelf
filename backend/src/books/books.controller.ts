import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../common/current-user.decorator';
import { JwtAuthGuard, type AuthUser } from '../common/jwt-auth.guard';
import type { PageQuery } from '../common/pagination';
import { CreateBookDto } from './dto/create-book.dto';
import { UpdateBookDto } from './dto/update-book.dto';
import { BooksService } from './books.service';

@ApiTags('books')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('books')
export class BooksController {
  constructor(private readonly books: BooksService) {}

  @Get()
  @ApiOperation({ summary: 'List books of the logged user' })
  list(@CurrentUser() user: AuthUser, @Query() query: PageQuery) {
    return this.books.list(user.id, query);
  }

  @Post()
  @ApiOperation({ summary: 'Add a book to a shelf' })
  create(@CurrentUser() user: AuthUser, @Body() dto: CreateBookDto) {
    return this.books.create(user.id, dto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get one book' })
  get(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.books.getOwned(id, user.id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a book' })
  update(@CurrentUser() user: AuthUser, @Param('id') id: string, @Body() dto: UpdateBookDto) {
    return this.books.update(id, user.id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Remove a book from a shelf' })
  remove(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.books.remove(id, user.id);
  }
}
