import type { RequestHandler } from 'express';
import { HttpError } from '../errors/http-error';
import type { TokenPayload, TokenService } from '../utils/tokens';

declare module 'express-serve-static-core' {
  interface Request {
    user?: TokenPayload;
  }
}

/** Requires `Authorization: Bearer <token>`; sets `req.user` or answers 401. */
export function requireAuth(tokens: TokenService): RequestHandler {
  return (req, _res, next) => {
    const [scheme, token] = (req.headers.authorization ?? '').split(' ');
    if (scheme !== 'Bearer' || !token) {
      next(new HttpError(401, 'Missing bearer token'));
      return;
    }
    try {
      req.user = tokens.verify(token);
      next();
    } catch {
      next(new HttpError(401, 'Invalid or expired token'));
    }
  };
}
