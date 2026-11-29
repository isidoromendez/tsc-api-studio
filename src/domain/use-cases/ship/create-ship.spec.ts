import type { ShipRepository } from '../../interfaces/repositories/ship-repository';
import { CreateShip } from './create-ship';

describe('CreateShip use case', () => {
  test('creates the ship through the repository', async () => {
    const repository: jest.Mocked<ShipRepository> = { createShip: jest.fn().mockResolvedValue(true), getShips: jest.fn() };
    const ship = { gas: 'gas-1', name: 'name-1' };
    expect(await new CreateShip(repository).execute(ship)).toBe(true);
    expect(repository.createShip).toHaveBeenCalledWith(ship);
  });
});
