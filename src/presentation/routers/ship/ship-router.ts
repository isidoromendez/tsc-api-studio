import { type RequestHandler, Router } from 'express';
import { z } from 'zod';
import type { CreateShipUseCase } from '../../../domain/interfaces/use-cases/ship/create-ship';
import type { GetAllShipsUseCase } from '../../../domain/interfaces/use-cases/ship/get-all-ships';
import { HttpError } from '../../errors/http-error';

const shipSchema = z.object({
  name: z.string().trim().min(1).max(100),
  gas: z.string().trim().min(1).max(100),
});

export default function ShipRouter(
  getAllShipsUseCase: GetAllShipsUseCase,
  createShipUseCase: CreateShipUseCase,
  requireAuth: RequestHandler,
): Router {
  const router = Router();

  router.get('/', async (_req, res) => {
    res.json(await getAllShipsUseCase.execute());
  });

  router.post('/', requireAuth, async (req, res) => {
    const created = await createShipUseCase.execute(shipSchema.parse(req.body));
    if (!created) throw new HttpError(500, 'The ship could not be saved');
    res.status(201).json({ message: 'Created' });
  });

  return router;
}
