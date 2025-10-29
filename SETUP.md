# 🚀 Student Tracking System - Setup Guide

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v14.0 or higher)
- **MySQL** (v8.0 or higher)
- **Git** (for version control)
- **npm** or **yarn** (package manager)

## Installation Steps

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/student-tracking-system.git
cd student-tracking-system
```

### 2. Install Dependencies

```bash
npm install
```

This will install all required packages:
- express
- mysql2
- cors
- dotenv
- nodemon (dev dependency)

### 3. Configure Environment Variables

Create a `.env` file in the root directory:

```bash
cp .env.example .env
```

Edit the `.env` file with your database credentials:

```env
PORT=3000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=sts_database
```

### 4. Set Up MySQL Database

#### Option A: Automated Setup (Recommended)

```bash
# Start MySQL server
mysql.server start

# Run all database scripts
mysql -u root -p < database/schema.sql
mysql -u root -p < database/triggers.sql
mysql -u root -p < database/views.sql
mysql -u root -p < database/procedures.sql
```

#### Option B: Manual Setup

1. Login to MySQL:
```bash
mysql -u root -p
```

2. Run each script manually:
```sql
SOURCE database/schema.sql;
SOURCE database/triggers.sql;
SOURCE database/views.sql;
SOURCE database/procedures.sql;
```

3. Verify installation:
```sql
USE sts_database;
SHOW TABLES;
SHOW TRIGGERS;
```

### 5. Start the Application

#### Development Mode (with auto-reload)
```bash
npm run dev
```

#### Production Mode
```bash
npm start
```

### 6. Access the Application

Open your browser and navigate to:
```
http://localhost:3000
```

## Verification

### Check Database Setup

```sql
-- Login to MySQL
mysql -u root -p

-- Use the database
USE sts_database;

-- Check tables
SHOW TABLES;

-- Check sample data
SELECT COUNT(*) FROM students;
SELECT COUNT(*) FROM courses;
SELECT COUNT(*) FROM departments;

-- Check triggers
SHOW TRIGGERS;

-- Check views
SELECT TABLE_NAME FROM information_schema.VIEWS WHERE TABLE_SCHEMA = 'sts_database';

-- Check stored procedures
SHOW PROCEDURE STATUS WHERE Db = 'sts_database';
```

### Check API Health

```bash
curl http://localhost:3000/api/health
```

Expected response:
```json
{
  "status": "OK",
  "message": "Student Tracking System API is running",
  "timestamp": "2024-10-29T..."
}
```

## Testing the Features

### 1. Test Student Management
- Navigate to **Students** tab
- Click "Add Student" to create a new student
- View, edit, or delete existing students

### 2. Test Course Management
- Navigate to **Courses** tab
- Add new courses
- Assign faculty to courses

### 3. Test Enrollments
- Navigate to **Enrollments** tab
- Enroll students in courses
- View enrollment status

### 4. Test Grade Management & Triggers
- Navigate to **Grades** tab
- Add a grade for a student
- **Notice:** Letter grade and GPA are auto-calculated by triggers
- Check the student's updated GPA in the Students tab

### 5. Test Views & Reports
- Navigate to **Reports** tab
- View top performers (uses database views)
- Generate student report cards
- Check department statistics

### 6. Test Stored Procedures

You can test stored procedures directly in MySQL:

```sql
USE sts_database;

-- Test enrollment procedure
CALL enroll_student_in_course(1, 4, 'Fall 2024');

-- Test GPA recalculation
CALL recalculate_all_gpas();

-- Test student report card
CALL get_student_report_card(1);

-- Test course statistics
CALL get_course_statistics(1);
```

## Troubleshooting

### Issue: Cannot connect to database

**Solution:**
1. Check if MySQL server is running
2. Verify credentials in `.env` file
3. Check if database `sts_database` exists

### Issue: Port 3000 already in use

**Solution:**
Change the PORT in `.env` file:
```env
PORT=3001
```

### Issue: Triggers not working

**Solution:**
Check trigger creation:
```sql
SHOW TRIGGERS FROM sts_database;
```

If missing, run:
```bash
mysql -u root -p < database/triggers.sql
```

### Issue: npm install fails

**Solution:**
1. Clear npm cache: `npm cache clean --force`
2. Delete `node_modules` and `package-lock.json`
3. Run `npm install` again

## Project Structure

```
sts/
├── backend/              # Node.js backend
│   ├── config/          # Database configuration
│   ├── routes/          # API routes
│   └── server.js        # Main server
├── database/            # SQL scripts
│   ├── schema.sql       # Database schema
│   ├── triggers.sql     # Triggers
│   ├── views.sql        # Views
│   └── procedures.sql   # Stored procedures
├── frontend/            # Frontend files
│   ├── css/            # Stylesheets
│   ├── js/             # JavaScript
│   └── index.html      # Main page
├── .env.example         # Environment template
├── .gitignore          # Git ignore rules
├── package.json        # Dependencies
└── README.md           # Documentation
```

## Default Credentials

The database comes with sample data:

**Sample Students:**
- rahul.gupta@student.sts.edu
- ananya.reddy@student.sts.edu

**Sample Faculty:**
- rajesh.kumar@sts.edu
- priya.sharma@sts.edu

## Database Features Demonstrated

✅ **3NF Normalization** - Proper table relationships
✅ **Foreign Keys** - Referential integrity
✅ **Triggers** - Auto GPA calculation, audit logging
✅ **Views** - Report cards, statistics
✅ **Stored Procedures** - Bulk operations
✅ **Constraints** - CHECK, UNIQUE, NOT NULL
✅ **Indexes** - Performance optimization

## Next Steps

1. Explore all tabs in the web interface
2. Add your own students, courses, and grades
3. Test the automatic GPA calculation
4. Generate report cards
5. Review the database schema and relationships

## Support

For issues or questions:
- Check the main README.md
- Review the code comments
- Test API endpoints with tools like Postman
- Check MySQL logs for database errors

---

**Happy Learning! 🎓**

*Created for 5th Semester CSE - DBMS Project*


