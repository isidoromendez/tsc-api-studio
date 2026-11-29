import type { Ship } from '../../entities/ship';

export interface ShipRepository {
  createShip(ship: Ship): Promise<boolean>;
  getShips(): Promise<Ship[]>;
}
