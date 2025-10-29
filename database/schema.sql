-- =====================================================
-- Student Tracking System (STS) - Database Schema
-- 5th Semester CSE - DBMS Project
-- 3NF Normalized Database Design
-- =====================================================

-- Drop existing database if exists
DROP DATABASE IF EXISTS sts_database;
CREATE DATABASE sts_database;
USE sts_database;

-- =====================================================
-- TABLE 1: DEPARTMENTS
-- =====================================================
CREATE TABLE departments (
    department_id INT AUTO_INCREMENT PRIMARY KEY,
    department_name VARCHAR(100) NOT NULL UNIQUE,
    department_code VARCHAR(10) NOT NULL UNIQUE,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Constraints
    CONSTRAINT chk_dept_code_format CHECK (LENGTH(department_code) >= 2)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- TABLE 2: STUDENTS
-- =====================================================
CREATE TABLE students (
    student_id INT AUTO_INCREMENT PRIMARY KEY,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    phone VARCHAR(15),
    date_of_birth DATE NOT NULL,
    department_id INT NOT NULL,
    enrollment_year YEAR NOT NULL,
    gpa DECIMAL(3, 2) DEFAULT 0.00,
    status ENUM('active', 'inactive', 'graduated', 'suspended') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Foreign Keys
    FOREIGN KEY (department_id) REFERENCES departments(department_id) 
        ON DELETE RESTRICT ON UPDATE CASCADE,
    
    -- Constraints
    CONSTRAINT chk_student_email CHECK (email LIKE '%@%.%'),
    CONSTRAINT chk_gpa_range CHECK (gpa >= 0.00 AND gpa <= 4.00),
    CONSTRAINT chk_enrollment_year CHECK (enrollment_year >= 2000 AND enrollment_year <= 2030),
    
    -- Indexes for performance
    INDEX idx_student_name (last_name, first_name),
    INDEX idx_student_email (email),
    INDEX idx_department (department_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- TABLE 3: FACULTY
-- =====================================================
CREATE TABLE faculty (
    faculty_id INT AUTO_INCREMENT PRIMARY KEY,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    phone VARCHAR(15),
    department_id INT NOT NULL,
    designation VARCHAR(50),
    hire_date DATE NOT NULL,
    status ENUM('active', 'inactive', 'retired') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Foreign Keys
    FOREIGN KEY (department_id) REFERENCES departments(department_id) 
        ON DELETE RESTRICT ON UPDATE CASCADE,
    
    -- Constraints
    CONSTRAINT chk_faculty_email CHECK (email LIKE '%@%.%'),
    
    -- Indexes
    INDEX idx_faculty_name (last_name, first_name),
    INDEX idx_faculty_dept (department_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- TABLE 4: COURSES
-- =====================================================
CREATE TABLE courses (
    course_id INT AUTO_INCREMENT PRIMARY KEY,
    course_code VARCHAR(20) NOT NULL UNIQUE,
    course_name VARCHAR(100) NOT NULL,
    credits INT NOT NULL,
    department_id INT NOT NULL,
    faculty_id INT,
    description TEXT,
    status ENUM('active', 'inactive') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Foreign Keys
    FOREIGN KEY (department_id) REFERENCES departments(department_id) 
        ON DELETE RESTRICT ON UPDATE CASCADE,
    FOREIGN KEY (faculty_id) REFERENCES faculty(faculty_id) 
        ON DELETE SET NULL ON UPDATE CASCADE,
    
    -- Constraints
    CONSTRAINT chk_credits CHECK (credits >= 1 AND credits <= 6),
    
    -- Indexes
    INDEX idx_course_code (course_code),
    INDEX idx_course_dept (department_id),
    INDEX idx_course_faculty (faculty_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- TABLE 5: ENROLLMENTS (Junction Table)
-- =====================================================
CREATE TABLE enrollments (
    enrollment_id INT AUTO_INCREMENT PRIMARY KEY,
    student_id INT NOT NULL,
    course_id INT NOT NULL,
    semester VARCHAR(20) NOT NULL,
    enrollment_date DATE NOT NULL DEFAULT (CURRENT_DATE),
    status ENUM('enrolled', 'completed', 'dropped', 'failed') DEFAULT 'enrolled',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Foreign Keys
    FOREIGN KEY (student_id) REFERENCES students(student_id) 
        ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (course_id) REFERENCES courses(course_id) 
        ON DELETE CASCADE ON UPDATE CASCADE,
    
    -- Prevent duplicate enrollments
    UNIQUE KEY unique_enrollment (student_id, course_id, semester),
    
    -- Indexes
    INDEX idx_student_enrollment (student_id),
    INDEX idx_course_enrollment (course_id),
    INDEX idx_semester (semester)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- TABLE 6: GRADES
-- =====================================================
CREATE TABLE grades (
    grade_id INT AUTO_INCREMENT PRIMARY KEY,
    student_id INT NOT NULL,
    course_id INT NOT NULL,
    grade DECIMAL(5, 2) NOT NULL,
    letter_grade VARCHAR(2),
    grade_point DECIMAL(3, 2),
    semester VARCHAR(20) NOT NULL,
    grade_date DATE NOT NULL DEFAULT (CURRENT_DATE),
    remarks TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Foreign Keys
    FOREIGN KEY (student_id) REFERENCES students(student_id) 
        ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (course_id) REFERENCES courses(course_id) 
        ON DELETE CASCADE ON UPDATE CASCADE,
    
    -- Constraints
    CONSTRAINT chk_grade_range CHECK (grade >= 0 AND grade <= 100),
    CONSTRAINT chk_grade_point_range CHECK (grade_point >= 0.00 AND grade_point <= 4.00),
    
    -- Prevent duplicate grades for same course and semester
    UNIQUE KEY unique_grade (student_id, course_id, semester),
    
    -- Indexes
    INDEX idx_student_grade (student_id),
    INDEX idx_course_grade (course_id),
    INDEX idx_semester_grade (semester)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- TABLE 7: AUDIT LOG (For Trigger Demonstration)
-- =====================================================
CREATE TABLE audit_log (
    log_id INT AUTO_INCREMENT PRIMARY KEY,
    table_name VARCHAR(50) NOT NULL,
    operation VARCHAR(10) NOT NULL,
    record_id INT NOT NULL,
    old_value TEXT,
    new_value TEXT,
    user_name VARCHAR(50),
    log_timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Indexes
    INDEX idx_table_name (table_name),
    INDEX idx_operation (operation),
    INDEX idx_timestamp (log_timestamp)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- INSERT SAMPLE DATA
-- =====================================================

-- Insert Departments
INSERT INTO departments (department_name, department_code, description) VALUES
('Computer Science & Engineering', 'CSE', 'Computer Science and Engineering Department'),
('Electronics & Communication', 'ECE', 'Electronics and Communication Engineering Department'),
('Mechanical Engineering', 'ME', 'Mechanical Engineering Department'),
('Civil Engineering', 'CE', 'Civil Engineering Department'),
('Information Technology', 'IT', 'Information Technology Department');

-- Insert Faculty
INSERT INTO faculty (first_name, last_name, email, phone, department_id, designation, hire_date) VALUES
('Rajesh', 'Kumar', 'rajesh.kumar@sts.edu', '9876543210', 1, 'Professor', '2015-08-01'),
('Priya', 'Sharma', 'priya.sharma@sts.edu', '9876543211', 1, 'Associate Professor', '2017-07-15'),
('Amit', 'Verma', 'amit.verma@sts.edu', '9876543212', 2, 'Assistant Professor', '2019-01-10'),
('Sneha', 'Patel', 'sneha.patel@sts.edu', '9876543213', 3, 'Professor', '2014-06-20'),
('Vikram', 'Singh', 'vikram.singh@sts.edu', '9876543214', 1, 'Assistant Professor', '2020-08-01');

-- Insert Courses
INSERT INTO courses (course_code, course_name, credits, department_id, faculty_id, description) VALUES
('CSE101', 'Introduction to Programming', 4, 1, 1, 'Basic programming concepts using C'),
('CSE201', 'Data Structures', 4, 1, 2, 'Advanced data structures and algorithms'),
('CSE301', 'Database Management Systems', 4, 1, 1, 'Relational databases, SQL, and normalization'),
('CSE302', 'Operating Systems', 4, 1, 5, 'Process management, memory management, and file systems'),
('CSE401', 'Computer Networks', 3, 1, 2, 'Network protocols and architecture'),
('ECE101', 'Digital Electronics', 4, 2, 3, 'Digital circuits and logic design'),
('ME101', 'Engineering Mechanics', 4, 3, 4, 'Statics and dynamics of mechanical systems');

-- Insert Students
INSERT INTO students (first_name, last_name, email, phone, date_of_birth, department_id, enrollment_year) VALUES
('Rahul', 'Gupta', 'rahul.gupta@student.sts.edu', '9123456789', '2003-05-15', 1, 2021),
('Ananya', 'Reddy', 'ananya.reddy@student.sts.edu', '9123456790', '2003-08-22', 1, 2021),
('Karan', 'Malhotra', 'karan.malhotra@student.sts.edu', '9123456791', '2002-11-10', 1, 2021),
('Priyanka', 'Nair', 'priyanka.nair@student.sts.edu', '9123456792', '2003-03-18', 2, 2021),
('Arjun', 'Desai', 'arjun.desai@student.sts.edu', '9123456793', '2003-07-25', 1, 2022),
('Divya', 'Iyer', 'divya.iyer@student.sts.edu', '9123456794', '2004-01-30', 1, 2022);

-- Insert Enrollments
INSERT INTO enrollments (student_id, course_id, semester, enrollment_date, status) VALUES
(1, 1, 'Fall 2021', '2021-08-15', 'completed'),
(1, 2, 'Spring 2022', '2022-01-10', 'completed'),
(1, 3, 'Fall 2024', '2024-08-15', 'enrolled'),
(2, 1, 'Fall 2021', '2021-08-15', 'completed'),
(2, 2, 'Spring 2022', '2022-01-10', 'completed'),
(2, 3, 'Fall 2024', '2024-08-15', 'enrolled'),
(3, 1, 'Fall 2021', '2021-08-15', 'completed'),
(3, 2, 'Spring 2022', '2022-01-10', 'completed'),
(5, 1, 'Fall 2022', '2022-08-15', 'completed'),
(5, 2, 'Spring 2023', '2023-01-10', 'enrolled'),
(6, 1, 'Fall 2022', '2022-08-15', 'enrolled');

-- Insert Grades (Triggers will auto-calculate letter grades and GPA)
INSERT INTO grades (student_id, course_id, grade, semester, grade_date) VALUES
(1, 1, 85.5, 'Fall 2021', '2021-12-15'),
(1, 2, 78.0, 'Spring 2022', '2022-05-20'),
(2, 1, 92.0, 'Fall 2021', '2021-12-15'),
(2, 2, 88.5, 'Spring 2022', '2022-05-20'),
(3, 1, 76.0, 'Fall 2021', '2021-12-15'),
(3, 2, 82.0, 'Spring 2022', '2022-05-20'),
(5, 1, 90.0, 'Fall 2022', '2022-12-15');

-- =====================================================
-- DATABASE STATISTICS
-- =====================================================
SELECT 
    'Database Created Successfully!' as Status,
    (SELECT COUNT(*) FROM departments) as Departments,
    (SELECT COUNT(*) FROM faculty) as Faculty,
    (SELECT COUNT(*) FROM courses) as Courses,
    (SELECT COUNT(*) FROM students) as Students,
    (SELECT COUNT(*) FROM enrollments) as Enrollments,
    (SELECT COUNT(*) FROM grades) as Grades;

