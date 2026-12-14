import { ApiProperty } from '@nestjs/swagger';
import { BookStatus } from '@prisma/client';
import { IsEnum, IsInt, IsOptional, IsString, Max, Min, MinLength } from 'class-validator';

export class UpdateBookDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  @MinLength(1)
  title?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  @MinLength(1)
  author?: string;

  @ApiProperty({ required: false, nullable: true })
  @IsOptional()
  @IsString()
  coverUrl?: string | null;

  @ApiProperty({ required: false, example: 688 })
  @IsOptional()
  @IsInt()
  @Min(1)
  pages?: number;

  @ApiProperty({ required: false, enum: BookStatus })
  @IsOptional()
  @IsEnum(BookStatus)
  status?: BookStatus;

  @ApiProperty({ required: false, example: 120 })
  @IsOptional()
  @IsInt()
  @Min(0)
  progress?: number;

  @ApiProperty({ required: false, example: 4, nullable: true })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(5)
  rating?: number | null;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  shelfId?: string;
}
