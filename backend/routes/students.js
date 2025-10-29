const express = require('express');
const router = express.Router();
const db = require('../config/database');

// Get all students
router.get('/', async (req, res) => {
  try {
    const [students] = await db.query(`
      SELECT s.*, d.department_name 
      FROM students s
      LEFT JOIN departments d ON s.department_id = d.department_id
      ORDER BY s.student_id DESC
    `);
    res.json({ success: true, data: students });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get student by ID with details
router.get('/:id', async (req, res) => {
  try {
    const [student] = await db.query(`
      SELECT s.*, d.department_name 
      FROM students s
      LEFT JOIN departments d ON s.department_id = d.department_id
      WHERE s.student_id = ?
    `, [req.params.id]);
    
    if (student.length === 0) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }
    
    res.json({ success: true, data: student[0] });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get student report card (using view)
router.get('/:id/reportcard', async (req, res) => {
  try {
    const [reportCard] = await db.query(`
      SELECT * FROM student_report_cards
      WHERE student_id = ?
      ORDER BY course_name
    `, [req.params.id]);
    
    res.json({ success: true, data: reportCard });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Create new student
router.post('/', async (req, res) => {
  try {
    const { first_name, last_name, email, phone, date_of_birth, department_id, enrollment_year } = req.body;
    
    const [result] = await db.query(`
      INSERT INTO students (first_name, last_name, email, phone, date_of_birth, department_id, enrollment_year)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `, [first_name, last_name, email, phone, date_of_birth, department_id, enrollment_year]);
    
    res.status(201).json({ 
      success: true, 
      message: 'Student created successfully',
      student_id: result.insertId 
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Update student
router.put('/:id', async (req, res) => {
  try {
    const { first_name, last_name, email, phone, date_of_birth, department_id } = req.body;
    
    await db.query(`
      UPDATE students 
      SET first_name = ?, last_name = ?, email = ?, phone = ?, 
          date_of_birth = ?, department_id = ?
      WHERE student_id = ?
    `, [first_name, last_name, email, phone, date_of_birth, department_id, req.params.id]);
    
    res.json({ success: true, message: 'Student updated successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Delete student
router.delete('/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM students WHERE student_id = ?', [req.params.id]);
    res.json({ success: true, message: 'Student deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;


