import type { ShipDataSource } from '../../data/interfaces/data-sources/ship-data-source';
import type { Ship } from '../entities/ship';
import type { ShipRepository } from '../interfaces/repositories/ship-repository';

export class ShipRepositoryImpl implements ShipRepository {
  constructor(private readonly shipDataSource: ShipDataSource) {}

  createShip(ship: Ship): Promise<boolean> {
    return this.shipDataSource.create(ship);
  }

  getShips(): Promise<Ship[]> {
    return this.shipDataSource.getAll();
  }
}
