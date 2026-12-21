import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, VersioningType } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';

describe('AppController (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.enableVersioning({ type: VersioningType.URI });
    await app.init();
  });

  it('/ (GET)', () => {
    return request(app.getHttpServer())
      .get('/')
      .expect(200)
      .expect('Hello World!');
  });

  it('/v1/books (GET)', () => {
    return request(app.getHttpServer())
      .get('/v1/books?page=1&limit=3')
      .expect(200)
      .expect(({ body }) => {
        expect(body.data).toHaveLength(3);
        expect(body.meta).toMatchObject({ page: 1, limit: 3 });
      });
  });

  it('/books/search (GET)', () => {
    return request(app.getHttpServer())
      .get('/v1/books/search?q=ธนกฤต')
      .expect(200)
      .expect(({ body }) => {
        expect(body.data.length).toBeGreaterThan(0);
        expect(body.data[0].author).toContain('ธนกฤต');
      });
  });

  it('/books/search rejects a missing query', () => {
    return request(app.getHttpServer())
      .get('/v1/books/search?q=')
      .expect(400)
      .expect(({ body }) => {
        expect(body).toMatchObject({
          statusCode: 400,
          message: 'ต้องระบุคำค้น q ใน Query String',
        });
      });
  });

  it('validates book route ids with the Zod schema', async () => {
    for (const id of ['not-an-integer', '2147483648']) {
      const response = await request(app.getHttpServer())
        .get(`/v1/books/${id}`)
        .expect(400);

      expect(response.body).toMatchObject({
        statusCode: 400,
        errors: expect.arrayContaining([
          expect.objectContaining({ field: 'id' }),
        ]),
      });
    }
  });

  it('validates book creation data and strips extra fields', async () => {
    const invalid = await request(app.getHttpServer())
      .post('/v1/books')
      .send({
        title: '',
        author: 'ผู้ทดสอบ',
        category: 'unknown_cat',
        price: 'แพงมาก',
        year: -99,
      })
      .expect(400);

    expect(invalid.body).toMatchObject({
      statusCode: 400,
      message: 'ข้อมูลที่ส่งมาไม่ถูกต้อง',
    });
    expect(invalid.body.errors.map((error: { field: string }) => error.field)).toEqual(
      expect.arrayContaining(['title', 'category', 'price', 'year']),
    );

    const created = await request(app.getHttpServer())
      .post('/v1/books')
      .send({
        id: 1,
        title: 'หนังสือทดสอบ',
        author: 'ผู้ทดสอบ',
        category: 'programming',
        price: 300,
        year: 2567,
        isVerified: true,
      })
      .expect(201);

    expect(created.body.id).toBeGreaterThan(10);
    expect(created.body).not.toHaveProperty('isVerified');
    expect(created.body.title).toBe('หนังสือทดสอบ');
    await request(app.getHttpServer())
      .delete(`/v1/books/${created.body.id}`)
      .expect(204);
  });

  afterEach(async () => {
    await app.close();
  });
});
