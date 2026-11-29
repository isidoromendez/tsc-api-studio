import type { ShipDataSource } from '../../data/interfaces/data-sources/ship-data-source';
import type { Ship } from '../entities/ship';
import { ShipRepositoryImpl } from './ship-repository';

describe('ShipRepositoryImpl', () => {
  let dataSource: jest.Mocked<ShipDataSource>;

  beforeEach(() => {
    dataSource = { create: jest.fn(), getAll: jest.fn() };
  });

  test('getShips returns what the data source returns', async () => {
    const expected: Ship[] = [
      { id: 'id-1', gas: 'gas-1', name: 'name-1' },
      { id: 'id-2', gas: 'gas-2', name: 'name-2' },
    ];
    dataSource.getAll.mockResolvedValue(expected);
    expect(await new ShipRepositoryImpl(dataSource).getShips()).toBe(expected);
  });

  test('createShip delegates to the data source', async () => {
    dataSource.create.mockResolvedValue(true);
    const ship: Ship = { gas: 'gas-1', name: 'name-1' };
    expect(await new ShipRepositoryImpl(dataSource).createShip(ship)).toBe(true);
    expect(dataSource.create).toHaveBeenCalledWith(ship);
  });
});
