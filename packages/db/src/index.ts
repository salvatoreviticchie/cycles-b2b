import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from './generated/prisma/client';

// Next.js dev-mode hot-reloading re-evaluates this module on every file
// change; without caching the client on `globalThis`, each reload creates a
// brand new PrismaClient (and a brand new pg connection pool) that's never
// closed, leaking connections until Postgres.app's connection handling
// degrades. Standard Prisma-with-Next.js fix: reuse the instance across
// reloads outside production.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

// DATABASE_URL_POOLED (Neon's PgBouncer-fronted connection string) is what
// the running app should use — serverless invocations don't share a process,
// so each one opening its own direct connection can exhaust Postgres's
// connection limit under real concurrency. Falls back to DATABASE_URL for
// local dev, where there's no pooler and only one process ever connects.
const runtimeConnectionString = process.env.DATABASE_URL_POOLED ?? process.env.DATABASE_URL;

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({ adapter: new PrismaPg({ connectionString: runtimeConnectionString }) });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}
export * from './generated/prisma/client';
export * from './notes';
export * from './accounts';
export * from './contacts';
export * from './customers';
export * from './retail-sales';
export * from './frames';
export * from './wheelsets';
export * from './groupsets';
export * from './bikes';
export * from './bike-assets';
export * from './products';
export * from './price-books';
export * from './price-book-entries';
export * from './contracts';
export * from './orders';
export * from './shipments';
export * from './assortments';
export * from './stock';
export * from './replenishment';
export * from './dashboard';
export * from './store-visits';
export * from './promotions';
