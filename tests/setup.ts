import { PrismaClient } from '@prisma/client';

// Create a global prisma instance to be used across tests
const prisma = new PrismaClient({
  // Log in test mode
  log: process.env.NODE_ENV === 'test' ? ['query', 'info', 'warn', 'error'] : [],
});

// Export for use in tests
export default prisma;

// Clean up database before each test
beforeAll(async () => {
  // This will be called before any tests run
});

afterAll(async () => {
  // Disconnect from database after all tests
  await prisma.$disconnect();
});

// Clean up after each test
afterEach(async () => {
  // Clean up test data
  await prisma.user.deleteMany({
    where: {
      OR: [
        { email: { contains: 'test' } },
        { email: { contains: 'example.com' } },
      ],
    },
  });

  await prisma.refreshToken.deleteMany();
  
  await prisma.session.deleteMany();
  
  await prisma.auditLog.deleteMany();
});

// Mock console methods to reduce test noise
global.console = {
  ...console,
  log: jest.fn(),
  debug: jest.fn(),
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
};