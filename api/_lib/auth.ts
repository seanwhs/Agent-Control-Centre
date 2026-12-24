import { verifyToken } from '@clerk/backend';
import { ApiError } from './errors.js';
export async function requireAuth(req: Request): Promise<string> {
  const token = req.headers.get('authorization')?.match(/^Bearer (.+)$/)?.[1];
  const denied = new ApiError(401,'UNAUTHORIZED','Sign in to continue');
  if (!token) throw denied;
  const parties = process.env.AUTHORIZED_PARTIES?.split(',');
  try {
    const claims = await verifyToken(token, { secretKey: process.env.CLERK_SECRET_KEY, authorizedParties: parties });
    return claims.sub;
  } catch { throw denied; }
}
