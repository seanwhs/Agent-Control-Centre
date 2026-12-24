import { and, desc, eq, ilike, or, sql } from 'drizzle-orm';
import { items } from '../../db/schema.js';
import { itemInput, kinds } from '../../src/lib/schemas.js';
import { requireAuth } from '../_lib/auth.js';
import { getDb } from '../_lib/db.js';
import { handle, ok } from '../_lib/errors.js';
import { body } from '../_lib/validation.js';

export const GET = (req: Request) => handle(async () => {
  const userId = await requireAuth(req);
  const p = new URL(req.url,'http://x').searchParams;
  const q = (p.get('q') ?? '').slice(0,100).replace(/[\\%_]/g,'\\$&');
  const kind = kinds.find(k => k === p.get('kind'));
  const view = p.get('view');
  const offset = Math.max(0, Math.trunc(Number(p.get('offset')) || 0));
  const like = `%${q}%`;
  return ok(await getDb().select().from(items).where(and(
    eq(items.userId,userId),
    kind && eq(items.kind,kind),
    view === 'favorites' ? eq(items.favorite,true) : undefined,
    q ? or(ilike(items.title,like), ilike(items.description,like), ilike(items.tags,like), ilike(items.content,like)) : undefined,
  )).orderBy(view === 'recent' ? sql`${items.lastUsedAt} desc nulls last` : desc(items.createdAt), desc(items.id)).limit(50).offset(offset));
});
export const POST = (req: Request) => handle(async () => {
  const userId = await requireAuth(req);
  const input = itemInput.parse(await body(req));
  const [row] = await getDb().insert(items).values({ ...input, userId }).returning();
  return ok(row, 201);
});
