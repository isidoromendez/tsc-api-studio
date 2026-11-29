import type { Ship } from '../../../domain/entities/ship';
import type { DatabaseWrapper } from '../../interfaces/data-sources/database-wrapper';
import type { ShipDataSource } from '../../interfaces/data-sources/ship-data-source';

export class MongoDBShipDataSource implements ShipDataSource {
  constructor(private readonly database: DatabaseWrapper) {}

  async create(ship: Ship): Promise<boolean> {
    // Copy only the known fields: never store whatever else came in the request.
    const result = await this.database.insertOne({ name: ship.name, gas: ship.gas });
    return result.acknowledged;
  }

  async getAll(): Promise<Ship[]> {
    const result = await this.database.find({});
    return result.map((item) => ({
      id: String(item._id),
      name: String(item.name),
      gas: String(item.gas),
    }));
  }
}
