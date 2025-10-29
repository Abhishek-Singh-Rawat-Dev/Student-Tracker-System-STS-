const express = require('express');
const router = express.Router();
const db = require('../config/database');

// Get all predictions
router.get('/', async (req, res) => {
  try {
    const [predictions] = await db.query(`
      SELECT * FROM student_prediction_summary
      ORDER BY risk_level DESC, predicted_gpa DESC
    `);
    res.json({ success: true, data: predictions });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get prediction for specific student
router.get('/student/:studentId', async (req, res) => {
  try {
    const [prediction] = await db.query(`
      SELECT * FROM student_prediction_summary
      WHERE student_id = ?
    `, [req.params.studentId]);
    
    if (prediction.length === 0) {
      return res.status(404).json({ success: false, message: 'Prediction not found' });
    }
    
    res.json({ success: true, data: prediction[0] });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get risk analysis summary
router.get('/risk-analysis', async (req, res) => {
  try {
    const [analysis] = await db.query(`
      SELECT 
        risk_level,
        COUNT(*) as student_count,
        AVG(predicted_gpa) as avg_predicted_gpa,
        AVG(avg_attendance) as avg_attendance
      FROM predicted_grades
      GROUP BY risk_level
      ORDER BY FIELD(risk_level, 'Critical Risk', 'High Risk', 'Moderate Risk', 'Low Risk')
    `);
    res.json({ success: true, data: analysis });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Update prediction for a student (manually trigger)
router.post('/update/:studentId', async (req, res) => {
  try {
    await db.query('CALL calculate_grade_prediction(?)', [req.params.studentId]);
    res.json({ success: true, message: 'Prediction updated successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Update all predictions
router.post('/update-all', async (req, res) => {
  try {
    await db.query('CALL update_all_predictions()');
    res.json({ success: true, message: 'All predictions updated successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get performance trends
router.get('/trends/:studentId', async (req, res) => {
  try {
    const [history] = await db.query(`
      SELECT 
        semester,
        avg_grade,
        gpa,
        attendance_rate
      FROM performance_history
      WHERE student_id = ?
      ORDER BY recorded_at
    `, [req.params.studentId]);
    
    res.json({ success: true, data: history });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get students at risk
router.get('/at-risk', async (req, res) => {
  try {
    const [students] = await db.query(`
      SELECT * FROM student_prediction_summary
      WHERE risk_level IN ('High Risk', 'Critical Risk')
      ORDER BY risk_level DESC, predicted_gpa ASC
    `);
    res.json({ success: true, data: students });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get top performers (predicted)
router.get('/top-performers', async (req, res) => {
  try {
    const [students] = await db.query(`
      SELECT * FROM student_prediction_summary
      WHERE predicted_gpa >= 3.5
      ORDER BY predicted_gpa DESC, confidence_score DESC
      LIMIT 10
    `);
    res.json({ success: true, data: students });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;

