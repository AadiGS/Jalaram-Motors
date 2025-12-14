// Test setup file
// This runs before all tests

beforeAll(async () => {
  // Setup test environment
  process.env.NODE_ENV = 'test';
  process.env.LOG_LEVEL = 'error'; // Reduce noise in tests
});

afterAll(async () => {
  // Cleanup after all tests
});

