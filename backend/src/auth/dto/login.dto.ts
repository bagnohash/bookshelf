import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MinLength } from 'class-validator';

export class LoginDto {
  @ApiProperty({ example: 'twoj@email.pl' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'dlugiehaslo1' })
  @IsString()
  @MinLength(1)
  password: string;
}
