import { MongoClient } from 'mongodb';
import mongoose from 'mongoose';
import { loadConfig } from './config';
import { MongoDBShipDataSource } from './data/data-sources/mongodb/mongodb-ship-data-source';
import type { DatabaseWrapper } from './data/interfaces/data-sources/database-wrapper';
import { ShipRepositoryImpl } from './domain/repositories/ship-repository';
import { CreateShip } from './domain/use-cases/ship/create-ship';
import { GetAllShips } from './domain/use-cases/ship/get-all-ships';
import { createApp } from './presentation/app';
import { createAuthService } from './presentation/services/auth/auth.service';
import { createUserModel } from './presentation/services/auth/user.model';
import { createTokenService } from './presentation/utils/tokens';

/** Composition root: the only place that knows about concrete infrastructure. */
async function main() {
  const config = loadConfig();

  const domainClient = await new MongoClient(config.domainMongoUrl).connect();
  const ships = domainClient.db(config.domainMongoDb).collection('ships');
  const shipDatabase: DatabaseWrapper = {
    find: (query) => ships.find(query).toArray(),
    insertOne: (doc) => ships.insertOne({ ...doc }),
  };
  const shipRepository = new ShipRepositoryImpl(new MongoDBShipDataSource(shipDatabase));

  const apiConnection = await mongoose.createConnection(config.apiMongoUrl).asPromise();
  const users = createUserModel(apiConnection);
  await users.syncIndexes();
  const tokens = createTokenService(config.jwtSecret, config.jwtExpiresIn);

  const app = createApp({
    authService: createAuthService(users, tokens),
    tokens,
    getAllShips: new GetAllShips(shipRepository),
    createShip: new CreateShip(shipRepository),
    corsOrigin: config.corsOrigin,
  });

  const server = app.listen(config.port, () => {
    console.log(`tsc-api-studio listening on http://localhost:${config.port} (${config.env})`);
  });

  const shutdown = (signal: string) => {
    console.log(`${signal} received, closing...`);
    server.close(async () => {
      await Promise.allSettled([domainClient.close(), apiConnection.close()]);
      process.exit(0);
    });
  };
  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

main().catch((error) => {
  console.error('Failed to start:', error);
  process.exit(1);
});
