import request from 'supertest';
import type { ShipRepository } from '../../../domain/interfaces/repositories/ship-repository';
import { testApp, tokens } from '../../../test/fakes';

const bearer = `Bearer ${tokens.sign({ sub: 'user-1', email: 'user@example.com' })}`;

describe('/ship', () => {
  test('GET returns the ships, without authentication', async () => {
    const { app, ships } = testApp();
    await ships.createShip({ name: 'Nostromo', gas: 'helium-3' });
    const res = await request(app).get('/ship');
    expect(res.status).toBe(200);
    expect(res.body).toStrictEqual([{ id: '1', name: 'Nostromo', gas: 'helium-3' }]);
  });

  test('POST without a token is 401', async () => {
    const res = await request(testApp().app).post('/ship').send({ name: 'Nostromo', gas: 'helium-3' });
    expect(res.status).toBe(401);
    expect(res.body).toStrictEqual({ error: 'Missing bearer token' });
  });

  test('POST with an invalid token is 401', async () => {
    const res = await request(testApp().app)
      .post('/ship')
      .set('Authorization', 'Bearer not-a-token')
      .send({ name: 'Nostromo', gas: 'helium-3' });
    expect(res.status).toBe(401);
  });

  test('POST with a valid token creates the ship', async () => {
    const { app, ships } = testApp();
    const res = await request(app).post('/ship').set('Authorization', bearer).send({ name: 'Nostromo', gas: 'helium-3' });
    expect(res.status).toBe(201);
    expect(await ships.getShips()).toHaveLength(1);
  });

  test('POST validates the body', async () => {
    const res = await request(testApp().app).post('/ship').set('Authorization', bearer).send({ name: '' });
    expect(res.status).toBe(400);
    expect(res.body.details.map((d: { field: string }) => d.field).sort()).toEqual(['gas', 'name']);
  });

  test('errors become a 500 that does not leak details', async () => {
    const failing: ShipRepository = {
      createShip: () => Promise.reject(new Error('connection string with password')),
      getShips: () => Promise.reject(new Error('connection string with password')),
    };
    const { app, log } = testApp({ ships: failing });
    const res = await request(app).get('/ship');
    expect(res.status).toBe(500);
    expect(res.body).toStrictEqual({ error: 'Internal server error' });
    expect(log).toHaveBeenCalledTimes(1);
  });
});
