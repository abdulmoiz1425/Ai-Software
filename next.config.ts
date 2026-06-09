import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Opt these packages out of server-side bundling so Next.js (Turbopack)
  // loads them via native require() at runtime instead of inlining them.
  // This resolves the import.meta.url / CJS-ESM clash in the generated
  // Prisma client (src/generated/prisma/client.ts).
  // @prisma/client is already on the auto-exclude list; the adapter and
  // pg driver are added explicitly so their Node-only APIs are never
  // bundled into the server component graph.
  serverExternalPackages: ['@prisma/client', '@prisma/adapter-pg', 'pg'],
};

export default nextConfig;
