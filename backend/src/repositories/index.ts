import { DataRepository } from './repository.types';
import { LocalJsonRepository } from './local.repository';
import { MongoRepository } from './mongo.repository';

export const createRepository = async (): Promise<DataRepository> => {
  const persistence = (process.env.PERSISTENCE_MODE ?? 'local').toLowerCase();

  if (persistence === 'mongo') {
    const uri = process.env.MONGO_URI;
    const dbName = process.env.MONGO_DB_NAME ?? 'spa_demo';

    if (!uri) {
      throw new Error('MONGO_URI is required when PERSISTENCE_MODE=mongo');
    }

    const repo = new MongoRepository({ uri, dbName });
    await repo.initialize();
    return repo;
  }

  return new LocalJsonRepository();
};
