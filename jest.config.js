module.exports = {
  clearMocks: true,
  preset: 'ts-jest',
  testEnvironment: 'node',
  setupFilesAfterEnv: ['<rootDir>/prisma/__tests__/jest.setup.ts'],
  roots: ['<rootDir>/prisma'],
  testMatch: ['**/__tests__/**/*.test.ts'],
  moduleFileExtensions: ['ts', 'js'],
  collectCoverageFrom: [
    'prisma/**/*.ts',
    '!prisma/**/*.test.ts',
    '!prisma/migrations/**',
  ],
};
