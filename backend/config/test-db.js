const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') }); // load from backend root
const { Client } = require('pg');

// DEBUG: show loaded env variables
console.log('Loaded ENV variables:');
console.log('DATABASE_URL:', process.env.DATABASE_URL ? '***' : '(not set)');
console.log('DB_HOST:', process.env.DB_HOST);
console.log('DB_USER:', process.env.DB_USER);
console.log('DB_PASSWORD:', process.env.DB_PASSWORD ? '***' : '(empty)');
console.log('DB_NAME:', process.env.DB_NAME);

// Create connection
const client = new Client(
    process.env.DATABASE_URL || {
        host: process.env.DB_HOST || '127.0.0.1',
        port: parseInt(process.env.DB_PORT) || 5433,
        user: process.env.DB_USER || 'postgres',
        password: String(process.env.DB_PASSWORD || ''),
        database: process.env.DB_NAME || 'kanha_lms'
    }
);

// Attempt connection
client.connect()
    .then(() => {
        console.log('✅ Connected to PostgreSQL successfully!');
        return client.query('SELECT NOW()');
    })
    .then((result) => {
        console.log('Database time:', result.rows[0].now);
        client.end();
    })
    .catch((err) => {
        console.error('❌ Connection failed:', err.message);
        client.end();
    });
