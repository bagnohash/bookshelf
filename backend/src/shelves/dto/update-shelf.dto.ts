import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, MinLength } from 'class-validator';

export class UpdateShelfDto {
  @ApiProperty({ example: 'Do przeczytania', required: false })
  @IsOptional()
  @IsString()
  @MinLength(1)
  name?: string;
}
