// Endpoint tests. They need the database running with schema.sql + seed.sql loaded.
const request = require('supertest');
const app = require('../src/app');
const pool = require('../src/db');

afterAll(() => pool.end());

describe('GET /health', () => {
  test('returns ok when the database is reachable', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });
});

describe('POST /transfers', () => {
  test('creates a PENDING transfer with fee and total', async () => {
    const res = await request(app)
      .post('/transfers')
      .send({ customerId: 1, recipientId: 1, amount: 100 });
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      customerId: 1, recipientId: 1, amount: 100, fee: 3, total: 103, status: 'PENDING',
    });
    expect(res.body.id).toEqual(expect.any(Number));
  });

  test.each([
    [{ customerId: 1, recipientId: 1, amount: 5 }, /between 10 and 1000/],
    [{ customerId: 1, recipientId: 1, amount: 1000.01 }, /between 10 and 1000/],
    [{ customerId: 1, recipientId: 1, amount: '100' }, /must be a number/],
    [{ customerId: 1, recipientId: 1, amount: 10.555 }, /2 decimal places/],
    [{ recipientId: 1, amount: 100 }, /customerId/],
    [{ customerId: 999999, recipientId: 1, amount: 100 }, /does not exist/],
    [{ customerId: 1, recipientId: 3, amount: 100 }, /does not belong/],
  ])('returns 400 for invalid input %j', async (body, message) => {
    const res = await request(app).post('/transfers').send(body);
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(message);
  });

  test('returns 400 for malformed JSON', async () => {
    const res = await request(app)
      .post('/transfers')
      .set('Content-Type', 'application/json')
      .send('{"amount": ');
    expect(res.status).toBe(400);
  });
});

describe('GET /transfers/:id', () => {
  test('returns an existing transfer', async () => {
    const res = await request(app).get('/transfers/1');
    expect(res.status).toBe(200);
    expect(res.body.id).toBe(1);
  });

  test('returns 404 for an unknown id', async () => {
    const res = await request(app).get('/transfers/999999');
    expect(res.status).toBe(404);
  });
});

describe('PATCH /transfers/:id/cancel', () => {
  test('cancels a PENDING transfer, then returns 409 on a second cancel', async () => {
    const created = await request(app)
      .post('/transfers')
      .send({ customerId: 2, recipientId: 3, amount: 50 });

    const first = await request(app).patch(`/transfers/${created.body.id}/cancel`);
    expect(first.status).toBe(200);
    expect(first.body.status).toBe('CANCELLED');

    const second = await request(app).patch(`/transfers/${created.body.id}/cancel`);
    expect(second.status).toBe(409);
  });

  test('returns 404 for an unknown id', async () => {
    const res = await request(app).patch('/transfers/999999/cancel');
    expect(res.status).toBe(404);
  });
});

describe('GET /customers/:id/transfers', () => {
  test('lists transfers newest first', async () => {
    const res = await request(app).get('/customers/1/transfers');
    expect(res.status).toBe(200);
    const dates = res.body.map((t) => new Date(t.createdAt).getTime());
    expect(dates).toEqual([...dates].sort((a, b) => b - a));
  });

  test('filters by status', async () => {
    const res = await request(app).get('/customers/1/transfers?status=PAID');
    expect(res.status).toBe(200);
    expect(res.body.length).toBeGreaterThan(0);
    expect(res.body.every((t) => t.status === 'PAID')).toBe(true);
  });

  test('returns 400 for an unknown status', async () => {
    const res = await request(app).get('/customers/1/transfers?status=DONE');
    expect(res.status).toBe(400);
  });
});
