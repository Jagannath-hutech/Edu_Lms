require('dotenv').config();
const db = require('../config/db');

/**
 * Check if demo data exists in the database
 */
async function checkData() {
    try {
        console.log('🔍 Checking database for demo data...\n');

        // Check users
        const users = await db('users').select('id', 'name', 'email', 'role').limit(10);
        console.log(`📊 Users found: ${users.length}`);
        if (users.length > 0) {
            console.log('   Demo users:');
            users.forEach(user => {
                console.log(`   - ${user.email} (${user.role}) - ${user.name}`);
            });
        } else {
            console.log('   ⚠️  No users found! Run: npm run seed\n');
        }

        // Check departments
        const departments = await db('departments').select('*');
        console.log(`\n📊 Departments found: ${departments.length}`);
        if (departments.length > 0) {
            departments.forEach(dept => {
                console.log(`   - ${dept.name}`);
            });
        }

        // Check teachers
        const teachers = await db('teachers').count('* as count').first();
        console.log(`\n📊 Teachers found: ${teachers.count || 0}`);

        // Check students
        const students = await db('students').count('* as count').first();
        console.log(`📊 Students found: ${students.count || 0}`);

        // Check courses
        const courses = await db('courses').count('* as count').first();
        console.log(`📊 Courses found: ${courses.count || 0}`);

        console.log('\n✅ Database check completed!\n');
        
        if (users.length === 0) {
            console.log('💡 To populate demo data, run: npm run seed');
        }
        
        console.log('💡 Demo login credentials:');
        console.log('   - Email: admin@college.com OR admin@demo.com');
        console.log('   - Password: password123');
        console.log('\n   Other demo users:');
        console.log('   - alice@college.com / password123 (teacher)');
        console.log('   - bob@college.com / password123 (teacher)');
        console.log('   - charlie@college.com / password123 (student)');
        console.log('   - dave@college.com / password123 (student)\n');
        
        // Check JWT_SECRET
        if (!process.env.JWT_SECRET) {
            console.log('⚠️  WARNING: JWT_SECRET not set in .env file!');
            console.log('   Add to your .env: JWT_SECRET=your-secret-key-here\n');
        }

        await db.destroy();
    } catch (error) {
        console.error('❌ Error checking database:', error.message);
        await db.destroy();
        process.exit(1);
    }
}

checkData();

