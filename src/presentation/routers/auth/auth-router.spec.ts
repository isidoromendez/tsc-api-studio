import request from 'supertest';
import { HttpError } from '../../errors/http-error';
import { testApp } from '../../../test/fakes';

const user = { id: 'u1', name: 'Ada', email: 'ada@example.com' };

describe('/auth', () => {
  test('POST /register returns 201 with the public user', async () => {
    const register = jest.fn().mockResolvedValue(user);
    const res = await request(testApp({ authService: { register } }).app)
      .post('/auth/register')
      .send({ name: 'Ada', email: 'ada@example.com', password: 'correct-horse' });
    expect(res.status).toBe(201);
    expect(res.body).toStrictEqual(user);
    expect(register).toHaveBeenCalledWith({ name: 'Ada', email: 'ada@example.com', password: 'correct-horse' });
  });

  test('POST /register rejects short passwords and bad emails with 400', async () => {
    const register = jest.fn();
    const res = await request(testApp({ authService: { register } }).app)
      .post('/auth/register')
      .send({ name: 'Ada', email: 'not-an-email', password: '123' });
    expect(res.status).toBe(400);
    expect(res.body.details.map((d: { field: string }) => d.field).sort()).toEqual(['email', 'password']);
    expect(register).not.toHaveBeenCalled();
  });

  test('POST /register passes through a 409 for a duplicated email', async () => {
    const register = jest.fn().mockRejectedValue(new HttpError(409, 'Email already registered'));
    const res = await request(testApp({ authService: { register } }).app)
      .post('/auth/register')
      .send({ name: 'Ada', email: 'ada@example.com', password: 'correct-horse' });
    expect(res.status).toBe(409);
  });

  test('POST /login returns the token', async () => {
    const login = jest.fn().mockResolvedValue({ token: 'jwt', user });
    const res = await request(testApp({ authService: { login } }).app)
      .post('/auth/login')
      .send({ email: 'ada@example.com', password: 'correct-horse' });
    expect(res.status).toBe(200);
    expect(res.body).toStrictEqual({ token: 'jwt', user });
  });

  test('POST /login with wrong credentials is 401', async () => {
    const login = jest.fn().mockRejectedValue(new HttpError(401, 'Invalid credentials'));
    const res = await request(testApp({ authService: { login } }).app)
      .post('/auth/login')
      .send({ email: 'ada@example.com', password: 'wrong' });
    expect(res.status).toBe(401);
    expect(res.body).toStrictEqual({ error: 'Invalid credentials' });
  });

  test('malformed JSON is a 400, not a 500', async () => {
    const res = await request(testApp().app).post('/auth/login').set('Content-Type', 'application/json').send('{"email":');
    expect(res.status).toBe(400);
  });
});

describe('app', () => {
  test('GET /health', async () => {
    const res = await request(testApp().app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body).toStrictEqual({ status: 'ok' });
  });

  test('unknown routes are 404', async () => {
    const res = await request(testApp().app).get('/nope');
    expect(res.status).toBe(404);
  });

  test('sets security headers and hides Express', async () => {
    const res = await request(testApp().app).get('/health');
    expect(res.headers['x-powered-by']).toBeUndefined();
    expect(res.headers['x-content-type-options']).toBe('nosniff');
  });
});
