# Setup New PostgreSQL Database

## 📋 Step 1: Update .env File

Update your `backend/.env` file with the new database credentials:

```env
# New PostgreSQL Credentials
PGUSER=lmsteam
PGHOST=172.31.30.174
PGDATABASE=lmsdb
PGPASSWORD=lms123
PGPORT=5432

# Server Configuration
PORT=3000

# JWT Configuration
JWT_SECRET=your-secret-key-change-this-in-production
JWT_EXPIRES_IN=7d

# Node Environment
NODE_ENV=development
```

**OR** you can use the old format (both work now):

```env
# Database Configuration
DB_HOST=172.31.30.174
DB_PORT=5432
DB_USER=lmsteam
DB_PASSWORD=lms123
DB_NAME=lmsdb

# Server Configuration
PORT=3000
JWT_SECRET=your-secret-key-change-this-in-production
JWT_EXPIRES_IN=7d
NODE_ENV=development
```

## 🚀 Step 2: Run Setup Script

Run this command to:
1. Create the database if it doesn't exist
2. Create all tables (migrations)
3. Populate with demo data (seeds)

```bash
npm run setup-new-db
```

This will:
- ✅ Connect to your PostgreSQL server at `172.31.30.174:5432`
- ✅ Create database `lmsdb` if it doesn't exist
- ✅ Create all 9 tables (users, departments, teachers, students, classes, courses, teacher_courses, timetable, knex_migrations)
- ✅ Populate with demo data (6 users, 3 departments, 2 teachers, 2 students, etc.)

## 📊 What Gets Created

### Tables Created:
1. `users` - User accounts (admin, teachers, students)
2. `departments` - College departments
3. `teachers` - Teacher profiles
4. `students` - Student profiles
5. `classes` - Class information
6. `courses` - Course information
7. `teacher_courses` - Teacher-course assignments
8. `timetable` - Class schedules
9. `knex_migrations` - Migration tracking

### Demo Data Populated:
- **6 Users**: admin@college.com, admin@demo.com, alice@college.com, bob@college.com, charlie@college.com, dave@college.com
- **3 Departments**: CSE, ECE, MECH
- **2 Teachers**: Alice Teacher, Bob Teacher
- **2 Students**: Charlie Student, Dave Student
- **2 Classes**: CSE-1, ECE-1
- **3 Courses**: Data Structures, Circuit Theory, etc.
- **1 Timetable Entry**: Sample schedule

## 🔍 Verify Setup

After running the setup, verify everything worked:

```bash
# Check database connection and tables
npm run check-tables

# Check demo data
npm run check-data

# Test all APIs
npm run test-apis
```

## 🛠️ Manual Steps (if needed)

If the automated script doesn't work, you can run steps manually:

```bash
# 1. Create database (if it doesn't exist)
npm run setup-db

# 2. Run migrations (create tables)
npm run migrate

# 3. Populate data
npm run seed
```

## ✅ Success Indicators

You'll know it worked when you see:
- ✅ Database connection successful
- ✅ All 9 tables created
- ✅ Demo data populated
- ✅ API endpoints returning data

## 🔧 Troubleshooting

### Connection Error
- Check if PostgreSQL server is accessible at `172.31.30.174:5432`
- Verify firewall allows connection
- Check if user `lmsteam` has proper permissions

### Database Already Exists
- The script will skip creation if database exists
- It will still run migrations and seeds

### Permission Errors
- Make sure user `lmsteam` has CREATE DATABASE permission
- Or create the database manually first, then run migrations

## 📝 Notes

- The new credentials use standard PostgreSQL environment variables (PGUSER, PGHOST, etc.)
- The code also supports the old format (DB_USER, DB_HOST, etc.) for backward compatibility
- All tables will be created in the `public` schema
- Demo data can be re-seeded anytime with `npm run seed`

