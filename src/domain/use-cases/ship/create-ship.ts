import type { Ship } from '../../entities/ship';
import type { ShipRepository } from '../../interfaces/repositories/ship-repository';
import type { CreateShipUseCase } from '../../interfaces/use-cases/ship/create-ship';

export class CreateShip implements CreateShipUseCase {
  constructor(private readonly shipRepository: ShipRepository) {}

  execute(ship: Ship): Promise<boolean> {
    return this.shipRepository.createShip(ship);
  }
}
