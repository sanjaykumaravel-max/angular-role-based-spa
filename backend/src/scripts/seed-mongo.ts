import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { MongoClient } from 'mongodb';
import { DbSchema } from '../core/models';

const uri = process.env.MONGO_URI;
const dbName = process.env.MONGO_DB_NAME ?? 'spa_demo';
const reset = process.argv.includes('--reset');

if (!uri) {
  console.error('MONGO_URI is required to seed MongoDB.');
  process.exit(1);
}

const dbPath = path.join(__dirname, '..', '..', 'data', 'db.json');
const raw = fs.readFileSync(dbPath, 'utf-8');
const seed = JSON.parse(raw) as DbSchema;

const run = async (): Promise<void> => {
  const client = new MongoClient(uri);

  try {
    await client.connect();
    const db = client.db(dbName);
    const users = db.collection('users');
    const records = db.collection('records');

    if (reset) {
      await users.deleteMany({});
      await records.deleteMany({});
      console.log('Existing Mongo data cleared.');
    }

    for (const user of seed.users) {
      await users.updateOne({ userId: user.userId }, { $set: user }, { upsert: true });
    }

    for (const record of seed.records) {
      await records.updateOne({ id: record.id }, { $set: record }, { upsert: true });
    }

    console.log(`Seed complete. Users: ${seed.users.length}, Records: ${seed.records.length}, DB: ${dbName}`);
  } finally {
    await client.close();
  }
};

run().catch((error) => {
  console.error('Mongo seed failed:', error);
  process.exit(1);
});
