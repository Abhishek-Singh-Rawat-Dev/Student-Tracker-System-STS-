-- =====================================================
-- Student Tracking System (STS) - Stored Procedures
-- Advanced Database Operations
-- =====================================================

USE sts_database;

-- =====================================================
-- PROCEDURE 1: ENROLL STUDENT IN COURSE
-- Automated enrollment with validation
-- =====================================================

DELIMITER $$

CREATE PROCEDURE enroll_student_in_course(
    IN p_student_id INT,
    IN p_course_id INT,
    IN p_semester VARCHAR(20)
)
BEGIN
    DECLARE v_already_enrolled INT;
    DECLARE v_student_exists INT;
    DECLARE v_course_exists INT;
    
    -- Check if student exists
    SELECT COUNT(*) INTO v_student_exists
    FROM students WHERE student_id = p_student_id;
    
    IF v_student_exists = 0 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Student does not exist';
    END IF;
    
    -- Check if course exists
    SELECT COUNT(*) INTO v_course_exists
    FROM courses WHERE course_id = p_course_id;
    
    IF v_course_exists = 0 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Course does not exist';
    END IF;
    
    -- Check if already enrolled
    SELECT COUNT(*) INTO v_already_enrolled
    FROM enrollments
    WHERE student_id = p_student_id 
      AND course_id = p_course_id 
      AND semester = p_semester;
    
    IF v_already_enrolled > 0 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Student is already enrolled in this course';
    END IF;
    
    -- Enroll the student
    INSERT INTO enrollments (student_id, course_id, semester, enrollment_date)
    VALUES (p_student_id, p_course_id, p_semester, CURDATE());
    
    SELECT 'Student enrolled successfully!' AS Result;
END$$

DELIMITER ;

-- =====================================================
-- PROCEDURE 2: BULK STUDENT ENROLLMENT
-- Enroll multiple students in a course
-- =====================================================

DELIMITER $$

CREATE PROCEDURE bulk_enroll_students(
    IN p_course_id INT,
    IN p_semester VARCHAR(20),
    IN p_student_ids TEXT  -- Comma-separated student IDs
)
BEGIN
    DECLARE v_student_id INT;
    DECLARE v_pos INT;
    DECLARE v_student_list TEXT;
    DECLARE v_count INT DEFAULT 0;
    
    SET v_student_list = CONCAT(p_student_ids, ',');
    
    WHILE LENGTH(v_student_list) > 0 DO
        SET v_pos = LOCATE(',', v_student_list);
        SET v_student_id = CAST(LEFT(v_student_list, v_pos - 1) AS UNSIGNED);
        
        -- Try to enroll each student
        IF v_student_id > 0 THEN
            INSERT IGNORE INTO enrollments (student_id, course_id, semester, enrollment_date)
            VALUES (v_student_id, p_course_id, p_semester, CURDATE());
            
            IF ROW_COUNT() > 0 THEN
                SET v_count = v_count + 1;
            END IF;
        END IF;
        
        SET v_student_list = SUBSTRING(v_student_list, v_pos + 1);
    END WHILE;
    
    SELECT CONCAT(v_count, ' students enrolled successfully!') AS Result;
END$$

DELIMITER ;

-- =====================================================
-- PROCEDURE 3: CALCULATE AND UPDATE ALL GPAs
-- Recalculate GPA for all students
-- =====================================================

DELIMITER $$

CREATE PROCEDURE recalculate_all_gpas()
BEGIN
    DECLARE done INT DEFAULT FALSE;
    DECLARE v_student_id INT;
    DECLARE v_total_grade_points DECIMAL(10, 2);
    DECLARE v_total_credits INT;
    DECLARE v_gpa DECIMAL(3, 2);
    
    DECLARE student_cursor CURSOR FOR 
        SELECT DISTINCT student_id FROM students;
    
    DECLARE CONTINUE HANDLER FOR NOT FOUND SET done = TRUE;
    
    OPEN student_cursor;
    
    student_loop: LOOP
        FETCH student_cursor INTO v_student_id;
        
        IF done THEN
            LEAVE student_loop;
        END IF;
        
        -- Calculate GPA for each student
        SELECT 
            COALESCE(SUM(g.grade_point * c.credits), 0),
            COALESCE(SUM(c.credits), 0)
        INTO v_total_grade_points, v_total_credits
        FROM grades g
        JOIN courses c ON g.course_id = c.course_id
        WHERE g.student_id = v_student_id;
        
        IF v_total_credits > 0 THEN
            SET v_gpa = v_total_grade_points / v_total_credits;
        ELSE
            SET v_gpa = 0.00;
        END IF;
        
        UPDATE students 
        SET gpa = v_gpa 
        WHERE student_id = v_student_id;
    END LOOP;
    
    CLOSE student_cursor;
    
    SELECT 'All GPAs recalculated successfully!' AS Result;
END$$

DELIMITER ;

-- =====================================================
-- PROCEDURE 4: GET STUDENT REPORT CARD
-- Generate complete report card for a student
-- =====================================================

DELIMITER $$

CREATE PROCEDURE get_student_report_card(
    IN p_student_id INT
)
BEGIN
    -- Student Information
    SELECT 
        s.student_id,
        CONCAT(s.first_name, ' ', s.last_name) AS student_name,
        s.email,
        d.department_name,
        s.enrollment_year,
        s.gpa,
        s.status
    FROM students s
    JOIN departments d ON s.department_id = d.department_id
    WHERE s.student_id = p_student_id;
    
    -- Course-wise grades
    SELECT 
        c.course_code,
        c.course_name,
        c.credits,
        g.grade,
        g.letter_grade,
        g.grade_point,
        g.semester,
        CONCAT(f.first_name, ' ', f.last_name) AS faculty_name
    FROM grades g
    JOIN courses c ON g.course_id = c.course_id
    LEFT JOIN faculty f ON c.faculty_id = f.faculty_id
    WHERE g.student_id = p_student_id
    ORDER BY g.semester DESC, c.course_name;
    
    -- Semester-wise summary
    SELECT 
        g.semester,
        COUNT(*) AS courses,
        SUM(c.credits) AS total_credits,
        ROUND(AVG(g.grade), 2) AS average_percentage,
        ROUND(AVG(g.grade_point), 2) AS semester_gpa
    FROM grades g
    JOIN courses c ON g.course_id = c.course_id
    WHERE g.student_id = p_student_id
    GROUP BY g.semester
    ORDER BY g.semester DESC;
END$$

DELIMITER ;

-- =====================================================
-- PROCEDURE 5: ADD GRADE WITH VALIDATION
-- Add grade with comprehensive validation
-- =====================================================

DELIMITER $$

CREATE PROCEDURE add_grade(
    IN p_student_id INT,
    IN p_course_id INT,
    IN p_grade DECIMAL(5, 2),
    IN p_semester VARCHAR(20)
)
BEGIN
    DECLARE v_enrolled INT;
    
    -- Validate grade range
    IF p_grade < 0 OR p_grade > 100 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Grade must be between 0 and 100';
    END IF;
    
    -- Check if student is enrolled in the course
    SELECT COUNT(*) INTO v_enrolled
    FROM enrollments
    WHERE student_id = p_student_id 
      AND course_id = p_course_id 
      AND semester = p_semester;
    
    IF v_enrolled = 0 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Student is not enrolled in this course';
    END IF;
    
    -- Insert grade (triggers will handle letter grade and GPA calculation)
    INSERT INTO grades (student_id, course_id, grade, semester, grade_date)
    VALUES (p_student_id, p_course_id, p_grade, p_semester, CURDATE());
    
    SELECT 'Grade added successfully!' AS Result;
END$$

DELIMITER ;

-- =====================================================
-- PROCEDURE 6: GET COURSE STATISTICS
-- Comprehensive course analytics
-- =====================================================

DELIMITER $$

CREATE PROCEDURE get_course_statistics(
    IN p_course_id INT
)
BEGIN
    -- Course information
    SELECT 
        c.course_code,
        c.course_name,
        c.credits,
        d.department_name,
        CONCAT(f.first_name, ' ', f.last_name) AS faculty_name,
        c.description
    FROM courses c
    JOIN departments d ON c.department_id = d.department_id
    LEFT JOIN faculty f ON c.faculty_id = f.faculty_id
    WHERE c.course_id = p_course_id;
    
    -- Enrollment statistics
    SELECT 
        COUNT(DISTINCT e.student_id) AS total_enrolled,
        COUNT(DISTINCT CASE WHEN e.status = 'enrolled' THEN e.student_id END) AS currently_enrolled,
        COUNT(DISTINCT CASE WHEN e.status = 'completed' THEN e.student_id END) AS completed
    FROM enrollments e
    WHERE e.course_id = p_course_id;
    
    -- Grade statistics
    SELECT 
        COUNT(*) AS total_graded,
        ROUND(AVG(grade), 2) AS average_grade,
        MAX(grade) AS highest_grade,
        MIN(grade) AS lowest_grade,
        ROUND(AVG(grade_point), 2) AS average_gpa,
        COUNT(CASE WHEN letter_grade IN ('A+', 'A') THEN 1 END) AS grade_a_count,
        COUNT(CASE WHEN letter_grade IN ('B+', 'B', 'B-') THEN 1 END) AS grade_b_count,
        COUNT(CASE WHEN letter_grade IN ('C+', 'C', 'C-') THEN 1 END) AS grade_c_count,
        COUNT(CASE WHEN letter_grade = 'D' THEN 1 END) AS grade_d_count,
        COUNT(CASE WHEN letter_grade = 'F' THEN 1 END) AS grade_f_count
    FROM grades
    WHERE course_id = p_course_id;
END$$

DELIMITER ;

-- =====================================================
-- PROCEDURE 7: GET DEPARTMENT REPORT
-- Department-wise comprehensive report
-- =====================================================

DELIMITER $$

CREATE PROCEDURE get_department_report(
    IN p_department_id INT
)
BEGIN
    -- Department information
    SELECT 
        department_name,
        department_code,
        description
    FROM departments
    WHERE department_id = p_department_id;
    
    -- Student statistics
    SELECT 
        COUNT(*) AS total_students,
        COUNT(CASE WHEN status = 'active' THEN 1 END) AS active_students,
        COUNT(CASE WHEN status = 'graduated' THEN 1 END) AS graduated_students,
        ROUND(AVG(gpa), 2) AS average_gpa,
        MAX(gpa) AS highest_gpa
    FROM students
    WHERE department_id = p_department_id;
    
    -- Faculty statistics
    SELECT 
        COUNT(*) AS total_faculty,
        COUNT(CASE WHEN status = 'active' THEN 1 END) AS active_faculty
    FROM faculty
    WHERE department_id = p_department_id;
    
    -- Course statistics
    SELECT 
        COUNT(*) AS total_courses,
        SUM(credits) AS total_credits,
        COUNT(CASE WHEN status = 'active' THEN 1 END) AS active_courses
    FROM courses
    WHERE department_id = p_department_id;
END$$

DELIMITER ;

-- =====================================================
-- PROCEDURE 8: SEARCH STUDENTS
-- Advanced student search with filters
-- =====================================================

DELIMITER $$

CREATE PROCEDURE search_students(
    IN p_search_term VARCHAR(100),
    IN p_department_id INT,
    IN p_status VARCHAR(20)
)
BEGIN
    SELECT 
        s.student_id,
        CONCAT(s.first_name, ' ', s.last_name) AS student_name,
        s.email,
        d.department_name,
        s.enrollment_year,
        s.gpa,
        s.status
    FROM students s
    JOIN departments d ON s.department_id = d.department_id
    WHERE 
        (p_search_term IS NULL OR 
         s.first_name LIKE CONCAT('%', p_search_term, '%') OR
         s.last_name LIKE CONCAT('%', p_search_term, '%') OR
         s.email LIKE CONCAT('%', p_search_term, '%'))
        AND (p_department_id IS NULL OR s.department_id = p_department_id)
        AND (p_status IS NULL OR s.status = p_status)
    ORDER BY s.last_name, s.first_name;
END$$

DELIMITER ;

-- =====================================================
-- PROCEDURE 9: UPDATE STUDENT STATUS
-- Bulk update student status
-- =====================================================

DELIMITER $$

CREATE PROCEDURE update_student_status(
    IN p_student_id INT,
    IN p_new_status VARCHAR(20)
)
BEGIN
    DECLARE v_valid_status INT DEFAULT 0;
    
    -- Validate status
    IF p_new_status IN ('active', 'inactive', 'graduated', 'suspended') THEN
        SET v_valid_status = 1;
    END IF;
    
    IF v_valid_status = 0 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Invalid status. Must be: active, inactive, graduated, or suspended';
    END IF;
    
    UPDATE students
    SET status = p_new_status
    WHERE student_id = p_student_id;
    
    IF ROW_COUNT() > 0 THEN
        SELECT 'Student status updated successfully!' AS Result;
    ELSE
        SELECT 'Student not found!' AS Result;
    END IF;
END$$

DELIMITER ;

-- =====================================================
-- PROCEDURE 10: GET TOP PERFORMERS
-- Get top N students by GPA
-- =====================================================

DELIMITER $$

CREATE PROCEDURE get_top_performers(
    IN p_limit INT,
    IN p_department_id INT
)
BEGIN
    SELECT 
        s.student_id,
        CONCAT(s.first_name, ' ', s.last_name) AS student_name,
        s.email,
        d.department_name,
        s.enrollment_year,
        s.gpa,
        COUNT(DISTINCT g.grade_id) AS courses_completed
    FROM students s
    JOIN departments d ON s.department_id = d.department_id
    LEFT JOIN grades g ON s.student_id = g.student_id
    WHERE 
        (p_department_id IS NULL OR s.department_id = p_department_id)
        AND s.gpa > 0
    GROUP BY s.student_id
    HAVING courses_completed >= 2
    ORDER BY s.gpa DESC, courses_completed DESC
    LIMIT p_limit;
END$$

DELIMITER ;

-- =====================================================
-- Display Procedures Created
-- =====================================================

SELECT 
    'Stored Procedures Created Successfully!' as Status,
    COUNT(*) as Total_Procedures
FROM information_schema.ROUTINES
WHERE ROUTINE_SCHEMA = 'sts_database' AND ROUTINE_TYPE = 'PROCEDURE';

-- Show all procedures
SHOW PROCEDURE STATUS WHERE Db = 'sts_database';


