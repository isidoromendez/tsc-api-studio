import type { Ship } from '../../../entities/ship';

export interface GetAllShipsUseCase {
  execute(): Promise<Ship[]>;
}
