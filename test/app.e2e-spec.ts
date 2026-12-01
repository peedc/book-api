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
      .get('/books/search?q=ธนกฤต')
      .expect(200)
      .expect(({ body }) => {
        expect(body.data.length).toBeGreaterThan(0);
        expect(body.data[0].author).toContain('ธนกฤต');
      });
  });

  afterEach(async () => {
    await app.close();
  });
});
