const { execSync } = require('child_process');
const { readFileSync, readdirSync } = require('fs');
const { join } = require('path');
const { Client } = require('pg');

async function runMigrations() {
  const client = new Client({
    connectionString: process.env.DATABASE_URL,
  });

  try {
    await client.connect();
    console.log('Connected to database');

    await client.query(`
      CREATE TABLE IF NOT EXISTS "_prisma_migrations" (
        id VARCHAR(36) PRIMARY KEY,
        checksum VARCHAR(64) NOT NULL,
        finished_at TIMESTAMPTZ,
        migration_name VARCHAR(255) NOT NULL,
        logs TEXT,
        rolled_back_at TIMESTAMPTZ,
        started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
        applied_steps_count INTEGER NOT NULL DEFAULT 0
      );
    `);

    const migrationsDir = join(__dirname, 'prisma', 'migrations');
    const migrations = readdirSync(migrationsDir).filter(f => f !== 'migration_lock.toml').sort();

    for (const migration of migrations) {
      const migrationPath = join(migrationsDir, migration, 'migration.sql');
      const sql = readFileSync(migrationPath, 'utf8');

      const existing = await client.query(
        'SELECT id FROM "_prisma_migrations" WHERE migration_name = $1',
        [migration]
      );

      if (existing.rows.length === 0) {
        console.log(`Applying migration: ${migration}`);
        await client.query(sql);
        await client.query(
          'INSERT INTO "_prisma_migrations" (id, checksum, migration_name, applied_steps_count) VALUES ($1, $2, $3, 1)',
          [require('crypto').randomUUID(), '', migration]
        );
        console.log(`✓ Applied: ${migration}`);
      }
    }

    console.log('All migrations applied');
  } catch (error) {
    console.error('Migration error:', error);
    process.exit(1);
  } finally {
    await client.end();
  }
}

runMigrations();
