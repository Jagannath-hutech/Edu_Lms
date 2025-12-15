# Complete Database Setup Commands

## 📋 Step 1: Update .env File

Update your `backend/.env` file with these credentials:

```env
# PostgreSQL Credentials
PGUSER=admin
PGHOST=13.234.242.187
PGDATABASE=postgres
PGPASSWORD=Xvgn7j/vRE*6
PGPORT=5432

# Server Configuration
PORT=3000

# JWT Configuration
JWT_SECRET=your-secret-key-change-this-in-production
JWT_EXPIRES_IN=7d

# Node Environment
NODE_ENV=development
```

## 🚀 Step 2: Run Complete Setup (All-in-One)

**Single command to do everything:**

```bash
npm run setup-new-db
```

This will:
1. ✅ Connect to PostgreSQL server at `13.234.242.187:5432`
2. ✅ Create database `postgres` if needed (or use existing)
3. ✅ Create all 9 tables
4. ✅ Populate with demo data

## 📝 Step-by-Step Commands (Alternative)

If you prefer to run steps individually:

### Command 1: Create Database (if needed)
```bash
npm run setup-db
```

### Command 2: Run Migrations (Create All Tables)
```bash
npm run migrate
```

### Command 3: Populate Demo Data
```bash
npm run seed
```

## ✅ Verification Commands

### Check Database Connection
```bash
npm run check-tables
```

### Check Demo Data
```bash
npm run check-data
```

### Test All APIs
```bash
npm run test-apis
```

### Full Debug Check
```bash
npm run debug
```

## 📊 What Gets Created

### Tables (9 total):
1. `users` - User accounts
2. `departments` - College departments
3. `teachers` - Teacher profiles
4. `students` - Student profiles
5. `classes` - Class information
6. `courses` - Course information
7. `teacher_courses` - Teacher-course assignments
8. `timetable` - Class schedules
9. `knex_migrations` - Migration tracking

### Demo Data:
- **6 Users**: admin@college.com, admin@demo.com, alice@college.com, bob@college.com, charlie@college.com, dave@college.com
- **Password for all**: `password123`
- **3 Departments**: CSE, ECE, MECH
- **2 Teachers**: Alice Teacher, Bob Teacher
- **2 Students**: Charlie Student, Dave Student
- **2 Classes**: CSE-1, ECE-1
- **3 Courses**: Data Structures, Circuit Theory, etc.
- **Sample Timetable**: Monday schedule

## 🔄 Quick Reference

| Command | What It Does |
|---------|-------------|
| `npm run setup-new-db` | **Complete setup** (database + tables + data) |
| `npm run setup-db` | Create database only |
| `npm run migrate` | Create all tables |
| `npm run seed` | Populate demo data |
| `npm run check-tables` | Verify tables exist |
| `npm run check-data` | Check demo data |
| `npm run test-apis` | Test all API endpoints |
| `npm run debug` | Full system check |

## ⚠️ Important Notes

1. **Database Name**: Using `postgres` (default database). If you want a separate database, change `PGDATABASE` in `.env` to something like `lmsdb` or `kanha_lms`.

2. **If Database Already Has Tables**: 
   - The migrations will skip already-created tables
   - Seeds will clear and re-populate data

3. **To Re-run Seeds** (refresh demo data):
   ```bash
   npm run seed
   ```

4. **To Reset Everything**:
   - Drop tables manually in pgAdmin, then run:
   ```bash
   npm run migrate
   npm run seed
   ```

## 🎯 Recommended Workflow

1. **First Time Setup**:
   ```bash
   # Update .env file with credentials
   # Then run:
   npm run setup-new-db
   ```

2. **Verify Everything Works**:
   ```bash
   npm run check-tables
   npm run check-data
   ```

3. **Start Backend Server**:
   ```bash
   npm run dev
   ```

4. **Test Login**:
   - Email: `admin@demo.com` or `admin@college.com`
   - Password: `password123`

## ✅ Success Indicators

You'll know it worked when:
- ✅ `npm run check-tables` shows 9 tables
- ✅ `npm run check-data` shows 6 users
- ✅ `npm run test-apis` shows all APIs working
- ✅ You can login with demo credentials

