require('dotenv').config();
const knex = require('knex');
const knexConfig = require('../knexfile');

/**
 * Drop all tables and reset migration state
 * Use this to start fresh
 */
async function dropAllTables() {
    console.log('🗑️  DROPPING ALL TABLES\n');
    console.log('='.repeat(60));
    console.log('⚠️  WARNING: This will delete ALL data!\n');
    
    const environment = process.env.NODE_ENV || 'development';
    const config = knexConfig[environment];
    const db = knex(config);
    
    try {
        // Check current database
        const dbInfo = await db.raw('SELECT current_database() as db_name');
        console.log(`📍 Database: ${dbInfo.rows[0].db_name}\n`);
        
        // Get all tables
        const tables = await db.raw(`
            SELECT table_name 
            FROM information_schema.tables 
            WHERE table_schema = 'public' 
            AND table_type = 'BASE TABLE'
            ORDER BY table_name;
        `);
        
        if (tables.rows.length === 0) {
            console.log('✅ No tables to drop - database is clean\n');
            await db.destroy();
            return;
        }
        
        console.log(`Found ${tables.rows.length} tables to drop:\n`);
        tables.rows.forEach(table => {
            console.log(`   - ${table.table_name}`);
        });
        
        // Drop tables in reverse order (respecting foreign keys)
        const tableOrder = [
            'timetable',
            'teacher_courses',
            'students',
            'classes',
            'courses',
            'teachers',
            'departments',
            'users',
            'knex_migrations_lock',
            'knex_migrations'
        ];
        
        console.log('\n🗑️  Dropping tables...\n');
        
        for (const tableName of tableOrder) {
            const exists = tables.rows.some(t => t.table_name === tableName);
            if (exists) {
                try {
                    await db.schema.dropTableIfExists(tableName);
                    console.log(`   ✅ Dropped: ${tableName}`);
                } catch (err) {
                    console.log(`   ⚠️  Error dropping ${tableName}: ${err.message}`);
                }
            }
        }
        
        // Drop any remaining tables
        const remainingTables = await db.raw(`
            SELECT table_name 
            FROM information_schema.tables 
            WHERE table_schema = 'public' 
            AND table_type = 'BASE TABLE'
            ORDER BY table_name;
        `);
        
        for (const table of remainingTables.rows) {
            try {
                await db.schema.dropTableIfExists(table.table_name);
                console.log(`   ✅ Dropped: ${table.table_name}`);
            } catch (err) {
                console.log(`   ⚠️  Error dropping ${table.table_name}: ${err.message}`);
            }
        }
        
        // Verify
        const finalCheck = await db.raw(`
            SELECT COUNT(*) as count
            FROM information_schema.tables 
            WHERE table_schema = 'public' 
            AND table_type = 'BASE TABLE';
        `);
        
        console.log('\n' + '='.repeat(60));
        if (parseInt(finalCheck.rows[0].count) === 0) {
            console.log('✅ All tables dropped successfully!');
            console.log('💡 Now you can run: npm run migrate\n');
        } else {
            console.log(`⚠️  ${finalCheck.rows[0].count} tables still exist`);
        }
        
        await db.destroy();
        
    } catch (error) {
        console.error('\n❌ ERROR:', error.message);
        console.error(error.stack);
        await db.destroy();
        process.exit(1);
    }
}

dropAllTables();

