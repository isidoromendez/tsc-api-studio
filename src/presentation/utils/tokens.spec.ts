import jwt from 'jsonwebtoken';
import { createTokenService } from './tokens';

describe('token service', () => {
  const tokens = createTokenService('a-secret-a-secret-a-secret-a-secret', '1h');

  test('signs and verifies', () => {
    const token = tokens.sign({ sub: 'u1', email: 'ada@example.com' });
    expect(tokens.verify(token)).toStrictEqual({ sub: 'u1', email: 'ada@example.com' });
  });

  test('rejects tokens signed with another secret', () => {
    const other = createTokenService('another-secret-another-secret-1234', '1h');
    expect(() => tokens.verify(other.sign({ sub: 'u1', email: 'ada@example.com' }))).toThrow();
  });

  test('rejects expired tokens', () => {
    const expired = jwt.sign({ email: 'ada@example.com', exp: Math.floor(Date.now() / 1000) - 10 }, 'a-secret-a-secret-a-secret-a-secret', {
      subject: 'u1',
    });
    expect(() => tokens.verify(expired)).toThrow();
  });

  test('rejects the "none" algorithm', () => {
    const unsigned = jwt.sign({ email: 'ada@example.com' }, '', { algorithm: 'none', subject: 'u1' });
    expect(() => tokens.verify(unsigned)).toThrow();
  });
});
