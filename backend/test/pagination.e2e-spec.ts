import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';

describe('GET /api/books pagination (e2e)', () => {
  let app: INestApplication;
  let token: string;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api');
    await app.init();

    const suffix = Date.now();
    const email = `e2e-${suffix}@example.pl`;
    await request(app.getHttpServer()).post('/api/auth/register').send({ email, password: 'dlugiehaslo1' }).expect(201);
    const login = await request(app.getHttpServer()).post('/api/auth/login').send({ email, password: 'dlugiehaslo1' }).expect(201);
    token = login.body.accessToken as string;

    const shelf = await request(app.getHttpServer())
      .post('/api/shelves')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'E2E shelf' })
      .expect(201);
    for (let i = 0; i < 3; i++) {
      await request(app.getHttpServer())
        .post('/api/books')
        .set('Authorization', `Bearer ${token}`)
        .send({ title: `Book ${i}`, author: 'Tester', pages: 100, shelfId: shelf.body.id })
        .expect(201);
    }
  });

  afterAll(async () => {
    const prisma = app.get(PrismaService);
    await prisma.book.deleteMany({});
    await prisma.shelf.deleteMany({});
    await prisma.user.deleteMany({});
    await app.close();
  });

  it('returns default limit 20', async () => {
    const res = await request(app.getHttpServer()).get('/api/books').set('Authorization', `Bearer ${token}`).expect(200);
    expect(res.body.limit).toBe(20);
    expect(res.body.total).toBeGreaterThanOrEqual(3);
    expect(res.body.count).toBe(res.body.data.length);
    expect(res.body.offset).toBe(0);
  });

  it('caps limit at 100', async () => {
    const res = await request(app.getHttpServer()).get('/api/books?limit=500').set('Authorization', `Bearer ${token}`).expect(200);
    expect(res.body.limit).toBe(100);
  });
});
