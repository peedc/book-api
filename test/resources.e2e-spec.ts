import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, VersioningType } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';

describe('Versioned resource APIs (e2e)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.enableVersioning({ type: VersioningType.URI });
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('paginates and combines equipment filters', async () => {
    const response = await request(app.getHttpServer())
      .get('/v1/equipments?type=camera&status=available')
      .expect(200);

    expect(response.body.data).toHaveLength(2);
    expect(response.body.meta).toEqual({ page: 1, limit: 10, total: 2, totalPages: 1 });
  });

  it('searches equipment names without case sensitivity and rejects invalid filters', async () => {
    const response = await request(app.getHttpServer())
      .get('/v1/equipments/search?q=CANON')
      .expect(200);
    expect(response.body.data[0].name).toBe('Canon EOS R50');

    const searchError = await request(app.getHttpServer())
      .get('/v1/equipments/search?q=')
      .expect(400);
    expect(searchError.body).toMatchObject({
      statusCode: 400,
      message: 'ต้องระบุคำค้น q ใน Query String',
    });

    const error = await request(app.getHttpServer())
      .get('/v1/equipments?type=tablet')
      .expect(400);
    expect(error.body).toMatchObject({
      statusCode: 400,
      message: expect.any(String),
      errors: expect.any(Array),
    });
  });

  it('validates equipment repair pricing and rejects mass assignment and empty patches', async () => {
    const invalidRepairPrice = await request(app.getHttpServer())
      .post('/v1/equipments')
      .send({
        name: 'Test Laptop',
        type: 'laptop',
        status: 'repair',
        pricePerDay: 100,
        year: 2566,
      })
      .expect(400);
    expect(invalidRepairPrice.body).toMatchObject({
      statusCode: 400,
      message: expect.any(String),
      errors: expect.arrayContaining([
        expect.objectContaining({ field: 'pricePerDay' }),
      ]),
    });

    const emptyPatch = await request(app.getHttpServer())
      .patch('/v1/equipments/1')
      .send({})
      .expect(400);
    expect(emptyPatch.body).toMatchObject({
      statusCode: 400,
      message: expect.any(String),
      errors: expect.any(Array),
    });

    const idAssignment = await request(app.getHttpServer())
      .patch('/v1/equipments/1')
      .send({ id: 99, status: 'borrowed' })
      .expect(400);
    expect(idAssignment.body).toMatchObject({
      statusCode: 400,
      message: expect.any(String),
      errors: expect.any(Array),
    });

    const conflictingUpdate = await request(app.getHttpServer())
      .patch('/v1/equipments/1')
      .send({ status: 'repair' })
      .expect(400);
    expect(conflictingUpdate.body).toMatchObject({
      statusCode: 400,
      message: expect.any(String),
      errors: expect.any(Array),
    });
  });

  it('supports menu filters and validates maxPrice', async () => {
    const response = await request(app.getHttpServer())
      .get('/v1/menus?shop=ครัวป้าแดง&maxPrice=55')
      .expect(200);
    expect(response.body.data).toHaveLength(2);

    const categoryResponse = await request(app.getHttpServer())
      .get('/v1/menus?category=rice')
      .expect(200);
    expect(categoryResponse.body.data).toHaveLength(3);

    const error = await request(app.getHttpServer())
      .get('/v1/menus?maxPrice=10.5')
      .expect(400);
    expect(error.body).toMatchObject({
      statusCode: 400,
      message: expect.any(String),
      errors: expect.any(Array),
    });
  });

  it('searches menu name and shop without case sensitivity', async () => {
    const response = await request(app.getHttpServer())
      .get('/v1/menus/search?q=ครัว')
      .expect(200);
    expect(response.body.data).toHaveLength(3);

    const error = await request(app.getHttpServer())
      .get('/v1/menus/search?q=')
      .expect(400);
    expect(error.body).toMatchObject({
      statusCode: 400,
      message: 'ต้องระบุคำค้น q ใน Query String',
      errors: expect.any(Array),
    });
  });

  it('combines booking filters and rejects invalid dates and start hours', async () => {
    const response = await request(app.getHttpServer())
      .get('/v1/bookings?room=R301&date=2026-12-01')
      .expect(200);
    expect(response.body.data).toHaveLength(1);

    const searchResponse = await request(app.getHttpServer())
      .get('/v1/bookings/search?q=Ananda')
      .expect(200);
    expect(searchResponse.body.data).toHaveLength(1);

    const searchError = await request(app.getHttpServer())
      .get('/v1/bookings/search?q=')
      .expect(400);
    expect(searchError.body).toMatchObject({
      statusCode: 400,
      message: 'ต้องระบุคำค้น q ใน Query String',
    });

    const dateError = await request(app.getHttpServer())
      .get('/v1/bookings?date=2026-02-30')
      .expect(400);
    expect(dateError.body).toMatchObject({
      statusCode: 400,
      message: expect.any(String),
      errors: expect.any(Array),
    });

    const hourError = await request(app.getHttpServer())
      .post('/v1/bookings')
      .send({
        room: 'R301',
        bookedBy: 'Test',
        date: '2026-12-06',
        startHour: 20,
        hours: 2,
      })
      .expect(400);
    expect(hourError.body).toMatchObject({
      statusCode: 400,
      message: expect.any(String),
      errors: expect.any(Array),
    });

    const endTimeError = await request(app.getHttpServer())
      .post('/v1/bookings')
      .send({
        room: 'R301',
        bookedBy: 'Test',
        date: '2026-12-06',
        startHour: 18,
        hours: 3,
      })
      .expect(400);
    expect(endTimeError.body).toMatchObject({
      statusCode: 400,
      message: expect.any(String),
      errors: expect.arrayContaining([
        expect.objectContaining({ field: 'hours' }),
      ]),
    });

    const emptyPatch = await request(app.getHttpServer())
      .patch('/v1/bookings/1')
      .send({})
      .expect(400);
    expect(emptyPatch.body).toMatchObject({
      statusCode: 400,
      message: expect.any(String),
      errors: expect.any(Array),
    });

    const idAssignment = await request(app.getHttpServer())
      .patch('/v1/bookings/1')
      .send({ id: 99, hours: 1 })
      .expect(400);
    expect(idAssignment.body).toMatchObject({
      statusCode: 400,
      message: expect.any(String),
      errors: expect.any(Array),
    });

    const conflictingUpdate = await request(app.getHttpServer())
      .patch('/v1/bookings/7')
      .send({ startHour: 18 })
      .expect(400);
    expect(conflictingUpdate.body).toMatchObject({
      statusCode: 400,
      message: expect.any(String),
      errors: expect.any(Array),
    });
  });

  it('creates, patches, reads, and deletes a menu', async () => {
    const created = await request(app.getHttpServer())
      .post('/v1/menus')
      .send({
        name: ' ข้าวไข่เจียว ',
        shop: ' ครัวทดสอบ ',
        category: 'rice',
        price: 40,
        spicyLevel: 0,
      })
      .expect(201)
      .expect(({ body }) => {
        expect(body.name).toBe('ข้าวไข่เจียว');
        expect(body.shop).toBe('ครัวทดสอบ');
      });
    const id = created.body.id;

    await request(app.getHttpServer())
      .patch(`/v1/menus/${id}`)
      .send({ price: 45 })
      .expect(200)
      .expect(({ body }) => expect(body.price).toBe(45));

    await request(app.getHttpServer()).get(`/v1/menus/${id}`).expect(200);
    await request(app.getHttpServer()).delete(`/v1/menus/${id}`).expect(204);
    await request(app.getHttpServer()).get(`/v1/menus/${id}`).expect(404);
  });

  it('validates menu relationships and rejects mass assignment and empty patches', async () => {
    const invalidCreate = await request(app.getHttpServer())
      .post('/v1/menus')
      .send({
        name: 'ชาไทย',
        shop: 'ร้านทดสอบ',
        category: 'drink',
        price: 35,
        spicyLevel: 1,
      })
      .expect(400);
    expect(invalidCreate.body).toMatchObject({
      statusCode: 400,
      message: expect.any(String),
      errors: expect.arrayContaining([
        expect.objectContaining({ field: 'spicyLevel' }),
      ]),
    });

    const idAssignment = await request(app.getHttpServer())
      .post('/v1/menus')
      .send({
        id: 99,
        name: 'ข้าวผัด',
        shop: 'ร้านทดสอบ',
        category: 'rice',
        price: 50,
        spicyLevel: 0,
      })
      .expect(400);
    expect(idAssignment.body).toMatchObject({
      statusCode: 400,
      message: expect.any(String),
      errors: expect.any(Array),
    });

    const emptyPatch = await request(app.getHttpServer())
      .patch('/v1/menus/1')
      .send({})
      .expect(400);
    expect(emptyPatch.body.errors).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ message: expect.any(String) }),
      ]),
    );

    const conflictingPatch = await request(app.getHttpServer())
      .patch('/v1/menus/1')
      .send({ category: 'drink' })
      .expect(400);
    expect(conflictingPatch.body).toMatchObject({
      statusCode: 400,
      message: expect.any(String),
      errors: expect.any(Array),
    });
  });

  it('creates, patches, and deletes equipment and bookings', async () => {
    const equipment = await request(app.getHttpServer())
      .post('/v1/equipments')
      .send({
        name: 'Test Camera',
        type: 'camera',
        status: 'available',
        pricePerDay: 250,
        year: 2565,
      })
      .expect(201);
    await request(app.getHttpServer())
      .patch(`/v1/equipments/${equipment.body.id}`)
      .send({ status: 'borrowed' })
      .expect(200)
      .expect(({ body }) => expect(body.status).toBe('borrowed'));
    await request(app.getHttpServer()).delete(`/v1/equipments/${equipment.body.id}`).expect(204);

    const booking = await request(app.getHttpServer())
      .post('/v1/bookings')
      .send({
        room: 'R302',
        bookedBy: 'Test Booker',
        date: '2026-12-06',
        startHour: 10,
        hours: 2,
      })
      .expect(201);
    await request(app.getHttpServer())
      .patch(`/v1/bookings/${booking.body.id}`)
      .send({ hours: 3 })
      .expect(200)
      .expect(({ body }) => expect(body.hours).toBe(3));
    await request(app.getHttpServer()).delete(`/v1/bookings/${booking.body.id}`).expect(204);
  });

  it('returns 400 for invalid create data with the standard error shape', async () => {
    const response = await request(app.getHttpServer())
      .post('/v1/equipments')
      .send({
        name: '',
        type: 'camera',
        status: 'available',
        pricePerDay: 100,
        year: 2565,
      })
      .expect(400);

    expect(response.body).toMatchObject({ statusCode: 400, message: expect.any(String) });
  });
});
