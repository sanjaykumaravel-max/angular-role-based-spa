import { Collection, MongoClient } from 'mongodb';
import { CreateUserPayload, RecordItem, Role, User } from '../core/models';
import { DataRepository, makeUserId } from './repository.types';

interface MongoOptions {
  uri: string;
  dbName: string;
}

export class MongoRepository implements DataRepository {
  readonly mode = 'mongo' as const;
  private client: MongoClient;
  private users!: Collection<User>;
  private records!: Collection<RecordItem>;

  constructor(private options: MongoOptions) {
    this.client = new MongoClient(this.options.uri);
  }

  async initialize(): Promise<void> {
    await this.client.connect();
    const db = this.client.db(this.options.dbName);
    this.users = db.collection<User>('users');
    this.records = db.collection<RecordItem>('records');
  }

  async getUserForLogin(userId: string, password: string, role: Role): Promise<User | null> {
    return this.users.findOne({ userId: new RegExp(`^${userId}$`, 'i'), password, role } as any);
  }

  async getUserByUserId(userId: string): Promise<User | null> {
    return this.users.findOne({ userId });
  }

  async getRecordsForUser(userId: string, role: Role): Promise<RecordItem[]> {
    if (role === 'ADMIN') {
      return this.records.find().toArray();
    }
    return this.records.find({ $or: [{ ownerUserId: userId }, { classification: 'USER' }] }).toArray();
  }

  async getAllUsers(): Promise<User[]> {
    return this.users.find().toArray();
  }

  async createUser(payload: CreateUserPayload): Promise<User> {
    const newUser: User = { id: makeUserId(), ...payload };
    await this.users.insertOne(newUser);
    return newUser;
  }

  async deleteUser(userId: string): Promise<boolean> {
    const result = await this.users.deleteOne({ userId });
    return result.deletedCount > 0;
  }
}
