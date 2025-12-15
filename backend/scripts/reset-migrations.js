require('dotenv').config();
const knex = require('knex');
const knexConfig = require('../knexfile');

/**
 * Reset migration state - mark all migrations as complete without running them
 * Use this when tables already exist but migration tracking is missing
 */
async function resetMigrations() {
    console.log('🔄 RESETTING MIGRATION STATE\n');
    console.log('='.repeat(60));
    
    const environment = process.env.NODE_ENV || 'development';
    const config = knexConfig[environment];
    const db = knex(config);
    
    try {
        // Check current database
        const dbInfo = await db.raw('SELECT current_database() as db_name');
        console.log(`📍 Database: ${dbInfo.rows[0].db_name}\n`);
        
        // Check if knex_migrations table exists
        const migrationsTableExists = await db.raw(`
            SELECT EXISTS (
                SELECT FROM information_schema.tables 
                WHERE table_schema = 'public' 
                AND table_name = 'knex_migrations'
            );
        `);
        
        if (!migrationsTableExists.rows[0].exists) {
            console.log('1️⃣  Creating knex_migrations table...');
            await db.migrate.latest();
            console.log('   ✅ Created knex_migrations table');
        } else {
            console.log('1️⃣  knex_migrations table exists');
        }
        
        // Check existing migrations
        const existingMigrations = await db('knex_migrations').select('*');
        console.log(`\n2️⃣  Found ${existingMigrations.length} existing migration records`);
        
        // Get the migration file name
        const migrationName = '20240101000000_initial_schema.js';
        const migrationExists = existingMigrations.some(m => m.name === migrationName);
        
        if (migrationExists) {
            console.log(`   ⚠️  Migration "${migrationName}" is already recorded`);
            console.log('   💡 This means Knex thinks the migration ran, but tables might be missing');
        } else {
            console.log(`   ℹ️  Migration "${migrationName}" is NOT recorded`);
            console.log('   💡 Will mark it as complete');
        }
        
        // Check if tables actually exist
        const tables = await db.raw(`
            SELECT table_name 
            FROM information_schema.tables 
            WHERE table_schema = 'public' 
            AND table_type = 'BASE TABLE'
            AND table_name NOT LIKE 'knex%'
            ORDER BY table_name;
        `);
        
        console.log(`\n3️⃣  Found ${tables.rows.length} tables in database`);
        if (tables.rows.length > 0) {
            tables.rows.forEach(table => {
                console.log(`      - ${table.table_name}`);
            });
        }
        
        // If tables exist but migration not recorded, mark it as complete
        if (tables.rows.length > 0 && !migrationExists) {
            console.log('\n4️⃣  Marking migration as complete (tables already exist)...');
            const maxBatch = await db('knex_migrations').max('batch as max').first();
            const nextBatch = (maxBatch?.max || 0) + 1;
            
            await db('knex_migrations').insert({
                name: migrationName,
                batch: nextBatch
            });
            console.log('   ✅ Migration marked as complete');
        } else if (tables.rows.length === 0 && migrationExists) {
            console.log('\n4️⃣  Tables missing but migration recorded - rolling back...');
            await db.migrate.rollback();
            console.log('   ✅ Rolled back migration');
            console.log('   💡 Now you can run: npm run migrate');
        } else if (tables.rows.length > 0 && migrationExists) {
            console.log('\n4️⃣  Both tables and migration exist - everything is in sync!');
            console.log('   ✅ No action needed');
        } else {
            console.log('\n4️⃣  Clean state - ready for fresh migration');
        }
        
        await db.destroy();
        
        console.log('\n' + '='.repeat(60));
        console.log('✅ Migration state reset complete!\n');
        
    } catch (error) {
        console.error('\n❌ ERROR:', error.message);
        console.error(error.stack);
        await db.destroy();
        process.exit(1);
    }
}

resetMigrations();

