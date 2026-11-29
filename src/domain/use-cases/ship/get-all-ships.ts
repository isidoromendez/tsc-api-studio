import type { Ship } from '../../entities/ship';
import type { ShipRepository } from '../../interfaces/repositories/ship-repository';
import type { GetAllShipsUseCase } from '../../interfaces/use-cases/ship/get-all-ships';

export class GetAllShips implements GetAllShipsUseCase {
  constructor(private readonly shipRepository: ShipRepository) {}

  execute(): Promise<Ship[]> {
    return this.shipRepository.getShips();
  }
}
