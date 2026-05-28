import { CreateUserPayload, DbSchema, RecordItem, Role, User } from '../core/models';

export interface DataRepository {
  mode: 'local' | 'mongo';
  getUserForLogin(userId: string, password: string, role: Role): Promise<User | null>;
  getUserByUserId(userId: string): Promise<User | null>;
  getRecordsForUser(userId: string, role: Role): Promise<RecordItem[]>;
  getAllUsers(): Promise<User[]>;
  createUser(payload: CreateUserPayload): Promise<User>;
  deleteUser(userId: string): Promise<boolean>;
}

export const toSafeUser = (user: User): Omit<User, 'password'> => {
  const { password, ...safe } = user;
  return safe;
};

export const makeUserId = (): string => `u${Math.floor(Math.random() * 9000) + 1000}`;

export const filterRecords = (db: DbSchema, userId: string, role: Role): RecordItem[] => {
  if (role === 'ADMIN') {
    return db.records;
  }
  return db.records.filter((record) => record.ownerUserId === userId || record.classification === 'USER');
};
