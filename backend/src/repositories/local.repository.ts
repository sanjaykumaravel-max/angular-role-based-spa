import fs from 'fs';
import path from 'path';
import { CreateUserPayload, DbSchema, Role, User } from '../core/models';
import { DataRepository, filterRecords, makeUserId } from './repository.types';

const dbPath = path.join(__dirname, '..', '..', 'data', 'db.json');

const readDb = (): DbSchema => {
  const raw = fs.readFileSync(dbPath, 'utf-8');
  return JSON.parse(raw) as DbSchema;
};

const writeDb = (payload: DbSchema): void => {
  fs.writeFileSync(dbPath, JSON.stringify(payload, null, 2), 'utf-8');
};

export class LocalJsonRepository implements DataRepository {
  readonly mode = 'local' as const;

  async getUserForLogin(userId: string, password: string, role: Role): Promise<User | null> {
    const db = readDb();
    const found = db.users.find(
      (u) => u.userId.toLowerCase() === userId.toLowerCase() && u.password === password && u.role === role
    );
    return found ?? null;
  }

  async getUserByUserId(userId: string): Promise<User | null> {
    const db = readDb();
    return db.users.find((u) => u.userId === userId) ?? null;
  }

  async getRecordsForUser(userId: string, role: Role) {
    const db = readDb();
    return filterRecords(db, userId, role);
  }

  async getAllUsers(): Promise<User[]> {
    const db = readDb();
    return db.users;
  }

  async createUser(payload: CreateUserPayload): Promise<User> {
    const db = readDb();
    const newUser: User = { id: makeUserId(), ...payload };
    db.users.push(newUser);
    writeDb(db);
    return newUser;
  }

  async deleteUser(userId: string): Promise<boolean> {
    const db = readDb();
    const index = db.users.findIndex((u) => u.userId === userId);
    if (index < 0) {
      return false;
    }
    db.users.splice(index, 1);
    writeDb(db);
    return true;
  }
}
