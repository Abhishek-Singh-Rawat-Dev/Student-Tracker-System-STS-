# 🎓 Student Tracking System (STS)

### Advanced DBMS Project - 5th Semester CSE

---

## 🎯 Project Overview

The **Student Tracking System (STS)** is a comprehensive Student Management System designed to demonstrate advanced Database Management System (DBMS) concepts. This project showcases real-world application of database design principles, including triggers, views, stored procedures, complex constraints, and proper normalization techniques.

Built with a modern full-stack architecture, STS provides a robust platform for managing student records, course enrollments, grades, and generating automated reports while maintaining data integrity and consistency.

---

## 🏗️ System Architecture

```
STS/
├── backend/                 # Node.js + Express.js API
│   ├── config/             # Database configuration & connection
│   ├── routes/             # RESTful API routes
│   ├── models/             # Database models & ORM
│   └── server.js           # Main server entry point
│
├── frontend/               # Client-side application
│   ├── css/               # Stylesheets & UI components
│   ├── js/                # Client-side JavaScript logic
│   └── index.html         # Main application interface
│
├── database/              # SQL scripts & database setup
│   ├── schema.sql         # Database schema definition
│   ├── triggers.sql       # Advanced database triggers
│   ├── views.sql          # Database views for reporting
│   └── procedures.sql     # Stored procedures for operations
│
└── docs/                  # Project documentation
    └── README.md          # Project documentation
```

**Tech Stack:**
- **Backend:** Node.js, Express.js
- **Database:** MySQL 8.0+
- **Frontend:** HTML5, CSS3, Vanilla JavaScript
- **API:** RESTful architecture

---

## 🚀 Advanced DBMS Features Implemented

| Feature | DBMS Concept | Implementation Details |
|---------|-------------|------------------------|
| **Auto Grade Calculation** | `TRIGGERS` | Automatic GPA calculation on grade insertion/update |
| **Report Card Generation** | `VIEWS + JOIN` | Complex view combining student, course, and grade data |
| **Data Integrity** | `FOREIGN KEY + CHECK` | Referential integrity and domain validation |
| **Bulk Operations** | `STORED PROCEDURES` | Batch student/course management operations |
| **Database Design** | `3NF NORMALIZATION` | Proper table relationships with minimal redundancy |
| **Data Validation** | `UNIQUE, NOT NULL` | Constraint-based validation rules |
| **Audit Logging** | `TRIGGERS` | Automatic logging of data modifications |
| **Performance Optimization** | `INDEXES` | Strategic indexing for query performance |

---

## 📊 Database Schema (3NF Normalized)

### Core Tables

#### 1. **departments**
- Stores department information and metadata
- Primary Key: `department_id`

#### 2. **students**
- Student personal and academic data
- Primary Key: `student_id`
- Foreign Key: `department_id` → `departments`

#### 3. **courses**
- Course catalog with credits and details
- Primary Key: `course_id`
- Foreign Key: `department_id` → `departments`

#### 4. **faculty**
- Teacher/instructor information
- Primary Key: `faculty_id`
- Foreign Key: `department_id` → `departments`

#### 5. **enrollments**
- Student-course relationship (junction table)
- Primary Key: `enrollment_id`
- Foreign Keys: 
  - `student_id` → `students`
  - `course_id` → `courses`

#### 6. **grades**
- Individual grade records with GPA tracking
- Primary Key: `grade_id`
- Foreign Keys:
  - `student_id` → `students`
  - `course_id` → `courses`

### Advanced Database Features

#### ✨ Triggers
- **Auto GPA Calculation:** Recalculates student GPA after grade insertion/update
- **Audit Trail:** Maintains logs of all data modifications
- **Validation:** Enforces business rules at database level

#### 📈 Views
- **Student Report Cards:** Consolidated view of grades and performance
- **Department Statistics:** Aggregated data for analytics
- **Course Enrollment Summary:** Real-time enrollment tracking

#### ⚙️ Stored Procedures
- **Bulk Student Registration:** Batch enrollment operations
- **Grade Management:** Automated grade processing
- **Report Generation:** Complex data retrieval and formatting

#### 🔒 Constraints
- **Primary Keys:** Unique identification for all entities
- **Foreign Keys:** Referential integrity across tables
- **Check Constraints:** Domain validation (e.g., grades 0-100)
- **Unique Constraints:** Prevent duplicate entries
- **Not Null Constraints:** Mandatory field enforcement

---

## 🛠️ Setup Instructions

### Prerequisites

Ensure you have the following installed:
- **Node.js** (v14.0 or higher)
- **MySQL** (v8.0 or higher)
- **Git** (for version control)
- **npm** or **yarn** (package manager)

### Installation Steps

#### 1. Clone the Repository
```bash
git clone https://github.com/yourusername/student-tracking-system.git
cd student-tracking-system
```

#### 2. Install Dependencies
```bash
npm install
```

#### 3. Configure Database
Create a `.env` file in the root directory:
```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=sts_database
PORT=3000
```

#### 4. Set Up MySQL Database
```bash
mysql -u root -p
```

```sql
CREATE DATABASE sts_database;
USE sts_database;
SOURCE database/schema.sql;
SOURCE database/triggers.sql;
SOURCE database/views.sql;
SOURCE database/procedures.sql;
```

#### 5. Start the Application
```bash
# Development mode
npm run dev

# Production mode
npm start
```

#### 6. Access the Application
Open your browser and navigate to:
```
http://localhost:3000
```

---

## 🎓 Learning Objectives

This project is designed to help students master:

✅ **Advanced SQL Concepts** - Complex queries, joins, and subqueries  
✅ **Database Design Principles** - Normalization, ERD modeling, schema design  
✅ **Full-Stack Development** - Integration of frontend, backend, and database  
✅ **RESTful API Development** - CRUD operations and API design patterns  
✅ **Frontend-Backend Integration** - Asynchronous communication and state management  
✅ **Data Integrity** - Constraints, triggers, and validation mechanisms  
✅ **Performance Optimization** - Indexing strategies and query optimization  
✅ **Software Engineering Practices** - Code organization and project structure  

---

## 📚 DBMS Concepts Covered

### 🔹 Normalization
- **1NF (First Normal Form)** - Atomic values, no repeating groups
- **2NF (Second Normal Form)** - No partial dependencies
- **3NF (Third Normal Form)** - No transitive dependencies

### 🔹 Triggers
- **BEFORE INSERT/UPDATE** - Pre-execution validation
- **AFTER INSERT/UPDATE/DELETE** - Post-execution actions
- **Row-level Triggers** - Per-record processing

### 🔹 Views
- **Simple Views** - Single table abstractions
- **Complex Views** - Multi-table JOIN operations
- **Materialized Views** - Pre-computed results for performance

### 🔹 Stored Procedures
- **Parameterized Queries** - Dynamic SQL execution
- **Transaction Management** - COMMIT/ROLLBACK operations
- **Error Handling** - Exception management

### 🔹 Constraints
- **Primary Key** - Unique entity identification
- **Foreign Key** - Referential integrity enforcement
- **Check Constraint** - Domain validation rules
- **Unique Constraint** - Prevent duplicate values
- **Not Null Constraint** - Mandatory field enforcement

### 🔹 Indexes
- **B-Tree Indexes** - Standard indexing for queries
- **Composite Indexes** - Multi-column indexing
- **Performance Optimization** - Query execution improvement

### 🔹 Transactions
- **ACID Properties** - Atomicity, Consistency, Isolation, Durability
- **Concurrency Control** - Handling simultaneous operations
- **Transaction Isolation Levels** - Read/Write consistency

---

## 📝 Project Features

- ✨ Student registration and profile management
- 📚 Course catalog and enrollment system
- 📊 Automated grade tracking and GPA calculation
- 🎯 Report card generation with detailed analytics
- 👨‍🏫 Faculty management and course assignments
- 🏢 Department-wise organization and tracking
- 📈 Real-time statistics and dashboards
- 🔍 Advanced search and filtering capabilities

---

## 🤝 Contributing

This is an academic project for educational purposes. If you'd like to contribute or suggest improvements:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

This project is created for academic purposes as part of the 5th Semester CSE curriculum.

---

## 👨‍💻 Author

**Created for:** 5th Semester CSE - Database Management Systems Project  
**Institution:** [Your Institution Name]  
**Academic Year:** 2024-2025  

---

## 📞 Contact

For queries or suggestions, please reach out:
- **Email:** your.email@example.com
- **GitHub:** [@yourusername](https://github.com/yourusername)

---

<div align="center">

**⭐ If you find this project helpful, please consider giving it a star!**

Made with ❤️ for learning DBMS concepts

</div>

