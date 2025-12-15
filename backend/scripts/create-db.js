require('dotenv').config();
const { Client } = require('pg');

/**
 * Creates the database if it doesn't exist
 */
async function createDatabase() {
    // Parse connection details from DATABASE_URL or environment variables
    let dbConfig = {};
    
    if (process.env.DATABASE_URL) {
        // Parse DATABASE_URL: postgresql://user:password@host:port/database
        // Replace postgresql:// with http:// temporarily for URL parsing
        const urlStr = process.env.DATABASE_URL.replace(/^postgresql:\/\//, 'http://');
        const url = new URL(urlStr);
        dbConfig = {
            host: url.hostname,
            port: parseInt(url.port) || 5433,
            user: url.username || 'postgres',
            password: url.password || '',
            database: 'postgres' // Connect to default postgres database to create the target database
        };
    } else {
        dbConfig = {
            host: process.env.PGHOST || process.env.DB_HOST || '127.0.0.1',
            port: parseInt(process.env.PGPORT || process.env.DB_PORT) || 5432,
            user: process.env.PGUSER || process.env.DB_USER || 'postgres',
            password: String(process.env.PGPASSWORD || process.env.DB_PASSWORD || ''),
            database: 'postgres' // Connect to default postgres database
        };
    }

    let targetDatabase;
    if (process.env.DATABASE_URL) {
        // Parse DATABASE_URL to extract database name
        const urlStr = process.env.DATABASE_URL.replace(/^postgresql:\/\//, 'http://');
        const url = new URL(urlStr);
        targetDatabase = url.pathname.slice(1); // Remove leading /
    } else {
        targetDatabase = process.env.PGDATABASE || process.env.DB_NAME || 'kanha_lms';
    }

    // Skip database creation if using default 'postgres' database
    if (targetDatabase === 'postgres') {
        console.log(`📦 Using default "postgres" database (no creation needed)`);
        return;
    }

    console.log(`📦 Checking if database "${targetDatabase}" exists...`);

    const client = new Client(dbConfig);

    try {
        await client.connect();
        console.log('✅ Connected to PostgreSQL server');

        // Check if database exists
        const checkResult = await client.query(
            `SELECT 1 FROM pg_database WHERE datname = $1`,
            [targetDatabase]
        );

        if (checkResult.rows.length > 0) {
            console.log(`✅ Database "${targetDatabase}" already exists`);
            await client.end();
            return;
        }

        // Create the database (escape database name to prevent SQL injection)
        console.log(`🔨 Creating database "${targetDatabase}"...`);
        // Use identifier quoting to safely handle database names
        const escapedDbName = `"${targetDatabase.replace(/"/g, '""')}"`;
        await client.query(`CREATE DATABASE ${escapedDbName}`);
        console.log(`✅ Database "${targetDatabase}" created successfully!`);
        
        await client.end();
    } catch (error) {
        console.error('❌ Error creating database:', error.message);
        await client.end();
        throw error;
    }
}

// Run if called directly
if (require.main === module) {
    createDatabase()
        .then(() => {
            console.log('✅ Database setup completed');
            process.exit(0);
        })
        .catch((error) => {
            console.error('❌ Database setup failed:', error.message);
            process.exit(1);
        });
}

module.exports = { createDatabase };

