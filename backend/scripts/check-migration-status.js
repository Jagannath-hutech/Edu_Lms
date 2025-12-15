require('dotenv').config();
const knex = require('knex');
const knexConfig = require('../knexfile');

/**
 * Check migration status and fix issues
 */
async function checkMigrationStatus() {
    console.log('🔍 CHECKING MIGRATION STATUS\n');
    console.log('='.repeat(60));
    
    const environment = process.env.NODE_ENV || 'development';
    const config = knexConfig[environment];
    const db = knex(config);
    
    try {
        // Check current database
        const dbInfo = await db.raw('SELECT current_database() as db_name, current_schema() as schema_name');
        console.log('\n📍 Current Connection:');
        console.log(`   Database: ${dbInfo.rows[0].db_name}`);
        console.log(`   Schema: ${dbInfo.rows[0].schema_name}`);
        
        // Check if knex_migrations table exists
        console.log('\n1️⃣  Checking knex_migrations table...');
        const migrationsTableExists = await db.raw(`
            SELECT EXISTS (
                SELECT FROM information_schema.tables 
                WHERE table_schema = 'public' 
                AND table_name = 'knex_migrations'
            );
        `);
        
        if (migrationsTableExists.rows[0].exists) {
            console.log('   ✅ knex_migrations table exists');
            
            // Check migration records
            const migrations = await db('knex_migrations').select('*').orderBy('id', 'desc');
            console.log(`   📊 Found ${migrations.length} migration records:`);
            migrations.forEach(m => {
                console.log(`      - ${m.name} (batch ${m.batch})`);
            });
        } else {
            console.log('   ⚠️  knex_migrations table does NOT exist');
        }
        
        // Check if tables exist
        console.log('\n2️⃣  Checking if tables exist...');
        const tables = await db.raw(`
            SELECT table_name 
            FROM information_schema.tables 
            WHERE table_schema = 'public' 
            AND table_type = 'BASE TABLE'
            AND table_name NOT LIKE 'knex%'
            ORDER BY table_name;
        `);
        
        if (tables.rows.length > 0) {
            console.log(`   ⚠️  Found ${tables.rows.length} existing tables:`);
            tables.rows.forEach(table => {
                console.log(`      - ${table.table_name}`);
            });
            console.log('\n   💡 Tables already exist! Migration thinks they were created.');
        } else {
            console.log('   ✅ No tables found (clean state)');
        }
        
        // Check if we need to reset
        const hasMigrations = migrationsTableExists.rows[0].exists && 
                            (await db('knex_migrations').count('* as count').first()).count > 0;
        const hasTables = tables.rows.length > 0;
        
        console.log('\n3️⃣  Diagnosis:');
        if (hasMigrations && !hasTables) {
            console.log('   ⚠️  Migration records exist but tables are missing!');
            console.log('   💡 Solution: Reset migration table');
        } else if (hasMigrations && hasTables) {
            console.log('   ⚠️  Both migrations and tables exist!');
            console.log('   💡 Solution: Mark migrations as complete or drop tables');
        } else if (!hasMigrations && hasTables) {
            console.log('   ⚠️  Tables exist but no migration records!');
            console.log('   💡 Solution: Mark migrations as complete');
        } else {
            console.log('   ✅ Clean state - ready for migrations');
        }
        
        await db.destroy();
        
    } catch (error) {
        console.error('\n❌ ERROR:', error.message);
        await db.destroy();
        process.exit(1);
    }
}

checkMigrationStatus();

