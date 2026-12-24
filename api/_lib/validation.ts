import { z } from 'zod';
import { ApiError } from './errors.js';
export async function body(req: Request): Promise<unknown> {
  try { return await req.json(); } catch { throw new ApiError(400,'BAD_JSON','Invalid JSON'); }
}
export const idFrom = (req: Request) => z.uuid().parse(new URL(req.url, 'http://x').pathname.split('/').pop());
