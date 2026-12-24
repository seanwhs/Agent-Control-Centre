import { ZodError, z } from 'zod';
export class ApiError extends Error {
  constructor(public status: number, public code: string, message: string) { super(message); }
}
export const ok = (data: unknown, status = 200) => Response.json({ data }, { status });
export async function handle(fn: () => Promise<Response>) {
  try { return await fn(); } catch (e) {
    if (e instanceof ZodError) return Response.json({ error:{ code:'VALIDATION', message:'Check the highlighted fields', fieldErrors: z.flattenError(e).fieldErrors } }, { status:400 });
    if (e instanceof ApiError) return Response.json({ error:{ code:e.code, message:e.message } }, { status:e.status });
    console.error(e);
    return Response.json({ error:{ code:'INTERNAL', message:'Something went wrong. Try again.' } }, { status:500 });
  }
}
