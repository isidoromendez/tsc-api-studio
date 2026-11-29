import jwt, { type SignOptions } from 'jsonwebtoken';

export interface TokenPayload {
  /** User id. */
  sub: string;
  email: string;
}

export interface TokenService {
  sign(payload: TokenPayload): string;
  /** Returns the payload, or throws if the token is invalid or expired. */
  verify(token: string): TokenPayload;
}

export function createTokenService(secret: string, expiresIn: string): TokenService {
  return {
    sign: (payload) =>
      jwt.sign({ email: payload.email }, secret, {
        subject: payload.sub,
        expiresIn: expiresIn as SignOptions['expiresIn'],
        algorithm: 'HS256',
      }),
    verify: (token) => {
      const decoded = jwt.verify(token, secret, { algorithms: ['HS256'] });
      if (typeof decoded === 'string' || !decoded.sub || typeof decoded.email !== 'string') {
        throw new Error('Unexpected token payload');
      }
      return { sub: decoded.sub, email: decoded.email };
    },
  };
}
