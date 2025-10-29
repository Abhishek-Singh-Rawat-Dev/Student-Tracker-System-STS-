const express = require('express');
const router = express.Router();
const db = require('../config/database');

// Get all faculty
router.get('/', async (req, res) => {
  try {
    const [faculty] = await db.query(`
      SELECT f.*, d.department_name,
             COUNT(c.course_id) as courses_taught
      FROM faculty f
      LEFT JOIN departments d ON f.department_id = d.department_id
      LEFT JOIN courses c ON f.faculty_id = c.faculty_id
      GROUP BY f.faculty_id
      ORDER BY f.last_name, f.first_name
    `);
    res.json({ success: true, data: faculty });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get faculty by ID
router.get('/:id', async (req, res) => {
  try {
    const [faculty] = await db.query(`
      SELECT f.*, d.department_name
      FROM faculty f
      LEFT JOIN departments d ON f.department_id = d.department_id
      WHERE f.faculty_id = ?
    `, [req.params.id]);
    
    if (faculty.length === 0) {
      return res.status(404).json({ success: false, message: 'Faculty not found' });
    }
    
    res.json({ success: true, data: faculty[0] });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get courses taught by faculty
router.get('/:id/courses', async (req, res) => {
  try {
    const [courses] = await db.query(`
      SELECT c.*, COUNT(e.enrollment_id) as enrolled_students
      FROM courses c
      LEFT JOIN enrollments e ON c.course_id = e.course_id
      WHERE c.faculty_id = ?
      GROUP BY c.course_id
      ORDER BY c.course_name
    `, [req.params.id]);
    
    res.json({ success: true, data: courses });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Create new faculty
router.post('/', async (req, res) => {
  try {
    const { first_name, last_name, email, phone, department_id, designation, hire_date } = req.body;
    
    const [result] = await db.query(`
      INSERT INTO faculty (first_name, last_name, email, phone, department_id, designation, hire_date)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `, [first_name, last_name, email, phone, department_id, designation, hire_date]);
    
    res.status(201).json({ 
      success: true, 
      message: 'Faculty created successfully',
      faculty_id: result.insertId 
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Update faculty
router.put('/:id', async (req, res) => {
  try {
    const { first_name, last_name, email, phone, department_id, designation } = req.body;
    
    await db.query(`
      UPDATE faculty 
      SET first_name = ?, last_name = ?, email = ?, phone = ?, 
          department_id = ?, designation = ?
      WHERE faculty_id = ?
    `, [first_name, last_name, email, phone, department_id, designation, req.params.id]);
    
    res.json({ success: true, message: 'Faculty updated successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Delete faculty
router.delete('/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM faculty WHERE faculty_id = ?', [req.params.id]);
    res.json({ success: true, message: 'Faculty deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;


