require('dotenv').config();
const db = require('../config/db');

/**
 * Check tables in the actual database connection
 */
async function checkTables() {
    console.log('🔍 CHECKING TABLES IN DATABASE\n');
    console.log('='.repeat(60));
    
    try {
        // 1. Check current database
        const dbInfo = await db.raw('SELECT current_database() as db_name, current_schema() as schema_name');
        console.log('\n1️⃣  Current Connection:');
        console.log(`   Database: ${dbInfo.rows[0].db_name}`);
        console.log(`   Schema: ${dbInfo.rows[0].schema_name}`);
        
        // 2. List all tables in public schema
        console.log('\n2️⃣  Tables in public schema:');
        const tables = await db.raw(`
            SELECT table_name, table_schema
            FROM information_schema.tables 
            WHERE table_schema = 'public' 
            AND table_type = 'BASE TABLE'
            ORDER BY table_name;
        `);
        
        if (tables.rows.length === 0) {
            console.log('   ⚠️  NO TABLES FOUND in public schema!');
            console.log('\n   💡 This means migrations have not been run.');
            console.log('   💡 Run: npm run migrate');
        } else {
            console.log(`   ✅ Found ${tables.rows.length} tables:`);
            tables.rows.forEach(table => {
                console.log(`      - ${table.table_name}`);
            });
        }
        
        // 3. Check all schemas
        console.log('\n3️⃣  All schemas in database:');
        const schemas = await db.raw(`
            SELECT schema_name 
            FROM information_schema.schemata 
            WHERE schema_name NOT IN ('information_schema', 'pg_catalog', 'pg_toast')
            ORDER BY schema_name;
        `);
        
        schemas.rows.forEach(schema => {
            console.log(`   - ${schema.schema_name}`);
        });
        
        // 4. Check if tables exist in other schemas
        console.log('\n4️⃣  Checking all tables in all schemas:');
        const allTables = await db.raw(`
            SELECT table_schema, table_name
            FROM information_schema.tables 
            WHERE table_type = 'BASE TABLE'
            AND table_schema NOT IN ('information_schema', 'pg_catalog', 'pg_toast')
            ORDER BY table_schema, table_name;
        `);
        
        if (allTables.rows.length === 0) {
            console.log('   ⚠️  NO TABLES FOUND in any schema!');
        } else {
            console.log(`   Found ${allTables.rows.length} tables:`);
            const bySchema = {};
            allTables.rows.forEach(row => {
                if (!bySchema[row.table_schema]) {
                    bySchema[row.table_schema] = [];
                }
                bySchema[row.table_schema].push(row.table_name);
            });
            
            Object.keys(bySchema).forEach(schema => {
                console.log(`\n   Schema: ${schema}`);
                bySchema[schema].forEach(table => {
                    console.log(`      - ${table}`);
                });
            });
        }
        
        // 5. Check knex migrations table
        console.log('\n5️⃣  Checking knex_migrations table:');
        try {
            const migrations = await db('knex_migrations').select('*').orderBy('id', 'desc').limit(5);
            if (migrations.length > 0) {
                console.log(`   ✅ knex_migrations exists with ${migrations.length} recent migrations`);
                migrations.forEach(m => {
                    console.log(`      - ${m.name} (batch ${m.batch})`);
                });
            } else {
                console.log('   ⚠️  knex_migrations table exists but is empty');
            }
        } catch (err) {
            console.log('   ❌ knex_migrations table does not exist');
            console.log(`   Error: ${err.message}`);
        }
        
        // 6. Connection details
        console.log('\n6️⃣  Connection Details:');
        if (process.env.DATABASE_URL) {
            const url = new URL(process.env.DATABASE_URL.replace(/^postgresql:\/\//, 'http://'));
            console.log(`   DATABASE_URL: postgresql://${url.username}@${url.hostname}:${url.port}${url.pathname}`);
        } else {
            console.log(`   DB_HOST: ${process.env.DB_HOST || '127.0.0.1'}`);
            console.log(`   DB_PORT: ${process.env.DB_PORT || 5433}`);
            console.log(`   DB_NAME: ${process.env.DB_NAME || 'kanha_lms'}`);
            console.log(`   DB_USER: ${process.env.DB_USER || 'postgres'}`);
        }
        
        console.log('\n' + '='.repeat(60));
        
        if (tables.rows.length === 0) {
            console.log('\n❌ NO TABLES FOUND!');
            console.log('\n💡 SOLUTION:');
            console.log('   1. Make sure you are connected to the correct database');
            console.log('   2. Run migrations: npm run migrate');
            console.log('   3. Verify tables were created\n');
        } else {
            console.log('\n✅ Tables found! Database is properly set up.\n');
        }
        
    } catch (error) {
        console.error('\n❌ ERROR:', error.message);
        console.error(error.stack);
    } finally {
        await db.destroy();
    }
}

checkTables();

