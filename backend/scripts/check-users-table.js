require('dotenv').config();
const knex = require('knex');
const knexConfig = require('../knexfile');

/**
 * Check if users table exists and its structure
 */
async function checkUsersTable() {
    console.log('🔍 CHECKING USERS TABLE\n');
    console.log('='.repeat(60));
    
    const environment = process.env.NODE_ENV || 'development';
    const config = knexConfig[environment];
    const db = knex(config);
    
    try {
        // Check if users table exists
        const tableExists = await db.raw(`
            SELECT EXISTS (
                SELECT FROM information_schema.tables 
                WHERE table_schema = 'public' 
                AND table_name = 'users'
            );
        `);
        
        if (!tableExists.rows[0].exists) {
            console.log('✅ users table does NOT exist - ready for migration\n');
            await db.destroy();
            return;
        }
        
        console.log('⚠️  users table EXISTS\n');
        
        // Check table structure
        console.log('📊 Checking table structure...\n');
        const columns = await db.raw(`
            SELECT column_name, data_type, is_nullable
            FROM information_schema.columns
            WHERE table_schema = 'public' 
            AND table_name = 'users'
            ORDER BY ordinal_position;
        `);
        
        console.log(`   Found ${columns.rows.length} columns:`);
        columns.rows.forEach(col => {
            console.log(`      - ${col.column_name} (${col.data_type})`);
        });
        
        // Check if it has our required columns
        const requiredColumns = ['id', 'name', 'email', 'password_hash', 'role'];
        const existingColumns = columns.rows.map(c => c.column_name);
        const hasRequiredColumns = requiredColumns.every(col => existingColumns.includes(col));
        
        console.log('\n📋 Analysis:');
        if (hasRequiredColumns) {
            console.log('   ✅ Table has all required columns for LMS');
            console.log('   💡 This might be our table or a compatible one');
        } else {
            console.log('   ⚠️  Table is missing required LMS columns');
            console.log('   💡 This is likely from another application');
            console.log('   💡 Solution: Use a different database or drop this table');
        }
        
        // Check row count
        try {
            const count = await db('users').count('* as count').first();
            console.log(`\n   📊 Row count: ${count.count}`);
        } catch (err) {
            console.log(`\n   ⚠️  Cannot count rows: ${err.message}`);
        }
        
        await db.destroy();
        
    } catch (error) {
        console.error('\n❌ ERROR:', error.message);
        await db.destroy();
        process.exit(1);
    }
}

checkUsersTable();

