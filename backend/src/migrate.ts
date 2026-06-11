import { Umzug, SequelizeStorage } from 'umzug';
import sequelize from './config/database';

export const migrator = new Umzug({
  migrations: {
    glob: ['migrations/*.ts', { cwd: __dirname }],
  },
  context: sequelize.getQueryInterface(),
  storage: new SequelizeStorage({ sequelize }),
  logger: console,
});

export type Migration = typeof migrator._types.migration;

async function migrate() {
  try {
    await sequelize.authenticate();
    console.log('Connected to database.');

    await migrator.up();
    
    console.log('All migrations complete.');
    process.exit(0);
  } catch (err) {
    console.error('Migration failed:', err);
    process.exit(1);
  }
}

if (require.main === module) {
  migrate();
}
