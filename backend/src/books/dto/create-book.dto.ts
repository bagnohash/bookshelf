import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsOptional, IsString, Min, MinLength } from 'class-validator';

export class CreateBookDto {
  @ApiProperty({ example: 'Diuna' })
  @IsString()
  @MinLength(1)
  title: string;

  @ApiProperty({ example: 'Frank Herbert' })
  @IsString()
  @MinLength(1)
  author: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  coverUrl?: string;

  @ApiProperty({ required: false, example: 688 })
  @IsOptional()
  @IsInt()
  @Min(1)
  pages?: number;

  @ApiProperty({ example: 'shelf-uuid' })
  @IsString()
  shelfId: string;
}
