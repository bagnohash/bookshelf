import { ApiProperty } from '@nestjs/swagger';
import { IsString, MinLength } from 'class-validator';

export class CreateShelfDto {
  @ApiProperty({ example: 'Do przeczytania' })
  @IsString()
  @MinLength(1)
  name: string;
}
