require('dotenv').config();
const app = require('./app');
const db = require('./config/db');

const PORT = process.env.PORT || 3000;

// Test PostgreSQL Connection
db.raw('SELECT 1 as test')
    .then(() => {
        console.log('✅ PostgreSQL database connected successfully.');
        console.log(`📍 Connected to: ${process.env.DATABASE_URL ? 'DATABASE_URL' : process.env.DB_NAME || 'kanha_lms'} on port ${process.env.DB_PORT || 5433}`);
        app.listen(PORT, () => {
            console.log(`🚀 Server running on port ${PORT}`);
        });
    })
    .catch((err) => {
        console.error('❌ PostgreSQL database connection failed:');
        console.error('Error details:', err.message);
        if (err.code === 'ECONNREFUSED') {
            console.error('💡 Make sure PostgreSQL is running on port 5433');
            console.error('💡 Verify DATABASE_URL is correct: postgresql://postgres:1234@localhost:5433/kanha_lms');
        }
        process.exit(1);
    });
