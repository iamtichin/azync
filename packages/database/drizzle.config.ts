import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  dialect: 'postgresql',
  schema: './src/schema.ts',
  out: './drizzle',
  dbCredentials: {
    url: process.env.MIGRATOR_DATABASE_URL ?? 'postgres://migrator:placeholder@127.0.0.1:15432/azync_dev_local',
  },
});
