import { sql } from 'drizzle-orm';
import { getDb } from './_lib/db.js';
export async function GET() {
  try { await getDb().execute(sql`select 1`); return Response.json({ data:{ db:'ok' } }); }
  catch { return Response.json({ error:{ code:'DB_DOWN', message:'Database unreachable' } }, { status:500 }); }
}
