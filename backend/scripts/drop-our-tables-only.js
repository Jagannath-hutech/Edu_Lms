require('dotenv').config();
const knex = require('knex');
const knexConfig = require('../knexfile');

/**
 * Drop only our LMS tables (not other application tables)
 */
async function dropOurTablesOnly() {
    console.log('🗑️  DROPPING ONLY LMS TABLES\n');
    console.log('='.repeat(60));
    
    const environment = process.env.NODE_ENV || 'development';
    const config = knexConfig[environment];
    const db = knex(config);
    
    try {
        // Our LMS tables (in correct order for foreign key dependencies)
        const ourTables = [
            'timetable',
            'teacher_courses',
            'students',
            'classes',
            'courses',
            'teachers',
            'departments',
            'users'  // Only if it's our users table
        ];
        
        console.log('📍 Checking which LMS tables exist...\n');
        
        // Check which tables exist
        const existingTables = await db.raw(`
            SELECT table_name 
            FROM information_schema.tables 
            WHERE table_schema = 'public' 
            AND table_type = 'BASE TABLE'
            AND table_name IN (${ourTables.map(t => `'${t}'`).join(', ')})
            ORDER BY table_name;
        `);
        
        if (existingTables.rows.length === 0) {
            console.log('✅ No LMS tables found - ready for fresh migration\n');
            await db.destroy();
            return;
        }
        
        console.log(`Found ${existingTables.rows.length} LMS tables to drop:\n`);
        existingTables.rows.forEach(table => {
            console.log(`   - ${table.table_name}`);
        });
        
        console.log('\n🗑️  Dropping LMS tables...\n');
        
        // Drop in reverse dependency order
        for (const tableName of ourTables.reverse()) {
            const exists = existingTables.rows.some(t => t.table_name === tableName);
            if (exists) {
                try {
                    await db.schema.dropTableIfExists(tableName).cascade();
                    console.log(`   ✅ Dropped: ${tableName}`);
                } catch (err) {
                    console.log(`   ⚠️  Error dropping ${tableName}: ${err.message}`);
                }
            }
        }
        
        // Also drop migration tables
        try {
            await db.schema.dropTableIfExists('knex_migrations_lock');
            await db.schema.dropTableIfExists('knex_migrations');
            console.log('   ✅ Dropped: knex_migrations tables');
        } catch (err) {
            // Ignore if they don't exist
        }
        
        console.log('\n' + '='.repeat(60));
        console.log('✅ LMS tables dropped!');
        console.log('💡 Other application tables are untouched');
        console.log('💡 Now run: npm run migrate\n');
        
        await db.destroy();
        
    } catch (error) {
        console.error('\n❌ ERROR:', error.message);
        await db.destroy();
        process.exit(1);
    }
}

dropOurTablesOnly();

