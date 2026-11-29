import { HttpError } from '../../errors/http-error';
import type { PublicUser, User } from '../../interfaces/user';
import { hashPassword, verifyPassword } from '../../utils/password';
import type { TokenService } from '../../utils/tokens';
import type { UserModel } from './user.model';

export interface AuthService {
  register(user: User): Promise<PublicUser>;
  login(credentials: { email: string; password: string }): Promise<{ token: string; user: PublicUser }>;
}

const toPublic = (doc: { _id: unknown; name: string; email: string; description?: string }): PublicUser => ({
  id: String(doc._id),
  name: doc.name,
  email: doc.email,
  ...(doc.description ? { description: doc.description } : {}),
});

export function createAuthService(users: UserModel, tokens: TokenService): AuthService {
  return {
    async register(user) {
      const email = user.email.toLowerCase();
      if (await users.exists({ email })) {
        throw new HttpError(409, 'Email already registered');
      }
      try {
        const created = await users.create({ ...user, email, password: await hashPassword(user.password) });
        return toPublic(created);
      } catch (error) {
        // Two registrations racing for the same email: the unique index decides.
        if ((error as { code?: number }).code === 11000) throw new HttpError(409, 'Email already registered');
        throw error;
      }
    },

    async login({ email, password }) {
      const user = await users.findOne({ email: email.toLowerCase() }).lean();
      // Same message for unknown email and wrong password: do not reveal which emails exist.
      if (!user || !(await verifyPassword(password, user.password))) {
        throw new HttpError(401, 'Invalid credentials');
      }
      const publicUser = toPublic(user);
      return { token: tokens.sign({ sub: publicUser.id, email: publicUser.email }), user: publicUser };
    },
  };
}
