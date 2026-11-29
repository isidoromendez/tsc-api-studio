import 'dotenv/config';

export interface Config {
  env: 'development' | 'test' | 'production';
  port: number;
  /** Users and sessions database (presentation layer). */
  apiMongoUrl: string;
  /** Domain database (ships). */
  domainMongoUrl: string;
  domainMongoDb: string;
  jwtSecret: string;
  jwtExpiresIn: string;
  corsOrigin: string;
}

const ENVS = ['development', 'test', 'production'] as const;

export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const nodeEnv = (ENVS as readonly string[]).includes(env.NODE_ENV ?? '')
    ? (env.NODE_ENV as Config['env'])
    : 'development';

  const jwtSecret = env.JWT_SECRET ?? (nodeEnv === 'production' ? '' : 'dev-only-secret-change-me');
  if (nodeEnv === 'production' && jwtSecret.length < 32) {
    throw new Error('JWT_SECRET must be set to at least 32 characters in production');
  }

  return {
    env: nodeEnv,
    port: Number(env.PORT) || 3002,
    apiMongoUrl: env.API_MONGO_URL ?? 'mongodb://localhost:27017/tsc-api',
    domainMongoUrl: env.DOMAIN_MONGO_URL ?? 'mongodb://localhost:27017',
    domainMongoDb: env.DOMAIN_MONGO_DB ?? 'tsc-domain',
    jwtSecret,
    jwtExpiresIn: env.JWT_EXPIRES_IN ?? '2h',
    corsOrigin: env.CORS_ORIGIN ?? '*',
  };
}
