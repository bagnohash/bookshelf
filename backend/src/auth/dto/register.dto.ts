import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MinLength } from 'class-validator';

export class RegisterDto {
  @ApiProperty({ example: 'twoj@email.pl' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'dlugiehaslo1', minLength: 8 })
  @IsString()
  @MinLength(8)
  password: string;
}
