import cors from 'cors';
import express, { type Express } from 'express';
import helmet from 'helmet';
import type { CreateShipUseCase } from '../domain/interfaces/use-cases/ship/create-ship';
import type { GetAllShipsUseCase } from '../domain/interfaces/use-cases/ship/get-all-ships';
import { errorHandler, notFoundHandler } from './errors/http-error';
import { requireAuth } from './middleware/session.middleware';
import AuthRouter from './routers/auth/auth-router';
import ShipRouter from './routers/ship/ship-router';
import type { AuthService } from './services/auth/auth.service';
import type { TokenService } from './utils/tokens';

export interface AppDependencies {
  authService: AuthService;
  tokens: TokenService;
  getAllShips: GetAllShipsUseCase;
  createShip: CreateShipUseCase;
  corsOrigin?: string;
  log?: (error: unknown) => void;
}

/** Builds the Express app from its dependencies: no I/O here, so tests can inject fakes. */
export function createApp(deps: AppDependencies): Express {
  const app = express();
  app.disable('x-powered-by');
  app.use(helmet());
  app.use(cors({ origin: deps.corsOrigin ?? '*' }));
  app.use(express.json({ limit: '100kb' }));

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok' });
  });
  app.use('/auth', AuthRouter(deps.authService));
  app.use('/ship', ShipRouter(deps.getAllShips, deps.createShip, requireAuth(deps.tokens)));

  app.use(notFoundHandler);
  app.use(errorHandler(deps.log));
  return app;
}
