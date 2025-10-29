const express = require('express');
const router = express.Router();
const db = require('../config/database');

// Get all enrollments
router.get('/', async (req, res) => {
  try {
    const [enrollments] = await db.query(`
      SELECT e.*, 
             CONCAT(s.first_name, ' ', s.last_name) as student_name,
             c.course_name, c.course_code
      FROM enrollments e
      JOIN students s ON e.student_id = s.student_id
      JOIN courses c ON e.course_id = c.course_id
      ORDER BY e.enrollment_date DESC
    `);
    res.json({ success: true, data: enrollments });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get enrollments by student ID
router.get('/student/:studentId', async (req, res) => {
  try {
    const [enrollments] = await db.query(`
      SELECT e.*, c.course_name, c.course_code, c.credits,
             CONCAT(f.first_name, ' ', f.last_name) as faculty_name
      FROM enrollments e
      JOIN courses c ON e.course_id = c.course_id
      LEFT JOIN faculty f ON c.faculty_id = f.faculty_id
      WHERE e.student_id = ?
      ORDER BY e.semester DESC
    `, [req.params.studentId]);
    
    res.json({ success: true, data: enrollments });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Create new enrollment
router.post('/', async (req, res) => {
  try {
    const { student_id, course_id, semester, enrollment_date } = req.body;
    
    // Check if enrollment already exists
    const [existing] = await db.query(`
      SELECT * FROM enrollments 
      WHERE student_id = ? AND course_id = ? AND semester = ?
    `, [student_id, course_id, semester]);
    
    if (existing.length > 0) {
      return res.status(400).json({ 
        success: false, 
        message: 'Student is already enrolled in this course for the semester' 
      });
    }
    
    const [result] = await db.query(`
      INSERT INTO enrollments (student_id, course_id, semester, enrollment_date)
      VALUES (?, ?, ?, ?)
    `, [student_id, course_id, semester, enrollment_date || new Date()]);
    
    res.status(201).json({ 
      success: true, 
      message: 'Enrollment created successfully',
      enrollment_id: result.insertId 
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Update enrollment
router.put('/:id', async (req, res) => {
  try {
    const { semester, status } = req.body;
    
    await db.query(`
      UPDATE enrollments 
      SET semester = ?, status = ?
      WHERE enrollment_id = ?
    `, [semester, status, req.params.id]);
    
    res.json({ success: true, message: 'Enrollment updated successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Delete enrollment
router.delete('/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM enrollments WHERE enrollment_id = ?', [req.params.id]);
    res.json({ success: true, message: 'Enrollment deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;


