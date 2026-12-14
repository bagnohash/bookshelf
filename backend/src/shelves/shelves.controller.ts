import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../common/current-user.decorator';
import { JwtAuthGuard, type AuthUser } from '../common/jwt-auth.guard';
import type { PageQuery } from '../common/pagination';
import { CreateShelfDto } from './dto/create-shelf.dto';
import { UpdateShelfDto } from './dto/update-shelf.dto';
import { ShelvesService } from './shelves.service';

@ApiTags('shelves')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('shelves')
export class ShelvesController {
  constructor(private readonly shelves: ShelvesService) {}

  @Get()
  @ApiOperation({ summary: 'List shelves of the logged user' })
  list(@CurrentUser() user: AuthUser, @Query() query: PageQuery) {
    return this.shelves.list(user.id, query);
  }

  @Post()
  @ApiOperation({ summary: 'Create a shelf' })
  create(@CurrentUser() user: AuthUser, @Body() dto: CreateShelfDto) {
    return this.shelves.create(user.id, dto);
  }

  @Get(':id/books')
  @ApiOperation({ summary: 'List books on a shelf' })
  books(@CurrentUser() user: AuthUser, @Param('id') id: string, @Query() query: PageQuery) {
    return this.shelves.books(id, user.id, query);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Rename a shelf' })
  update(@CurrentUser() user: AuthUser, @Param('id') id: string, @Body() dto: UpdateShelfDto) {
    return this.shelves.update(id, user.id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete an empty shelf' })
  remove(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.shelves.remove(id, user.id);
  }
}
