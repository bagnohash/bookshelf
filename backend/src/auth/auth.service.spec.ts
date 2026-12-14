import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { AuthService } from './auth.service';

function makeService(user: unknown) {
  const prisma = {
    user: {
      findUnique: jest.fn().mockResolvedValue(user),
      create: jest.fn(),
    },
  } as never;
  const jwt = new JwtService({ secret: 'test' });
  return { service: new AuthService(prisma, jwt), prisma, jwt };
}

describe('AuthService', () => {
  it('rejects duplicate e-mail on register', async () => {
    const { service } = makeService({ id: 'u1' });
    await expect(service.register({ email: 'a@b.pl', password: 'dlugiehaslo1' })).rejects.toBeInstanceOf(ConflictException);
  });

  it('rejects bad password on login', async () => {
    const hash = await bcrypt.hash('correct-password', 10);
    const { service } = makeService({ id: 'u1', email: 'a@b.pl', passwordHash: hash, createdAt: new Date() });
    await expect(service.login({ email: 'a@b.pl', password: 'wrong-password' })).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('returns token for good login', async () => {
    const hash = await bcrypt.hash('correct-password', 10);
    const { service } = makeService({ id: 'u1', email: 'a@b.pl', passwordHash: hash, createdAt: new Date() });
    const result = await service.login({ email: ' A@B.pl ', password: 'correct-password' });
    expect(result.user.email).toBe('a@b.pl');
    expect(result.accessToken).toBeTruthy();
  });
});
