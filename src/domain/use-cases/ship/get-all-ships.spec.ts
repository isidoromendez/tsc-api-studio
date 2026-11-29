import type { Ship } from '../../entities/ship';
import type { ShipRepository } from '../../interfaces/repositories/ship-repository';
import { GetAllShips } from './get-all-ships';

describe('GetAllShips use case', () => {
  test('returns every ship', async () => {
    const expected: Ship[] = [
      { id: 'id-1', gas: 'gas-1', name: 'name-1' },
      { id: 'id-2', gas: 'gas-2', name: 'name-2' },
    ];
    const repository: jest.Mocked<ShipRepository> = { createShip: jest.fn(), getShips: jest.fn().mockResolvedValue(expected) };
    expect(await new GetAllShips(repository).execute()).toStrictEqual(expected);
  });
});
