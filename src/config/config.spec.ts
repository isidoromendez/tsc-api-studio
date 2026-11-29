import { loadConfig } from '.';

describe('loadConfig', () => {
  test('has development defaults', () => {
    const config = loadConfig({});
    expect(config).toMatchObject({ env: 'development', port: 3002, jwtExpiresIn: '2h' });
    expect(config.jwtSecret).toBeTruthy();
  });

  test('reads the environment', () => {
    const config = loadConfig({ NODE_ENV: 'test', PORT: '4000', DOMAIN_MONGO_DB: 'other' });
    expect(config).toMatchObject({ env: 'test', port: 4000, domainMongoDb: 'other' });
  });

  test('refuses to start in production without a strong JWT secret', () => {
    expect(() => loadConfig({ NODE_ENV: 'production' })).toThrow(/JWT_SECRET/);
    expect(() => loadConfig({ NODE_ENV: 'production', JWT_SECRET: 'short' })).toThrow(/JWT_SECRET/);
    expect(loadConfig({ NODE_ENV: 'production', JWT_SECRET: 'x'.repeat(32) }).env).toBe('production');
  });
});
