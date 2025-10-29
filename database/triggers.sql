-- =====================================================
-- Student Tracking System (STS) - Database Triggers
-- Advanced DBMS Concepts - Automatic Operations
-- =====================================================

USE sts_database;

-- =====================================================
-- TRIGGER 1: AUTO-CALCULATE LETTER GRADE AND GRADE POINT
-- Executes BEFORE INSERT on grades table
-- =====================================================

DELIMITER $$

CREATE TRIGGER calculate_letter_grade_before_insert
BEFORE INSERT ON grades
FOR EACH ROW
BEGIN
    -- Calculate letter grade and grade point based on percentage
    IF NEW.grade >= 90 THEN
        SET NEW.letter_grade = 'A+';
        SET NEW.grade_point = 4.00;
    ELSEIF NEW.grade >= 85 THEN
        SET NEW.letter_grade = 'A';
        SET NEW.grade_point = 4.00;
    ELSEIF NEW.grade >= 80 THEN
        SET NEW.letter_grade = 'A-';
        SET NEW.grade_point = 3.70;
    ELSEIF NEW.grade >= 75 THEN
        SET NEW.letter_grade = 'B+';
        SET NEW.grade_point = 3.30;
    ELSEIF NEW.grade >= 70 THEN
        SET NEW.letter_grade = 'B';
        SET NEW.grade_point = 3.00;
    ELSEIF NEW.grade >= 65 THEN
        SET NEW.letter_grade = 'B-';
        SET NEW.grade_point = 2.70;
    ELSEIF NEW.grade >= 60 THEN
        SET NEW.letter_grade = 'C+';
        SET NEW.grade_point = 2.30;
    ELSEIF NEW.grade >= 55 THEN
        SET NEW.letter_grade = 'C';
        SET NEW.grade_point = 2.00;
    ELSEIF NEW.grade >= 50 THEN
        SET NEW.letter_grade = 'C-';
        SET NEW.grade_point = 1.70;
    ELSEIF NEW.grade >= 40 THEN
        SET NEW.letter_grade = 'D';
        SET NEW.grade_point = 1.00;
    ELSE
        SET NEW.letter_grade = 'F';
        SET NEW.grade_point = 0.00;
    END IF;
END$$

DELIMITER ;

-- =====================================================
-- TRIGGER 2: AUTO-CALCULATE LETTER GRADE ON UPDATE
-- Executes BEFORE UPDATE on grades table
-- =====================================================

DELIMITER $$

CREATE TRIGGER calculate_letter_grade_before_update
BEFORE UPDATE ON grades
FOR EACH ROW
BEGIN
    -- Recalculate letter grade and grade point if grade changes
    IF NEW.grade <> OLD.grade THEN
        IF NEW.grade >= 90 THEN
            SET NEW.letter_grade = 'A+';
            SET NEW.grade_point = 4.00;
        ELSEIF NEW.grade >= 85 THEN
            SET NEW.letter_grade = 'A';
            SET NEW.grade_point = 4.00;
        ELSEIF NEW.grade >= 80 THEN
            SET NEW.letter_grade = 'A-';
            SET NEW.grade_point = 3.70;
        ELSEIF NEW.grade >= 75 THEN
            SET NEW.letter_grade = 'B+';
            SET NEW.grade_point = 3.30;
        ELSEIF NEW.grade >= 70 THEN
            SET NEW.letter_grade = 'B';
            SET NEW.grade_point = 3.00;
        ELSEIF NEW.grade >= 65 THEN
            SET NEW.letter_grade = 'B-';
            SET NEW.grade_point = 2.70;
        ELSEIF NEW.grade >= 60 THEN
            SET NEW.letter_grade = 'C+';
            SET NEW.grade_point = 2.30;
        ELSEIF NEW.grade >= 55 THEN
            SET NEW.letter_grade = 'C';
            SET NEW.grade_point = 2.00;
        ELSEIF NEW.grade >= 50 THEN
            SET NEW.letter_grade = 'C-';
            SET NEW.grade_point = 1.70;
        ELSEIF NEW.grade >= 40 THEN
            SET NEW.letter_grade = 'D';
            SET NEW.grade_point = 1.00;
        ELSE
            SET NEW.letter_grade = 'F';
            SET NEW.grade_point = 0.00;
        END IF;
    END IF;
END$$

DELIMITER ;

-- =====================================================
-- TRIGGER 3: AUTO-CALCULATE STUDENT GPA AFTER INSERT
-- Executes AFTER INSERT on grades table
-- Calculates weighted GPA based on course credits
-- =====================================================

DELIMITER $$

CREATE TRIGGER update_gpa_after_grade_insert
AFTER INSERT ON grades
FOR EACH ROW
BEGIN
    DECLARE total_grade_points DECIMAL(10, 2);
    DECLARE total_credits INT;
    DECLARE calculated_gpa DECIMAL(3, 2);
    
    -- Calculate weighted GPA
    SELECT 
        SUM(g.grade_point * c.credits),
        SUM(c.credits)
    INTO total_grade_points, total_credits
    FROM grades g
    JOIN courses c ON g.course_id = c.course_id
    WHERE g.student_id = NEW.student_id;
    
    -- Calculate GPA
    IF total_credits > 0 THEN
        SET calculated_gpa = total_grade_points / total_credits;
    ELSE
        SET calculated_gpa = 0.00;
    END IF;
    
    -- Update student's GPA
    UPDATE students 
    SET gpa = calculated_gpa 
    WHERE student_id = NEW.student_id;
END$$

DELIMITER ;

-- =====================================================
-- TRIGGER 4: AUTO-CALCULATE STUDENT GPA AFTER UPDATE
-- Executes AFTER UPDATE on grades table
-- =====================================================

DELIMITER $$

CREATE TRIGGER update_gpa_after_grade_update
AFTER UPDATE ON grades
FOR EACH ROW
BEGIN
    DECLARE total_grade_points DECIMAL(10, 2);
    DECLARE total_credits INT;
    DECLARE calculated_gpa DECIMAL(3, 2);
    
    -- Calculate weighted GPA
    SELECT 
        SUM(g.grade_point * c.credits),
        SUM(c.credits)
    INTO total_grade_points, total_credits
    FROM grades g
    JOIN courses c ON g.course_id = c.course_id
    WHERE g.student_id = NEW.student_id;
    
    -- Calculate GPA
    IF total_credits > 0 THEN
        SET calculated_gpa = total_grade_points / total_credits;
    ELSE
        SET calculated_gpa = 0.00;
    END IF;
    
    -- Update student's GPA
    UPDATE students 
    SET gpa = calculated_gpa 
    WHERE student_id = NEW.student_id;
END$$

DELIMITER ;

-- =====================================================
-- TRIGGER 5: AUTO-CALCULATE STUDENT GPA AFTER DELETE
-- Executes AFTER DELETE on grades table
-- =====================================================

DELIMITER $$

CREATE TRIGGER update_gpa_after_grade_delete
AFTER DELETE ON grades
FOR EACH ROW
BEGIN
    DECLARE total_grade_points DECIMAL(10, 2);
    DECLARE total_credits INT;
    DECLARE calculated_gpa DECIMAL(3, 2);
    
    -- Calculate weighted GPA
    SELECT 
        SUM(g.grade_point * c.credits),
        SUM(c.credits)
    INTO total_grade_points, total_credits
    FROM grades g
    JOIN courses c ON g.course_id = c.course_id
    WHERE g.student_id = OLD.student_id;
    
    -- Calculate GPA
    IF total_credits > 0 THEN
        SET calculated_gpa = total_grade_points / total_credits;
    ELSE
        SET calculated_gpa = 0.00;
    END IF;
    
    -- Update student's GPA
    UPDATE students 
    SET gpa = calculated_gpa 
    WHERE student_id = OLD.student_id;
END$$

DELIMITER ;

-- =====================================================
-- TRIGGER 6: AUDIT LOG FOR STUDENT UPDATES
-- Executes AFTER UPDATE on students table
-- Maintains audit trail of changes
-- =====================================================

DELIMITER $$

CREATE TRIGGER audit_student_update
AFTER UPDATE ON students
FOR EACH ROW
BEGIN
    INSERT INTO audit_log (table_name, operation, record_id, old_value, new_value, user_name)
    VALUES (
        'students',
        'UPDATE',
        NEW.student_id,
        CONCAT('Name: ', OLD.first_name, ' ', OLD.last_name, ', Email: ', OLD.email, ', GPA: ', OLD.gpa),
        CONCAT('Name: ', NEW.first_name, ' ', NEW.last_name, ', Email: ', NEW.email, ', GPA: ', NEW.gpa),
        CURRENT_USER()
    );
END$$

DELIMITER ;

-- =====================================================
-- TRIGGER 7: AUDIT LOG FOR GRADE INSERTS
-- Executes AFTER INSERT on grades table
-- =====================================================

DELIMITER $$

CREATE TRIGGER audit_grade_insert
AFTER INSERT ON grades
FOR EACH ROW
BEGIN
    INSERT INTO audit_log (table_name, operation, record_id, new_value, user_name)
    VALUES (
        'grades',
        'INSERT',
        NEW.grade_id,
        CONCAT('Student ID: ', NEW.student_id, ', Course ID: ', NEW.course_id, 
               ', Grade: ', NEW.grade, ', Letter: ', NEW.letter_grade),
        CURRENT_USER()
    );
END$$

DELIMITER ;

-- =====================================================
-- TRIGGER 8: AUTO-UPDATE ENROLLMENT STATUS
-- Executes AFTER INSERT on grades table
-- Changes enrollment status to 'completed'
-- =====================================================

DELIMITER $$

CREATE TRIGGER update_enrollment_status
AFTER INSERT ON grades
FOR EACH ROW
BEGIN
    UPDATE enrollments
    SET status = 'completed'
    WHERE student_id = NEW.student_id 
      AND course_id = NEW.course_id 
      AND semester = NEW.semester
      AND status = 'enrolled';
END$$

DELIMITER ;

-- =====================================================
-- TRIGGER 9: VALIDATE ENROLLMENT DATE
-- Executes BEFORE INSERT on enrollments table
-- Ensures enrollment date is not in the future
-- =====================================================

DELIMITER $$

CREATE TRIGGER validate_enrollment_date
BEFORE INSERT ON enrollments
FOR EACH ROW
BEGIN
    IF NEW.enrollment_date > CURDATE() THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Enrollment date cannot be in the future';
    END IF;
END$$

DELIMITER ;

-- =====================================================
-- TRIGGER 10: PREVENT DUPLICATE ACTIVE ENROLLMENTS
-- Executes BEFORE INSERT on enrollments table
-- =====================================================

DELIMITER $$

CREATE TRIGGER prevent_duplicate_enrollment
BEFORE INSERT ON enrollments
FOR EACH ROW
BEGIN
    DECLARE enrollment_count INT;
    
    SELECT COUNT(*) INTO enrollment_count
    FROM enrollments
    WHERE student_id = NEW.student_id 
      AND course_id = NEW.course_id 
      AND semester = NEW.semester;
    
    IF enrollment_count > 0 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Student is already enrolled in this course for the semester';
    END IF;
END$$

DELIMITER ;

-- =====================================================
-- Display Triggers Created
-- =====================================================

SELECT 
    'Triggers Created Successfully!' as Status,
    COUNT(*) as Total_Triggers
FROM information_schema.TRIGGERS
WHERE TRIGGER_SCHEMA = 'sts_database';

-- Show all triggers
SHOW TRIGGERS FROM sts_database;


