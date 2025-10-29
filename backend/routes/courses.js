const express = require('express');
const router = express.Router();
const db = require('../config/database');

// Get all courses
router.get('/', async (req, res) => {
  try {
    const [courses] = await db.query(`
      SELECT c.*, d.department_name, f.first_name as faculty_first_name, 
             f.last_name as faculty_last_name
      FROM courses c
      LEFT JOIN departments d ON c.department_id = d.department_id
      LEFT JOIN faculty f ON c.faculty_id = f.faculty_id
      ORDER BY c.course_code
    `);
    res.json({ success: true, data: courses });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get course by ID
router.get('/:id', async (req, res) => {
  try {
    const [course] = await db.query(`
      SELECT c.*, d.department_name, f.first_name as faculty_first_name, 
             f.last_name as faculty_last_name
      FROM courses c
      LEFT JOIN departments d ON c.department_id = d.department_id
      LEFT JOIN faculty f ON c.faculty_id = f.faculty_id
      WHERE c.course_id = ?
    `, [req.params.id]);
    
    if (course.length === 0) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }
    
    res.json({ success: true, data: course[0] });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get enrolled students for a course
router.get('/:id/students', async (req, res) => {
  try {
    const [students] = await db.query(`
      SELECT s.student_id, s.first_name, s.last_name, s.email, 
             e.enrollment_date, e.semester
      FROM enrollments e
      JOIN students s ON e.student_id = s.student_id
      WHERE e.course_id = ?
      ORDER BY s.last_name, s.first_name
    `, [req.params.id]);
    
    res.json({ success: true, data: students });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Create new course
router.post('/', async (req, res) => {
  try {
    const { course_code, course_name, credits, department_id, faculty_id, description } = req.body;
    
    const [result] = await db.query(`
      INSERT INTO courses (course_code, course_name, credits, department_id, faculty_id, description)
      VALUES (?, ?, ?, ?, ?, ?)
    `, [course_code, course_name, credits, department_id, faculty_id, description]);
    
    res.status(201).json({ 
      success: true, 
      message: 'Course created successfully',
      course_id: result.insertId 
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Update course
router.put('/:id', async (req, res) => {
  try {
    const { course_code, course_name, credits, department_id, faculty_id, description } = req.body;
    
    await db.query(`
      UPDATE courses 
      SET course_code = ?, course_name = ?, credits = ?, 
          department_id = ?, faculty_id = ?, description = ?
      WHERE course_id = ?
    `, [course_code, course_name, credits, department_id, faculty_id, description, req.params.id]);
    
    res.json({ success: true, message: 'Course updated successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Delete course
router.delete('/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM courses WHERE course_id = ?', [req.params.id]);
    res.json({ success: true, message: 'Course deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;


