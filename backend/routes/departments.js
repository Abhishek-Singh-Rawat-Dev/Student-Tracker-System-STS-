const express = require('express');
const router = express.Router();
const db = require('../config/database');

// Get all departments
router.get('/', async (req, res) => {
  try {
    const [departments] = await db.query(`
      SELECT d.*, 
             COUNT(DISTINCT s.student_id) as student_count,
             COUNT(DISTINCT c.course_id) as course_count
      FROM departments d
      LEFT JOIN students s ON d.department_id = s.department_id
      LEFT JOIN courses c ON d.department_id = c.department_id
      GROUP BY d.department_id
      ORDER BY d.department_name
    `);
    res.json({ success: true, data: departments });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get department by ID
router.get('/:id', async (req, res) => {
  try {
    const [department] = await db.query(`
      SELECT * FROM departments WHERE department_id = ?
    `, [req.params.id]);
    
    if (department.length === 0) {
      return res.status(404).json({ success: false, message: 'Department not found' });
    }
    
    res.json({ success: true, data: department[0] });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Create new department
router.post('/', async (req, res) => {
  try {
    const { department_name, department_code, description } = req.body;
    
    const [result] = await db.query(`
      INSERT INTO departments (department_name, department_code, description)
      VALUES (?, ?, ?)
    `, [department_name, department_code, description]);
    
    res.status(201).json({ 
      success: true, 
      message: 'Department created successfully',
      department_id: result.insertId 
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Update department
router.put('/:id', async (req, res) => {
  try {
    const { department_name, department_code, description } = req.body;
    
    await db.query(`
      UPDATE departments 
      SET department_name = ?, department_code = ?, description = ?
      WHERE department_id = ?
    `, [department_name, department_code, description, req.params.id]);
    
    res.json({ success: true, message: 'Department updated successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Delete department
router.delete('/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM departments WHERE department_id = ?', [req.params.id]);
    res.json({ success: true, message: 'Department deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;


