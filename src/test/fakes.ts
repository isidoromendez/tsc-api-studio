import { CreateShip } from '../domain/use-cases/ship/create-ship';
import { GetAllShips } from '../domain/use-cases/ship/get-all-ships';
import type { Ship } from '../domain/entities/ship';
import type { ShipRepository } from '../domain/interfaces/repositories/ship-repository';
import { createApp } from '../presentation/app';
import type { AuthService } from '../presentation/services/auth/auth.service';
import { createTokenService } from '../presentation/utils/tokens';

export const notImplemented = () => {
  throw new Error('Method not implemented.');
};

export const tokens = createTokenService('test-secret-test-secret-test-secret', '1h');

export class InMemoryShipRepository implements ShipRepository {
  ships: Ship[] = [];

  async createShip(ship: Ship): Promise<boolean> {
    this.ships.push({ ...ship, id: String(this.ships.length + 1) });
    return true;
  }

  async getShips(): Promise<Ship[]> {
    return this.ships;
  }
}

/** The whole app wired with in-memory fakes: no database needed. */
export function testApp(overrides: { authService?: Partial<AuthService>; ships?: ShipRepository } = {}) {
  const ships = overrides.ships ?? new InMemoryShipRepository();
  const authService: AuthService = {
    register: notImplemented,
    login: notImplemented,
    ...overrides.authService,
  };
  const log = jest.fn();
  const app = createApp({
    authService,
    tokens,
    getAllShips: new GetAllShips(ships),
    createShip: new CreateShip(ships),
    log,
  });
  return { app, ships, log };
}
