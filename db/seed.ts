import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import { items } from './schema';
const userId = process.env.SEED_USER_ID;
if (!userId?.startsWith('user_') || userId === 'user_replace') throw new Error('Set SEED_USER_ID');
const db = drizzle(neon(process.env.DATABASE_URL!));
// Fixed ID keeps re-runs idempotent
await db.insert(items).values({ id:'00000000-0000-4000-8000-000000000001', userId, kind:'prompt', title:'Summarize a thread', description:'Short recap', tags:'writing', content:'Summarize this thread in five bullets.' }).onConflictDoNothing();
