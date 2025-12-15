require('dotenv').config();

/**
 * @type { Object.<string, import("knex").Knex.Config> }
 */
module.exports = {

  development: {
    client: 'pg',
    connection: process.env.DATABASE_URL || {
      host: process.env.PGHOST || process.env.DB_HOST || '127.0.0.1',
      port: parseInt(process.env.PGPORT || process.env.DB_PORT) || 5432,
      user: process.env.PGUSER || process.env.DB_USER || 'postgres',
      password: String(process.env.PGPASSWORD || process.env.DB_PASSWORD || ''),
      database: process.env.PGDATABASE || process.env.DB_NAME || 'kanha_lms'
    },
    migrations: {
      directory: './migrations',
      tableName: 'knex_migrations'
    },
    seeds: {
      directory: './seeds'
    },
    pool: {
      min: 2,
      max: 10
    }
  },

  production: {
    client: 'pg',
    connection: process.env.DATABASE_URL || {
      host: process.env.PGHOST || process.env.DB_HOST || '127.0.0.1',
      port: parseInt(process.env.PGPORT || process.env.DB_PORT) || 5432,
      user: process.env.PGUSER || process.env.DB_USER || 'postgres',
      password: String(process.env.PGPASSWORD || process.env.DB_PASSWORD || ''),
      database: process.env.PGDATABASE || process.env.DB_NAME || 'kanha_lms'
    },
    migrations: {
      directory: './migrations',
      tableName: 'knex_migrations'
    },
    seeds: {
      directory: './seeds'
    },
    pool: {
      min: 2,
      max: 10
    }
  }

};
