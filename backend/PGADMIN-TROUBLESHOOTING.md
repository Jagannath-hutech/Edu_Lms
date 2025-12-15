# pgAdmin Troubleshooting Guide

## ✅ Tables DO Exist in Database

Our verification shows **10 tables exist** in the `kanha_lms` database:
- classes
- courses
- departments
- knex_migrations
- knex_migrations_lock
- students
- teacher_courses
- teachers
- timetable
- users

## 🔍 Why You Might Not See Them in pgAdmin

### Issue 1: Wrong Database Selected
**Solution:**
1. In pgAdmin, expand **Servers** → Your server → **Databases**
2. Make sure you're looking at **`kanha_lms`** database (not another database)
3. Right-click on `kanha_lms` → **Refresh**

### Issue 2: Wrong Schema Selected
**Solution:**
1. Expand `kanha_lms` → **Schemas** → **public**
2. Expand **Tables** under **public** schema
3. If you see "Tables (0)", right-click on **Tables** → **Refresh**

### Issue 3: pgAdmin Cache Issue
**Solution:**
1. Right-click on **Tables** folder → **Refresh**
2. Or right-click on **kanha_lms** database → **Refresh**
3. Or restart pgAdmin

### Issue 4: Connection to Wrong Server
**Solution:**
1. Check which server you're connected to in pgAdmin
2. Verify the server connection uses:
   - Host: `localhost` or `127.0.0.1`
   - Port: `5433`
   - Database: `kanha_lms`

## 🧪 Verify Using SQL Query

1. In pgAdmin, right-click on `kanha_lms` database
2. Select **Query Tool**
3. Run this query:

```sql
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_type = 'BASE TABLE'
ORDER BY table_name;
```

This should show all 10 tables.

## 📋 Step-by-Step: View Tables in pgAdmin

1. **Connect to Server**
   - Make sure you're connected to your PostgreSQL server

2. **Navigate to Database**
   - Expand: **Servers** → **[Your Server]** → **Databases**
   - Expand: **kanha_lms**

3. **Navigate to Schema**
   - Expand: **Schemas** → **public**

4. **View Tables**
   - Expand: **Tables**
   - You should see all 10 tables listed

5. **If Tables Don't Show**
   - Right-click on **Tables** → **Refresh**
   - Or right-click on **kanha_lms** → **Refresh**

## 🔧 Quick Fix Commands

Run these in pgAdmin Query Tool to verify:

```sql
-- Check current database
SELECT current_database();

-- Should return: kanha_lms

-- List all tables
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public' AND table_type = 'BASE TABLE';

-- Should return 10 tables
```

## ✅ Verification

If the SQL query shows tables but pgAdmin doesn't:
1. **Refresh** the Tables folder
2. **Restart** pgAdmin
3. **Reconnect** to the server

The tables are definitely there - it's just a pgAdmin display issue!

