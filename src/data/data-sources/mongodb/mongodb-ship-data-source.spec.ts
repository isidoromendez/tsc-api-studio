import type { DatabaseWrapper } from '../../interfaces/data-sources/database-wrapper';
import { MongoDBShipDataSource } from './mongodb-ship-data-source';

describe('MongoDBShipDataSource', () => {
  let database: jest.Mocked<DatabaseWrapper>;

  beforeEach(() => {
    database = { find: jest.fn(), insertOne: jest.fn() };
  });

  test('getAll maps Mongo documents to ships', async () => {
    database.find.mockResolvedValue([
      { _id: { toString: () => 'id-1' }, name: 'name-1', gas: 'gas-1' },
      { _id: 'id-2', name: 'name-2', gas: 'gas-2' },
    ]);
    const result = await new MongoDBShipDataSource(database).getAll();
    expect(database.find).toHaveBeenCalledWith({});
    expect(result).toStrictEqual([
      { id: 'id-1', name: 'name-1', gas: 'gas-1' },
      { id: 'id-2', name: 'name-2', gas: 'gas-2' },
    ]);
  });

  test('create stores only the known fields and returns the acknowledgement', async () => {
    database.insertOne.mockResolvedValue({ acknowledged: true });
    const input = { name: 'name-1', gas: 'gas-1', admin: true } as unknown as { name: string; gas: string };
    const result = await new MongoDBShipDataSource(database).create(input);
    expect(database.insertOne).toHaveBeenCalledWith({ name: 'name-1', gas: 'gas-1' });
    expect(result).toBe(true);
  });
});
