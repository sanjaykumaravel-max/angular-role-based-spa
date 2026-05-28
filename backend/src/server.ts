import 'dotenv/config';
import express, { NextFunction, Request, Response } from 'express';
import cors from 'cors';
import { CreateUserPayload, Role } from './core/models';
import { createRepository } from './repositories';
import { toSafeUser } from './repositories/repository.types';

const app = express();
const port = Number(process.env.PORT ?? 3000);

app.use(cors());
app.use(express.json());

const getDelay = (req: Request): number => {
  const delay = Number(req.query.delay ?? 0);
  return Number.isNaN(delay) ? 0 : Math.max(0, delay);
};

const applyDelay = async (req: Request): Promise<void> => {
  const delay = getDelay(req);
  if (delay > 0) {
    await new Promise((resolve) => setTimeout(resolve, delay));
  }
};

const getRoleHeader = (req: Request): Role | null => {
  const role = req.header('x-user-role');
  if (role === 'ADMIN' || role === 'GENERAL_USER') {
    return role;
  }
  return null;
};

const start = async (): Promise<void> => {
  const repository = await createRepository();

  const adminOnly = (req: Request, res: Response, next: NextFunction): void => {
    if (getRoleHeader(req) !== 'ADMIN') {
      res.status(403).json({ message: 'Admin access required' });
      return;
    }
    next();
  };

  app.get('/api/health', async (req, res) => {
    await applyDelay(req);
    res.json({
      status: 'ok',
      at: new Date().toISOString(),
      persistenceMode: repository.mode
    });
  });

  app.get('/', (_req, res) => {
    res.json({
      message: 'Dummy API is running',
      docs: {
        health: '/api/health',
        login: '/api/auth/login',
        profile: '/api/users/me?userId=Issac',
        records: '/api/records?userId=Issac&role=GENERAL_USER'
      }
    });
  });

  app.post('/api/auth/login', async (req, res) => {
    await applyDelay(req);
    const { userId, password, role } = req.body as { userId: string; password: string; role: Role };

    const user = await repository.getUserForLogin(String(userId), String(password), role);
    if (!user) {
      res.status(401).json({ message: 'Invalid credentials or role mismatch' });
      return;
    }

    res.json({ token: `${user.userId}-token`, user: toSafeUser(user) });
  });

  app.get('/api/users/me', async (req, res) => {
    await applyDelay(req);
    const userId = String(req.query.userId ?? '');
    const user = await repository.getUserByUserId(userId);

    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }

    res.json(toSafeUser(user));
  });

  app.get('/api/records', async (req, res) => {
    await applyDelay(req);
    const userId = String(req.query.userId ?? '');
    const role = String(req.query.role ?? 'GENERAL_USER') as Role;
    const records = await repository.getRecordsForUser(userId, role);
    res.json(records);
  });

  app.get('/api/admin/users', adminOnly, async (req, res) => {
    await applyDelay(req);
    const users = await repository.getAllUsers();
    res.json(users.map((user) => toSafeUser(user)));
  });

  app.post('/api/admin/users', adminOnly, async (req, res) => {
    await applyDelay(req);
    const payload = req.body as CreateUserPayload;

    if (!payload.userId || !payload.password || !payload.name || !payload.role) {
      res.status(400).json({ message: 'Missing required fields' });
      return;
    }

    const existing = await repository.getUserByUserId(payload.userId);
    if (existing) {
      res.status(409).json({ message: 'User ID already exists' });
      return;
    }

    const created = await repository.createUser(payload);
    res.status(201).json(toSafeUser(created));
  });

  app.delete('/api/admin/users/:userId', adminOnly, async (req, res) => {
    await applyDelay(req);
    const userId = String(req.params.userId);
    const user = await repository.getUserByUserId(userId);

    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }

    if (user.role === 'ADMIN') {
      res.status(400).json({ message: 'Cannot delete admin users in this demo' });
      return;
    }

    await repository.deleteUser(userId);
    res.status(204).send();
  });

  app.listen(port, () => {
    console.log(`Dummy API running at http://localhost:${port}`);
    console.log(`Persistence mode: ${repository.mode}`);
  });
};

start().catch((error) => {
  console.error('Failed to start API server:', error);
  process.exit(1);
});
