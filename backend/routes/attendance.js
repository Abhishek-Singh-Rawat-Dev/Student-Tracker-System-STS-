const express = require('express');
const router = express.Router();
const db = require('../config/database');

// Get all attendance records
router.get('/', async (req, res) => {
  try {
    const [attendance] = await db.query(`
      SELECT a.*, 
             CONCAT(s.first_name, ' ', s.last_name) as student_name,
             c.course_code, c.course_name
      FROM attendance a
      JOIN students s ON a.student_id = s.student_id
      JOIN courses c ON a.course_id = c.course_id
      ORDER BY a.last_updated DESC
    `);
    res.json({ success: true, data: attendance });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get attendance by student
router.get('/student/:studentId', async (req, res) => {
  try {
    const [attendance] = await db.query(`
      SELECT a.*, c.course_code, c.course_name
      FROM attendance a
      JOIN courses c ON a.course_id = c.course_id
      WHERE a.student_id = ?
      ORDER BY a.semester DESC
    `, [req.params.studentId]);
    
    res.json({ success: true, data: attendance });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get attendance by course
router.get('/course/:courseId', async (req, res) => {
  try {
    const [attendance] = await db.query(`
      SELECT a.*, 
             CONCAT(s.first_name, ' ', s.last_name) as student_name,
             s.email
      FROM attendance a
      JOIN students s ON a.student_id = s.student_id
      WHERE a.course_id = ?
      ORDER BY a.attendance_percentage DESC
    `, [req.params.courseId]);
    
    res.json({ success: true, data: attendance });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Add or update attendance
router.post('/', async (req, res) => {
  try {
    const { student_id, course_id, semester, total_classes, attended_classes } = req.body;
    
    const [result] = await db.query(`
      INSERT INTO attendance (student_id, course_id, semester, total_classes, attended_classes)
      VALUES (?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        total_classes = ?,
        attended_classes = ?
    `, [student_id, course_id, semester, total_classes, attended_classes, total_classes, attended_classes]);
    
    res.status(201).json({ 
      success: true, 
      message: 'Attendance updated successfully (Prediction auto-updated)'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Update attendance (mark present)
router.post('/mark-present', async (req, res) => {
  try {
    const { student_id, course_id, semester } = req.body;
    
    await db.query(`
      INSERT INTO attendance (student_id, course_id, semester, total_classes, attended_classes)
      VALUES (?, ?, ?, 1, 1)
      ON DUPLICATE KEY UPDATE
        total_classes = total_classes + 1,
        attended_classes = attended_classes + 1
    `, [student_id, course_id, semester]);
    
    res.json({ success: true, message: 'Marked as present' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Update attendance (mark absent)
router.post('/mark-absent', async (req, res) => {
  try {
    const { student_id, course_id, semester } = req.body;
    
    await db.query(`
      INSERT INTO attendance (student_id, course_id, semester, total_classes, attended_classes)
      VALUES (?, ?, ?, 1, 0)
      ON DUPLICATE KEY UPDATE
        total_classes = total_classes + 1
    `, [student_id, course_id, semester]);
    
    res.json({ success: true, message: 'Marked as absent' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get attendance summary
router.get('/summary', async (req, res) => {
  try {
    const [summary] = await db.query(`
      SELECT 
        COUNT(DISTINCT student_id) as total_students,
        AVG(attendance_percentage) as avg_attendance,
        COUNT(CASE WHEN attendance_percentage < 75 THEN 1 END) as below_threshold,
        COUNT(CASE WHEN attendance_percentage >= 90 THEN 1 END) as excellent_attendance
      FROM attendance
    `);
    res.json({ success: true, data: summary[0] });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get students with low attendance
router.get('/low-attendance', async (req, res) => {
  try {
    const threshold = req.query.threshold || 75;
    const [students] = await db.query(`
      SELECT 
        s.student_id,
        CONCAT(s.first_name, ' ', s.last_name) as student_name,
        s.email,
        AVG(a.attendance_percentage) as avg_attendance,
        COUNT(a.attendance_id) as courses_tracked
      FROM students s
      JOIN attendance a ON s.student_id = a.student_id
      GROUP BY s.student_id
      HAVING avg_attendance < ?
      ORDER BY avg_attendance ASC
    `, [threshold]);
    
    res.json({ success: true, data: students });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Delete attendance record
router.delete('/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM attendance WHERE attendance_id = ?', [req.params.id]);
    res.json({ success: true, message: 'Attendance record deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;

