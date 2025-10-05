import 'dotenv/config';
import { drizzle } from 'drizzle-orm/node-postgres';
import * as authSchema from './schema/auth';
import * as leadsSchema from './schema/leads';

export const db = drizzle(process.env.DATABASE_URL!, {
  schema: { ...authSchema, ...leadsSchema },
});

export * from './schema/auth';
export * from './schema/leads';