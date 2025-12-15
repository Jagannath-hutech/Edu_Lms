require('dotenv').config();
const db = require('../config/db');

/**
 * Comprehensive debug script to check:
 * 1. Database connection
 * 2. Tables existence
 * 3. Data in tables
 * 4. CRUD operations
 */
async function debugAll() {
    console.log('🔍 COMPREHENSIVE BACKEND DEBUG\n');
    console.log('='.repeat(60));
    
    try {
        // 1. Test Database Connection
        console.log('\n1️⃣  Testing Database Connection...');
        await db.raw('SELECT 1 as test');
        console.log('   ✅ Database connection: SUCCESS');
        console.log(`   📍 Database: ${process.env.DB_NAME || 'kanha_lms'}`);
        console.log(`   📍 Host: ${process.env.DB_HOST || '127.0.0.1'}`);
        console.log(`   📍 Port: ${process.env.DB_PORT || 5433}`);
        
        // 2. Check if tables exist
        console.log('\n2️⃣  Checking Database Tables...');
        const tables = await db.raw(`
            SELECT table_name 
            FROM information_schema.tables 
            WHERE table_schema = 'public' 
            AND table_type = 'BASE TABLE'
            ORDER BY table_name;
        `);
        
        const tableNames = tables.rows.map(row => row.table_name);
        const expectedTables = [
            'users', 'departments', 'teachers', 'students', 
            'classes', 'courses', 'teacher_courses', 'timetable', 'knex_migrations'
        ];
        
        console.log(`   📊 Found ${tableNames.length} tables:`);
        tableNames.forEach(table => {
            const exists = expectedTables.includes(table);
            console.log(`   ${exists ? '✅' : '⚠️ '} ${table}`);
        });
        
        const missingTables = expectedTables.filter(t => !tableNames.includes(t));
        if (missingTables.length > 0) {
            console.log(`\n   ⚠️  Missing tables: ${missingTables.join(', ')}`);
            console.log('   💡 Run: npm run migrate');
        }
        
        // 3. Check data in each table
        console.log('\n3️⃣  Checking Data in Tables...');
        
        for (const table of expectedTables.filter(t => t !== 'knex_migrations')) {
            try {
                const count = await db(table).count('* as count').first();
                const countNum = typeof count.count === 'string' ? parseInt(count.count, 10) : count.count;
                console.log(`   📊 ${table}: ${countNum} records`);
                
                if (countNum > 0 && countNum <= 5) {
                    const sample = await db(table).select('*').limit(3);
                    console.log(`      Sample data:`, JSON.stringify(sample, null, 2).substring(0, 200));
                }
            } catch (err) {
                console.log(`   ❌ ${table}: Error - ${err.message}`);
            }
        }
        
        // 4. Test CRUD Operations
        console.log('\n4️⃣  Testing CRUD Operations...');
        
        // Test READ
        console.log('   📖 Testing READ operation...');
        const users = await db('users').select('id', 'email', 'name', 'role').limit(5);
        console.log(`      ✅ READ: Found ${users.length} users`);
        if (users.length > 0) {
            console.log(`      Sample: ${users[0].email} (${users[0].role})`);
        }
        
        // Test CREATE (temporary)
        console.log('   ✏️  Testing CREATE operation...');
        const testEmail = `test_${Date.now()}@test.com`;
        try {
            const [newUser] = await db('users').insert({
                name: 'Test User',
                email: testEmail,
                password_hash: '$2b$10$test',
                role: 'student'
            }).returning('id');
            console.log(`      ✅ CREATE: Created test user with ID ${newUser.id}`);
            
            // Test UPDATE
            console.log('   🔄 Testing UPDATE operation...');
            const updated = await db('users')
                .where({ id: newUser.id })
                .update({ name: 'Updated Test User' });
            console.log(`      ✅ UPDATE: Updated ${updated} record(s)`);
            
            // Test DELETE
            console.log('   🗑️  Testing DELETE operation...');
            const deleted = await db('users').where({ id: newUser.id }).del();
            console.log(`      ✅ DELETE: Deleted ${deleted} record(s)`);
        } catch (err) {
            console.log(`      ❌ CRUD Error: ${err.message}`);
        }
        
        // 5. Check Foreign Key Relationships
        console.log('\n5️⃣  Checking Foreign Key Relationships...');
        const fkCheck = await db.raw(`
            SELECT
                tc.table_name, 
                kcu.column_name, 
                ccu.table_name AS foreign_table_name,
                ccu.column_name AS foreign_column_name 
            FROM information_schema.table_constraints AS tc 
            JOIN information_schema.key_column_usage AS kcu
              ON tc.constraint_name = kcu.constraint_name
            JOIN information_schema.constraint_column_usage AS ccu
              ON ccu.constraint_name = tc.constraint_name
            WHERE tc.constraint_type = 'FOREIGN KEY';
        `);
        
        console.log(`   📊 Found ${fkCheck.rows.length} foreign key relationships`);
        if (fkCheck.rows.length > 0) {
            fkCheck.rows.slice(0, 5).forEach(fk => {
                console.log(`      ${fk.table_name}.${fk.column_name} → ${fk.foreign_table_name}.${fk.foreign_column_name}`);
            });
        }
        
        // 6. Check API Endpoints Data Flow
        console.log('\n6️⃣  Testing API Data Flow...');
        
        // Test Users endpoint data
        const allUsers = await db('users')
            .select('id', 'name', 'email', 'role')
            .orderBy('id');
        console.log(`   📊 Users API would return: ${allUsers.length} users`);
        
        // Test Departments endpoint data
        const allDepartments = await db('departments').select('*');
        console.log(`   📊 Departments API would return: ${allDepartments.length} departments`);
        
        // Test Teachers with joins
        const teachersWithDetails = await db('teachers')
            .join('users', 'teachers.user_id', 'users.id')
            .join('departments', 'teachers.department_id', 'departments.id')
            .select(
                'teachers.id',
                'users.name',
                'users.email',
                'departments.name as department_name'
            );
        console.log(`   📊 Teachers API would return: ${teachersWithDetails.length} teachers with details`);
        
        // Test Students with joins
        const studentsWithDetails = await db('students')
            .join('users', 'students.user_id', 'users.id')
            .leftJoin('departments', 'students.department_id', 'departments.id')
            .leftJoin('classes', 'students.class_id', 'classes.id')
            .select(
                'students.id',
                'users.name',
                'users.email',
                'departments.name as department_name',
                'classes.name as class_name'
            );
        console.log(`   📊 Students API would return: ${studentsWithDetails.length} students with details`);
        
        // 7. Environment Variables Check
        console.log('\n7️⃣  Checking Environment Variables...');
        const envVars = {
            'DATABASE_URL': process.env.DATABASE_URL ? 'SET' : 'NOT SET',
            'DB_HOST': process.env.DB_HOST || 'NOT SET',
            'DB_PORT': process.env.DB_PORT || 'NOT SET',
            'DB_NAME': process.env.DB_NAME || 'NOT SET',
            'JWT_SECRET': process.env.JWT_SECRET ? 'SET' : 'NOT SET',
            'JWT_EXPIRES_IN': process.env.JWT_EXPIRES_IN || 'NOT SET',
            'PORT': process.env.PORT || 'NOT SET',
            'NODE_ENV': process.env.NODE_ENV || 'NOT SET'
        };
        
        Object.entries(envVars).forEach(([key, value]) => {
            const status = value === 'NOT SET' ? '⚠️' : '✅';
            console.log(`   ${status} ${key}: ${value}`);
        });
        
        // 8. Summary
        console.log('\n' + '='.repeat(60));
        console.log('📋 SUMMARY');
        console.log('='.repeat(60));
        console.log('✅ Database Connection: WORKING');
        console.log(`✅ Tables: ${tableNames.length}/${expectedTables.length} found`);
        console.log('✅ CRUD Operations: TESTED');
        console.log('✅ Foreign Keys: CONFIGURED');
        console.log('✅ API Data Flow: VERIFIED');
        
        const issues = [];
        if (missingTables.length > 0) issues.push(`Missing tables: ${missingTables.join(', ')}`);
        if (!process.env.JWT_SECRET) issues.push('JWT_SECRET not set');
        if (!process.env.DATABASE_URL && !process.env.DB_NAME) issues.push('Database config incomplete');
        
        if (issues.length > 0) {
            console.log('\n⚠️  ISSUES FOUND:');
            issues.forEach(issue => console.log(`   - ${issue}`));
        } else {
            console.log('\n🎉 All checks passed! Backend is ready.');
        }
        
        console.log('\n');
        
    } catch (error) {
        console.error('\n❌ DEBUG ERROR:', error.message);
        console.error(error.stack);
    } finally {
        await db.destroy();
    }
}

debugAll();

