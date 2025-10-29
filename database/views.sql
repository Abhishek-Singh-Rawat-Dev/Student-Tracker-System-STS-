-- =====================================================
-- Student Tracking System (STS) - Database Views
-- Complex Queries and Reporting
-- =====================================================

USE sts_database;

-- =====================================================
-- VIEW 1: STUDENT REPORT CARDS
-- Comprehensive student performance view
-- =====================================================

CREATE OR REPLACE VIEW student_report_cards AS
SELECT 
    s.student_id,
    CONCAT(s.first_name, ' ', s.last_name) AS student_name,
    s.email AS student_email,
    d.department_name,
    c.course_code,
    c.course_name,
    c.credits,
    g.grade,
    g.letter_grade,
    g.grade_point,
    g.semester,
    g.grade_date,
    CONCAT(f.first_name, ' ', f.last_name) AS faculty_name,
    s.gpa AS current_gpa
FROM students s
JOIN grades g ON s.student_id = g.student_id
JOIN courses c ON g.course_id = c.course_id
JOIN departments d ON s.department_id = d.department_id
LEFT JOIN faculty f ON c.faculty_id = f.faculty_id
ORDER BY s.student_id, g.semester DESC, c.course_name;

-- =====================================================
-- VIEW 2: STUDENT SUMMARY
-- Overall student statistics
-- =====================================================

CREATE OR REPLACE VIEW student_summary AS
SELECT 
    s.student_id,
    CONCAT(s.first_name, ' ', s.last_name) AS student_name,
    s.email,
    d.department_name,
    s.enrollment_year,
    s.gpa,
    s.status,
    COUNT(DISTINCT e.course_id) AS courses_enrolled,
    COUNT(DISTINCT g.grade_id) AS courses_completed,
    ROUND(AVG(g.grade), 2) AS average_percentage,
    MAX(g.grade) AS highest_grade,
    MIN(g.grade) AS lowest_grade
FROM students s
LEFT JOIN departments d ON s.department_id = d.department_id
LEFT JOIN enrollments e ON s.student_id = e.student_id
LEFT JOIN grades g ON s.student_id = g.student_id
GROUP BY s.student_id
ORDER BY s.gpa DESC;

-- =====================================================
-- VIEW 3: COURSE ENROLLMENT STATISTICS
-- Course-wise enrollment and performance
-- =====================================================

CREATE OR REPLACE VIEW course_statistics AS
SELECT 
    c.course_id,
    c.course_code,
    c.course_name,
    c.credits,
    d.department_name,
    CONCAT(f.first_name, ' ', f.last_name) AS faculty_name,
    COUNT(DISTINCT e.student_id) AS total_enrolled,
    COUNT(DISTINCT g.student_id) AS total_graded,
    ROUND(AVG(g.grade), 2) AS average_grade,
    MAX(g.grade) AS highest_grade,
    MIN(g.grade) AS lowest_grade,
    ROUND(AVG(g.grade_point), 2) AS average_grade_point
FROM courses c
LEFT JOIN departments d ON c.department_id = d.department_id
LEFT JOIN faculty f ON c.faculty_id = f.faculty_id
LEFT JOIN enrollments e ON c.course_id = e.course_id
LEFT JOIN grades g ON c.course_id = g.course_id
GROUP BY c.course_id
ORDER BY total_enrolled DESC;

-- =====================================================
-- VIEW 4: DEPARTMENT STATISTICS
-- Department-wise performance metrics
-- =====================================================

CREATE OR REPLACE VIEW department_statistics AS
SELECT 
    d.department_id,
    d.department_name,
    d.department_code,
    COUNT(DISTINCT s.student_id) AS total_students,
    COUNT(DISTINCT f.faculty_id) AS total_faculty,
    COUNT(DISTINCT c.course_id) AS total_courses,
    ROUND(AVG(s.gpa), 2) AS average_department_gpa,
    COUNT(DISTINCT CASE WHEN s.status = 'active' THEN s.student_id END) AS active_students,
    COUNT(DISTINCT CASE WHEN s.status = 'graduated' THEN s.student_id END) AS graduated_students
FROM departments d
LEFT JOIN students s ON d.department_id = s.department_id
LEFT JOIN faculty f ON d.department_id = f.department_id
LEFT JOIN courses c ON d.department_id = c.department_id
GROUP BY d.department_id
ORDER BY total_students DESC;

-- =====================================================
-- VIEW 5: FACULTY WORKLOAD
-- Faculty teaching statistics
-- =====================================================

CREATE OR REPLACE VIEW faculty_workload AS
SELECT 
    f.faculty_id,
    CONCAT(f.first_name, ' ', f.last_name) AS faculty_name,
    f.email,
    f.designation,
    d.department_name,
    COUNT(DISTINCT c.course_id) AS courses_teaching,
    COUNT(DISTINCT e.student_id) AS total_students,
    ROUND(AVG(g.grade), 2) AS average_student_grade,
    f.status AS faculty_status
FROM faculty f
LEFT JOIN departments d ON f.department_id = d.department_id
LEFT JOIN courses c ON f.faculty_id = c.faculty_id
LEFT JOIN enrollments e ON c.course_id = e.course_id
LEFT JOIN grades g ON c.course_id = g.course_id
GROUP BY f.faculty_id
ORDER BY courses_teaching DESC, total_students DESC;

-- =====================================================
-- VIEW 6: CURRENT SEMESTER ENROLLMENTS
-- Active enrollments for current semester
-- =====================================================

CREATE OR REPLACE VIEW current_enrollments AS
SELECT 
    e.enrollment_id,
    e.semester,
    CONCAT(s.first_name, ' ', s.last_name) AS student_name,
    s.email AS student_email,
    d.department_name,
    c.course_code,
    c.course_name,
    c.credits,
    CONCAT(f.first_name, ' ', f.last_name) AS faculty_name,
    e.enrollment_date,
    e.status AS enrollment_status
FROM enrollments e
JOIN students s ON e.student_id = s.student_id
JOIN courses c ON e.course_id = c.course_id
JOIN departments d ON s.department_id = d.department_id
LEFT JOIN faculty f ON c.faculty_id = f.faculty_id
WHERE e.status = 'enrolled'
ORDER BY e.enrollment_date DESC;

-- =====================================================
-- VIEW 7: TOP PERFORMING STUDENTS
-- Students with highest GPA
-- =====================================================

CREATE OR REPLACE VIEW top_performers AS
SELECT 
    s.student_id,
    CONCAT(s.first_name, ' ', s.last_name) AS student_name,
    s.email,
    d.department_name,
    s.enrollment_year,
    s.gpa,
    COUNT(DISTINCT g.grade_id) AS courses_completed,
    ROUND(AVG(g.grade), 2) AS average_percentage
FROM students s
JOIN departments d ON s.department_id = d.department_id
LEFT JOIN grades g ON s.student_id = g.student_id
WHERE s.gpa > 0
GROUP BY s.student_id
HAVING courses_completed >= 2
ORDER BY s.gpa DESC, average_percentage DESC
LIMIT 20;

-- =====================================================
-- VIEW 8: GRADE DISTRIBUTION
-- Letter grade distribution across all courses
-- =====================================================

CREATE OR REPLACE VIEW grade_distribution AS
SELECT 
    c.course_code,
    c.course_name,
    g.semester,
    COUNT(CASE WHEN g.letter_grade IN ('A+', 'A') THEN 1 END) AS grade_a,
    COUNT(CASE WHEN g.letter_grade IN ('A-', 'B+', 'B') THEN 1 END) AS grade_b,
    COUNT(CASE WHEN g.letter_grade IN ('B-', 'C+', 'C') THEN 1 END) AS grade_c,
    COUNT(CASE WHEN g.letter_grade = 'D' THEN 1 END) AS grade_d,
    COUNT(CASE WHEN g.letter_grade = 'F' THEN 1 END) AS grade_f,
    COUNT(*) AS total_students,
    ROUND(AVG(g.grade), 2) AS average_grade
FROM grades g
JOIN courses c ON g.course_id = c.course_id
GROUP BY c.course_id, g.semester
ORDER BY c.course_code, g.semester;

-- =====================================================
-- VIEW 9: STUDENT COURSE HISTORY
-- Complete academic history per student
-- =====================================================

CREATE OR REPLACE VIEW student_course_history AS
SELECT 
    s.student_id,
    CONCAT(s.first_name, ' ', s.last_name) AS student_name,
    c.course_code,
    c.course_name,
    c.credits,
    e.semester AS enrolled_semester,
    e.enrollment_date,
    e.status AS enrollment_status,
    COALESCE(g.grade, 0) AS grade,
    COALESCE(g.letter_grade, 'N/A') AS letter_grade,
    COALESCE(g.grade_point, 0) AS grade_point,
    g.grade_date
FROM students s
JOIN enrollments e ON s.student_id = e.student_id
JOIN courses c ON e.course_id = c.course_id
LEFT JOIN grades g ON s.student_id = g.student_id 
    AND c.course_id = g.course_id 
    AND e.semester = g.semester
ORDER BY s.student_id, e.semester DESC, c.course_name;

-- =====================================================
-- VIEW 10: SEMESTER WISE PERFORMANCE
-- Student performance trends by semester
-- =====================================================

CREATE OR REPLACE VIEW semester_performance AS
SELECT 
    s.student_id,
    CONCAT(s.first_name, ' ', s.last_name) AS student_name,
    g.semester,
    COUNT(g.grade_id) AS courses_taken,
    ROUND(AVG(g.grade), 2) AS semester_average,
    ROUND(AVG(g.grade_point), 2) AS semester_gpa,
    MAX(g.grade) AS highest_grade,
    MIN(g.grade) AS lowest_grade,
    SUM(c.credits) AS total_credits
FROM students s
JOIN grades g ON s.student_id = g.student_id
JOIN courses c ON g.course_id = c.course_id
GROUP BY s.student_id, g.semester
ORDER BY s.student_id, g.semester DESC;

-- =====================================================
-- Display Views Created
-- =====================================================

SELECT 
    'Views Created Successfully!' as Status,
    COUNT(*) as Total_Views
FROM information_schema.VIEWS
WHERE TABLE_SCHEMA = 'sts_database';

-- Show all views
SELECT 
    TABLE_NAME as View_Name,
    VIEW_DEFINITION as Definition
FROM information_schema.VIEWS
WHERE TABLE_SCHEMA = 'sts_database';


