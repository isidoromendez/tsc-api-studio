/** @type {import('jest').Config} */
const common = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/src'],
};

module.exports = {
  projects: [
    { ...common, displayName: 'unit', testMatch: ['**/*.spec.ts'], testPathIgnorePatterns: ['\\.int\\.spec\\.ts$'] },
    // Needs MongoDB binaries (downloaded by mongodb-memory-server on first run).
    // The npm scripts run Jest with --experimental-vm-modules: MongoDB driver 7 loads its
    // runtime adapters with a dynamic import(), which Jest's sandbox rejects otherwise.
    { ...common, displayName: 'integration', testMatch: ['**/*.int.spec.ts'] },
  ],
  collectCoverageFrom: ['src/**/*.ts', '!src/**/*.spec.ts', '!src/test/**', '!src/main.ts'],
};
