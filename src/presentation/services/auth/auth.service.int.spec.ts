/**
 * Integration test: real Mongoose against an in-memory MongoDB (mongodb-memory-server).
 * Runs with `npm run test:int` and in CI.
 */
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose, { type Connection } from 'mongoose';
import { tokens } from '../../../test/fakes';
import { HttpError } from '../../errors/http-error';
import { createAuthService } from './auth.service';
import { createUserModel } from './user.model';

describe('AuthService with MongoDB', () => {
  let mongo: MongoMemoryServer;
  let connection: Connection;

  beforeAll(async () => {
    mongo = await MongoMemoryServer.create();
    connection = await mongoose.createConnection(mongo.getUri('auth-test')).asPromise();
    await createUserModel(connection).syncIndexes();
  }, 120_000); // the first run downloads the MongoDB binary

  afterEach(async () => {
    await createUserModel(connection).deleteMany({});
  });

  afterAll(async () => {
    await connection?.close();
    await mongo?.stop();
  });

  const service = () => createAuthService(createUserModel(connection), tokens);
  const ada = { name: 'Ada', email: 'Ada@Example.com', password: 'correct-horse' };

  test('registers a user without exposing or storing the plain password', async () => {
    const user = await service().register(ada);
    expect(user).toStrictEqual({ id: expect.any(String), name: 'Ada', email: 'ada@example.com' });
    const stored = await createUserModel(connection).findById(user.id).lean();
    expect(stored?.password).toMatch(/^\$2[aby]\$10\$/);
  });

  test('rejects a duplicated email (case-insensitive) with 409', async () => {
    await service().register(ada);
    await expect(service().register({ ...ada, email: 'ada@example.com' })).rejects.toMatchObject({ status: 409 });
  });

  test('logs in and returns a token for the user', async () => {
    const registered = await service().register(ada);
    const { token, user } = await service().login({ email: 'ADA@example.com', password: 'correct-horse' });
    expect(user).toStrictEqual(registered);
    expect(tokens.verify(token)).toStrictEqual({ sub: registered.id, email: 'ada@example.com' });
  });

  test('wrong password and unknown email fail the same way', async () => {
    await service().register(ada);
    const wrong = service().login({ email: 'ada@example.com', password: 'nope' });
    const unknown = service().login({ email: 'bob@example.com', password: 'nope' });
    await expect(wrong).rejects.toBeInstanceOf(HttpError);
    await expect(wrong).rejects.toMatchObject({ status: 401, message: 'Invalid credentials' });
    await expect(unknown).rejects.toMatchObject({ status: 401, message: 'Invalid credentials' });
  });
});
