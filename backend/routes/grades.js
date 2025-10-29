const express = require('express');
const router = express.Router();
const db = require('../config/database');

// Get all grades
router.get('/', async (req, res) => {
  try {
    const [grades] = await db.query(`
      SELECT g.*, 
             CONCAT(s.first_name, ' ', s.last_name) as student_name,
             c.course_name, c.course_code, c.credits
      FROM grades g
      JOIN students s ON g.student_id = s.student_id
      JOIN courses c ON g.course_id = c.course_id
      ORDER BY g.grade_date DESC
    `);
    res.json({ success: true, data: grades });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get grades by student ID
router.get('/student/:studentId', async (req, res) => {
  try {
    const [grades] = await db.query(`
      SELECT g.*, c.course_name, c.course_code, c.credits
      FROM grades g
      JOIN courses c ON g.course_id = c.course_id
      WHERE g.student_id = ?
      ORDER BY g.semester DESC
    `, [req.params.studentId]);
    
    res.json({ success: true, data: grades });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get student GPA
router.get('/student/:studentId/gpa', async (req, res) => {
  try {
    const [result] = await db.query(`
      SELECT gpa FROM students WHERE student_id = ?
    `, [req.params.studentId]);
    
    if (result.length === 0) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }
    
    res.json({ success: true, gpa: result[0].gpa || 0 });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Create new grade (trigger will auto-calculate GPA)
router.post('/', async (req, res) => {
  try {
    const { student_id, course_id, grade, semester, grade_date } = req.body;
    
    // Validate grade range
    if (grade < 0 || grade > 100) {
      return res.status(400).json({ 
        success: false, 
        message: 'Grade must be between 0 and 100' 
      });
    }
    
    const [result] = await db.query(`
      INSERT INTO grades (student_id, course_id, grade, semester, grade_date)
      VALUES (?, ?, ?, ?, ?)
    `, [student_id, course_id, grade, semester, grade_date || new Date()]);
    
    res.status(201).json({ 
      success: true, 
      message: 'Grade added successfully (GPA auto-calculated)',
      grade_id: result.insertId 
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Update grade (trigger will recalculate GPA)
router.put('/:id', async (req, res) => {
  try {
    const { grade, semester } = req.body;
    
    // Validate grade range
    if (grade < 0 || grade > 100) {
      return res.status(400).json({ 
        success: false, 
        message: 'Grade must be between 0 and 100' 
      });
    }
    
    await db.query(`
      UPDATE grades 
      SET grade = ?, semester = ?
      WHERE grade_id = ?
    `, [grade, semester, req.params.id]);
    
    res.json({ success: true, message: 'Grade updated successfully (GPA recalculated)' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Delete grade
router.delete('/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM grades WHERE grade_id = ?', [req.params.id]);
    res.json({ success: true, message: 'Grade deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;


