-- =====================================================
-- Student Tracking System - Attendance & Prediction Schema
-- AI-Based Grade Prediction & Performance Analysis
-- =====================================================

USE sts_database;

-- =====================================================
-- TABLE 1: ATTENDANCE TRACKING
-- =====================================================
CREATE TABLE IF NOT EXISTS attendance (
    attendance_id INT AUTO_INCREMENT PRIMARY KEY,
    student_id INT NOT NULL,
    course_id INT NOT NULL,
    semester VARCHAR(20) NOT NULL,
    total_classes INT DEFAULT 0,
    attended_classes INT DEFAULT 0,
    attendance_percentage DECIMAL(5, 2) DEFAULT 0.00,
    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Foreign Keys
    FOREIGN KEY (student_id) REFERENCES students(student_id) 
        ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (course_id) REFERENCES courses(course_id) 
        ON DELETE CASCADE ON UPDATE CASCADE,
    
    -- Constraints
    CONSTRAINT chk_attendance_valid CHECK (attended_classes <= total_classes),
    CONSTRAINT chk_attendance_percentage CHECK (attendance_percentage >= 0 AND attendance_percentage <= 100),
    
    -- Unique constraint
    UNIQUE KEY unique_attendance (student_id, course_id, semester),
    
    -- Indexes
    INDEX idx_student_attendance (student_id),
    INDEX idx_course_attendance (course_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- TABLE 2: PREDICTED GRADES
-- =====================================================
CREATE TABLE IF NOT EXISTS predicted_grades (
    prediction_id INT AUTO_INCREMENT PRIMARY KEY,
    student_id INT NOT NULL,
    predicted_gpa DECIMAL(3, 2) DEFAULT 0.00,
    predicted_grade VARCHAR(2),
    potential_score DECIMAL(5, 2) DEFAULT 0.00,
    performance_trend VARCHAR(50),
    risk_level VARCHAR(20),
    confidence_score DECIMAL(5, 2) DEFAULT 0.00,
    
    -- Analysis factors
    avg_marks DECIMAL(5, 2) DEFAULT 0.00,
    avg_attendance DECIMAL(5, 2) DEFAULT 0.00,
    improvement_rate DECIMAL(5, 2) DEFAULT 0.00,
    
    -- Recommendations
    recommendation TEXT,
    prediction_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Foreign Keys
    FOREIGN KEY (student_id) REFERENCES students(student_id) 
        ON DELETE CASCADE ON UPDATE CASCADE,
    
    -- Constraints
    CONSTRAINT chk_predicted_gpa CHECK (predicted_gpa >= 0.00 AND predicted_gpa <= 4.00),
    CONSTRAINT chk_potential_score CHECK (potential_score >= 0 AND potential_score <= 100),
    CONSTRAINT chk_confidence CHECK (confidence_score >= 0 AND confidence_score <= 100),
    
    -- Unique constraint
    UNIQUE KEY unique_prediction (student_id),
    
    -- Index
    INDEX idx_student_prediction (student_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- TABLE 3: PERFORMANCE HISTORY (for trend analysis)
-- =====================================================
CREATE TABLE IF NOT EXISTS performance_history (
    history_id INT AUTO_INCREMENT PRIMARY KEY,
    student_id INT NOT NULL,
    semester VARCHAR(20) NOT NULL,
    avg_grade DECIMAL(5, 2),
    gpa DECIMAL(3, 2),
    attendance_rate DECIMAL(5, 2),
    courses_completed INT DEFAULT 0,
    recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (student_id) REFERENCES students(student_id) 
        ON DELETE CASCADE ON UPDATE CASCADE,
    
    INDEX idx_student_history (student_id),
    INDEX idx_semester_history (semester)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- INSERT SAMPLE ATTENDANCE DATA
-- =====================================================
INSERT INTO attendance (student_id, course_id, semester, total_classes, attended_classes) VALUES
(1, 1, 'Fall 2021', 30, 28),
(1, 2, 'Spring 2022', 35, 32),
(1, 3, 'Fall 2024', 40, 38),
(2, 1, 'Fall 2021', 30, 30),
(2, 2, 'Spring 2022', 35, 34),
(2, 3, 'Fall 2024', 40, 40),
(3, 1, 'Fall 2021', 30, 23),
(3, 2, 'Spring 2022', 35, 26),
(5, 1, 'Fall 2022', 30, 27),
(5, 2, 'Spring 2023', 35, 30),
(6, 1, 'Fall 2022', 30, 25);

-- Update attendance percentages
UPDATE attendance 
SET attendance_percentage = ROUND((attended_classes / total_classes) * 100, 2)
WHERE total_classes > 0;

-- =====================================================
-- TRIGGER: AUTO-UPDATE ATTENDANCE PERCENTAGE
-- =====================================================
DELIMITER $$

CREATE TRIGGER update_attendance_percentage_insert
BEFORE INSERT ON attendance
FOR EACH ROW
BEGIN
    IF NEW.total_classes > 0 THEN
        SET NEW.attendance_percentage = ROUND((NEW.attended_classes / NEW.total_classes) * 100, 2);
    END IF;
END$$

CREATE TRIGGER update_attendance_percentage_update
BEFORE UPDATE ON attendance
FOR EACH ROW
BEGIN
    IF NEW.total_classes > 0 THEN
        SET NEW.attendance_percentage = ROUND((NEW.attended_classes / NEW.total_classes) * 100, 2);
    END IF;
END$$

DELIMITER ;

-- =====================================================
-- STORED PROCEDURE: CALCULATE GRADE PREDICTION
-- Advanced AI-like prediction algorithm
-- =====================================================
DELIMITER $$

CREATE PROCEDURE calculate_grade_prediction(IN p_student_id INT)
BEGIN
    DECLARE v_avg_marks DECIMAL(5, 2) DEFAULT 0;
    DECLARE v_current_gpa DECIMAL(3, 2) DEFAULT 0;
    DECLARE v_avg_attendance DECIMAL(5, 2) DEFAULT 0;
    DECLARE v_improvement_rate DECIMAL(5, 2) DEFAULT 0;
    DECLARE v_predicted_gpa DECIMAL(3, 2) DEFAULT 0;
    DECLARE v_potential_score DECIMAL(5, 2) DEFAULT 0;
    DECLARE v_predicted_grade VARCHAR(2);
    DECLARE v_performance_trend VARCHAR(50);
    DECLARE v_risk_level VARCHAR(20);
    DECLARE v_confidence_score DECIMAL(5, 2) DEFAULT 0;
    DECLARE v_recommendation TEXT;
    
    DECLARE v_recent_avg DECIMAL(5, 2) DEFAULT 0;
    DECLARE v_older_avg DECIMAL(5, 2) DEFAULT 0;
    DECLARE v_grade_count INT DEFAULT 0;
    
    -- Get current statistics
    SELECT 
        AVG(grade),
        COUNT(*)
    INTO v_avg_marks, v_grade_count
    FROM grades
    WHERE student_id = p_student_id;
    
    -- Get current GPA
    SELECT gpa INTO v_current_gpa
    FROM students
    WHERE student_id = p_student_id;
    
    -- Get average attendance
    SELECT AVG(attendance_percentage)
    INTO v_avg_attendance
    FROM attendance
    WHERE student_id = p_student_id;
    
    -- Calculate improvement rate (compare recent vs older performance)
    SELECT AVG(grade) INTO v_recent_avg
    FROM (
        SELECT grade FROM grades
        WHERE student_id = p_student_id
        ORDER BY grade_date DESC
        LIMIT 3
    ) recent;
    
    SELECT AVG(grade) INTO v_older_avg
    FROM (
        SELECT grade FROM grades
        WHERE student_id = p_student_id
        ORDER BY grade_date ASC
        LIMIT 3
    ) older;
    
    -- Calculate improvement rate
    IF v_older_avg > 0 THEN
        SET v_improvement_rate = ((v_recent_avg - v_older_avg) / v_older_avg) * 100;
    ELSE
        SET v_improvement_rate = 0;
    END IF;
    
    -- PREDICTION ALGORITHM
    -- Base prediction on current performance
    SET v_predicted_gpa = v_current_gpa;
    SET v_potential_score = v_avg_marks;
    
    -- Factor 1: Attendance Impact (30% weight)
    IF v_avg_attendance >= 90 THEN
        SET v_predicted_gpa = v_predicted_gpa + 0.15;
        SET v_potential_score = v_potential_score + 5;
    ELSEIF v_avg_attendance >= 75 THEN
        SET v_predicted_gpa = v_predicted_gpa + 0.05;
        SET v_potential_score = v_potential_score + 2;
    ELSEIF v_avg_attendance >= 60 THEN
        SET v_predicted_gpa = v_predicted_gpa - 0.05;
        SET v_potential_score = v_potential_score - 3;
    ELSE
        SET v_predicted_gpa = v_predicted_gpa - 0.20;
        SET v_potential_score = v_potential_score - 8;
    END IF;
    
    -- Factor 2: Improvement Trend (40% weight)
    IF v_improvement_rate > 15 THEN
        SET v_predicted_gpa = v_predicted_gpa + 0.25;
        SET v_potential_score = v_potential_score + 8;
        SET v_performance_trend = 'Excellent Progress';
    ELSEIF v_improvement_rate > 5 THEN
        SET v_predicted_gpa = v_predicted_gpa + 0.15;
        SET v_potential_score = v_potential_score + 5;
        SET v_performance_trend = 'Good Improvement';
    ELSEIF v_improvement_rate > -5 THEN
        SET v_performance_trend = 'Stable Performance';
    ELSEIF v_improvement_rate > -15 THEN
        SET v_predicted_gpa = v_predicted_gpa - 0.15;
        SET v_potential_score = v_potential_score - 5;
        SET v_performance_trend = 'Declining Trend';
    ELSE
        SET v_predicted_gpa = v_predicted_gpa - 0.30;
        SET v_potential_score = v_potential_score - 10;
        SET v_performance_trend = 'Significant Decline';
    END IF;
    
    -- Factor 3: Current Performance Level (30% weight)
    IF v_current_gpa >= 3.7 THEN
        SET v_predicted_gpa = v_predicted_gpa + 0.10;
        SET v_potential_score = v_potential_score + 3;
    ELSEIF v_current_gpa < 2.0 THEN
        SET v_predicted_gpa = v_predicted_gpa - 0.10;
        SET v_potential_score = v_potential_score - 3;
    END IF;
    
    -- Cap predictions within valid ranges
    IF v_predicted_gpa > 4.00 THEN SET v_predicted_gpa = 4.00; END IF;
    IF v_predicted_gpa < 0.00 THEN SET v_predicted_gpa = 0.00; END IF;
    IF v_potential_score > 100 THEN SET v_potential_score = 100; END IF;
    IF v_potential_score < 0 THEN SET v_potential_score = 0; END IF;
    
    -- Determine predicted letter grade
    IF v_predicted_gpa >= 3.7 THEN
        SET v_predicted_grade = 'A';
    ELSEIF v_predicted_gpa >= 3.0 THEN
        SET v_predicted_grade = 'B';
    ELSEIF v_predicted_gpa >= 2.0 THEN
        SET v_predicted_grade = 'C';
    ELSEIF v_predicted_gpa >= 1.0 THEN
        SET v_predicted_grade = 'D';
    ELSE
        SET v_predicted_grade = 'F';
    END IF;
    
    -- Determine risk level
    IF v_predicted_gpa >= 3.5 AND v_avg_attendance >= 85 THEN
        SET v_risk_level = 'Low Risk';
    ELSEIF v_predicted_gpa >= 2.5 AND v_avg_attendance >= 70 THEN
        SET v_risk_level = 'Moderate Risk';
    ELSEIF v_predicted_gpa >= 1.5 OR v_avg_attendance >= 60 THEN
        SET v_risk_level = 'High Risk';
    ELSE
        SET v_risk_level = 'Critical Risk';
    END IF;
    
    -- Calculate confidence score
    SET v_confidence_score = 50;
    IF v_grade_count >= 5 THEN
        SET v_confidence_score = v_confidence_score + 20;
    END IF;
    IF v_avg_attendance > 0 THEN
        SET v_confidence_score = v_confidence_score + 15;
    END IF;
    IF ABS(v_improvement_rate) < 10 THEN
        SET v_confidence_score = v_confidence_score + 15;
    END IF;
    
    -- Generate recommendation
    SET v_recommendation = '';
    IF v_avg_attendance < 75 THEN
        SET v_recommendation = CONCAT(v_recommendation, 'Improve attendance to at least 75%. ');
    END IF;
    IF v_improvement_rate < -5 THEN
        SET v_recommendation = CONCAT(v_recommendation, 'Seek academic counseling to reverse declining trend. ');
    END IF;
    IF v_predicted_gpa < 2.0 THEN
        SET v_recommendation = CONCAT(v_recommendation, 'At risk of academic probation. Immediate intervention needed. ');
    ELSEIF v_predicted_gpa >= 3.7 THEN
        SET v_recommendation = CONCAT(v_recommendation, 'Excellent performance! Consider advanced courses or research opportunities. ');
    END IF;
    IF v_recommendation = '' THEN
        SET v_recommendation = 'Maintain current performance and consistency.';
    END IF;
    
    -- Insert or update prediction
    INSERT INTO predicted_grades (
        student_id, predicted_gpa, predicted_grade, potential_score,
        performance_trend, risk_level, confidence_score,
        avg_marks, avg_attendance, improvement_rate, recommendation
    ) VALUES (
        p_student_id, v_predicted_gpa, v_predicted_grade, v_potential_score,
        v_performance_trend, v_risk_level, v_confidence_score,
        COALESCE(v_avg_marks, 0), COALESCE(v_avg_attendance, 0), v_improvement_rate, v_recommendation
    )
    ON DUPLICATE KEY UPDATE
        predicted_gpa = v_predicted_gpa,
        predicted_grade = v_predicted_grade,
        potential_score = v_potential_score,
        performance_trend = v_performance_trend,
        risk_level = v_risk_level,
        confidence_score = v_confidence_score,
        avg_marks = COALESCE(v_avg_marks, 0),
        avg_attendance = COALESCE(v_avg_attendance, 0),
        improvement_rate = v_improvement_rate,
        recommendation = v_recommendation,
        last_updated = CURRENT_TIMESTAMP;
END$$

DELIMITER ;

-- =====================================================
-- STORED PROCEDURE: UPDATE ALL PREDICTIONS
-- =====================================================
DELIMITER $$

CREATE PROCEDURE update_all_predictions()
BEGIN
    DECLARE done INT DEFAULT FALSE;
    DECLARE v_student_id INT;
    
    DECLARE student_cursor CURSOR FOR 
        SELECT DISTINCT student_id FROM students;
    
    DECLARE CONTINUE HANDLER FOR NOT FOUND SET done = TRUE;
    
    OPEN student_cursor;
    
    student_loop: LOOP
        FETCH student_cursor INTO v_student_id;
        
        IF done THEN
            LEAVE student_loop;
        END IF;
        
        CALL calculate_grade_prediction(v_student_id);
    END LOOP;
    
    CLOSE student_cursor;
    
    SELECT 'All predictions updated successfully!' AS Result;
END$$

DELIMITER ;

-- =====================================================
-- TRIGGER: AUTO-UPDATE PREDICTIONS ON GRADE CHANGE
-- =====================================================
DELIMITER $$

CREATE TRIGGER auto_update_prediction_on_grade
AFTER INSERT ON grades
FOR EACH ROW
BEGIN
    CALL calculate_grade_prediction(NEW.student_id);
END$$

CREATE TRIGGER auto_update_prediction_on_grade_update
AFTER UPDATE ON grades
FOR EACH ROW
BEGIN
    CALL calculate_grade_prediction(NEW.student_id);
END$$

CREATE TRIGGER auto_update_prediction_on_attendance
AFTER UPDATE ON attendance
FOR EACH ROW
BEGIN
    CALL calculate_grade_prediction(NEW.student_id);
END$$

DELIMITER ;

-- =====================================================
-- INITIAL PREDICTION CALCULATION
-- =====================================================
CALL update_all_predictions();

-- =====================================================
-- VIEW: STUDENT PREDICTION SUMMARY
-- =====================================================
CREATE OR REPLACE VIEW student_prediction_summary AS
SELECT 
    s.student_id,
    CONCAT(s.first_name, ' ', s.last_name) AS student_name,
    s.email,
    d.department_name,
    s.gpa AS current_gpa,
    p.predicted_gpa,
    p.predicted_grade,
    p.potential_score,
    p.performance_trend,
    p.risk_level,
    p.confidence_score,
    p.avg_marks,
    p.avg_attendance,
    p.improvement_rate,
    p.recommendation,
    CASE 
        WHEN p.predicted_gpa > s.gpa THEN 'Improving'
        WHEN p.predicted_gpa < s.gpa THEN 'Declining'
        ELSE 'Stable'
    END AS trend_direction
FROM students s
LEFT JOIN predicted_grades p ON s.student_id = p.student_id
LEFT JOIN departments d ON s.department_id = d.department_id
ORDER BY p.risk_level DESC, p.predicted_gpa DESC;

-- =====================================================
-- DISPLAY RESULTS
-- =====================================================
SELECT 'Attendance & Prediction Schema Created!' as Status;
SELECT COUNT(*) as 'Total Predictions' FROM predicted_grades;
SELECT * FROM student_prediction_summary;

