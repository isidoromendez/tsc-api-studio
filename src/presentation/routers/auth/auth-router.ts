import { Router } from 'express';
import { z } from 'zod';
import type { AuthService } from '../../services/auth/auth.service';

const registerSchema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.email(),
  password: z.string().min(8).max(72), // bcrypt only uses the first 72 bytes
  description: z.string().max(500).optional(),
});

const loginSchema = z.object({
  email: z.email(),
  password: z.string().min(1).max(72),
});

export default function AuthRouter(auth: AuthService): Router {
  const router = Router();

  router.post('/register', async (req, res) => {
    const user = await auth.register(registerSchema.parse(req.body));
    res.status(201).json(user);
  });

  router.post('/login', async (req, res) => {
    res.json(await auth.login(loginSchema.parse(req.body)));
  });

  return router;
}
