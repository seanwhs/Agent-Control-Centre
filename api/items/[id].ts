import { and, desc, eq } from 'drizzle-orm';
import { items, versions } from '../../db/schema.js';
import { itemInput, itemPatch } from '../../src/lib/schemas.js';
import { requireAuth } from '../_lib/auth.js';
import { getDb } from '../_lib/db.js';
import { ApiError, handle, ok } from '../_lib/errors.js';
import { body, idFrom } from '../_lib/validation.js';

const missing = () => new ApiError(404,'NOT_FOUND','Item not found');
const owned = async (req: Request) => {
  const userId = await requireAuth(req);
  return and(eq(items.id, idFrom(req)), eq(items.userId, userId));
};
export const GET = (req: Request) => handle(async () => {
  const userId = await requireAuth(req);
  return ok(await getDb().select().from(versions).where(and(eq(versions.itemId, idFrom(req)), eq(versions.userId,userId))).orderBy(desc(versions.createdAt)).limit(20));
});
export const PUT = (req: Request) => handle(async () => {
  const where = await owned(req);
  const input = itemInput.parse(await body(req));
  const db = getDb();
  const [old] = await db.select().from(items).where(where);
  if (!old) throw missing();
  const update = db.update(items).set(input).where(where).returning();
  const { id: itemId, userId, title, description, tags, content } = old;
  if ((['title','description','tags','content'] as const).every(k => old[k] === input[k])) return ok((await update)[0]);
  const [, rows] = await db.batch([db.insert(versions).values({ itemId, userId, title, description, tags, content }), update]);
  return ok(rows[0]);
});
export const PATCH = (req: Request) => handle(async () => {
  const where = await owned(req);
  const { favorite, used } = itemPatch.parse(await body(req));
  const [row] = await getDb().update(items).set({ favorite, lastUsedAt: used ? new Date() : undefined, updatedAt: new Date() }).where(where).returning({ id: items.id });
  if (!row) throw missing();
  return ok(row);
});
export const DELETE = (req: Request) => handle(async () => {
  const [row] = await getDb().delete(items).where(await owned(req)).returning({ id: items.id });
  if (!row) throw missing();
  return ok(row);
});
