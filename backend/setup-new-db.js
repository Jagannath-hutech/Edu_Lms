require('dotenv').config();
const { createDatabase } = require('./scripts/create-db');
const db = require('./config/db');
const knex = require('knex');
const knexConfig = require('./knexfile');

/**
 * Complete setup for new database:
 * 1. Create database if it doesn't exist
 * 2. Run migrations (create all tables)
 * 3. Run seeds (populate data)
 */
async function setupNewDatabase() {
    console.log('🚀 SETTING UP NEW DATABASE\n');
    console.log('='.repeat(60));
    
    try {
        // 1. Create database (skip if using default 'postgres' database)
        console.log('\n1️⃣  Checking database...');
        const targetDb = process.env.PGDATABASE || process.env.DB_NAME || 'kanha_lms';
        if (targetDb === 'postgres') {
            console.log('   ℹ️  Using default "postgres" database (no creation needed)');
        } else {
            await createDatabase();
        }
        
        // 2. Run migrations
        console.log('\n2️⃣  Running migrations (creating tables)...');
        const environment = process.env.NODE_ENV || 'development';
        const config = knexConfig[environment];
        const migrationKnex = knex(config);
        
        await migrationKnex.migrate.latest();
        console.log('   ✅ Migrations completed - All tables created!');
        
        // 3. Run seeds
        console.log('\n3️⃣  Running seeds (populating data)...');
        await migrationKnex.seed.run();
        console.log('   ✅ Seeds completed - Data populated!');
        
        // 4. Verify setup
        console.log('\n4️⃣  Verifying setup...');
        const tables = await migrationKnex.raw(`
            SELECT table_name 
            FROM information_schema.tables 
            WHERE table_schema = 'public' 
            AND table_type = 'BASE TABLE'
            ORDER BY table_name;
        `);
        
        console.log(`   ✅ Found ${tables.rows.length} tables:`);
        tables.rows.forEach(table => {
            console.log(`      - ${table.table_name}`);
        });
        
        // Count records
        const usersCount = await migrationKnex('users').count('* as count').first();
        const deptsCount = await migrationKnex('departments').count('* as count').first();
        
        console.log(`\n   📊 Data counts:`);
        console.log(`      - Users: ${usersCount.count}`);
        console.log(`      - Departments: ${deptsCount.count}`);
        
        await migrationKnex.destroy();
        
        console.log('\n' + '='.repeat(60));
        console.log('✅ DATABASE SETUP COMPLETE!');
        console.log('='.repeat(60));
        console.log('\n🎉 All tables created and data populated successfully!\n');
        
    } catch (error) {
        console.error('\n❌ SETUP ERROR:', error.message);
        console.error(error.stack);
        process.exit(1);
    }
}

setupNewDatabase();

