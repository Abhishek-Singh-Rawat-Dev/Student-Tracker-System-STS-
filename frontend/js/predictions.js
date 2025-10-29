// =====================================================
// Student Tracking System - AI Predictions Module
// Grade Prediction & Performance Analysis
// =====================================================

async function loadPredictions() {
    try {
        const [predictionsResponse, riskAnalysisResponse] = await Promise.all([
            apiGet('/predictions'),
            apiGet('/predictions/risk-analysis')
        ]);
        
        APP_STATE.predictions = predictionsResponse.data || [];
        APP_STATE.riskAnalysis = riskAnalysisResponse.data || [];
        
        renderPredictionsDashboard();
        renderRiskAnalysis();
        renderPredictionsTable(APP_STATE.predictions);
    } catch (error) {
        showToast('Error loading predictions', 'error');
        console.error(error);
    }
}

function renderPredictionsDashboard() {
    const container = document.getElementById('predictionDashboard');
    if (!container) return;
    
    const predictions = APP_STATE.predictions;
    
    // Calculate statistics
    const totalStudents = predictions.length;
    const atRisk = predictions.filter(p => p.risk_level === 'High Risk' || p.risk_level === 'Critical Risk').length;
    const avgPredictedGPA = predictions.reduce((sum, p) => sum + (parseFloat(p.predicted_gpa) || 0), 0) / totalStudents || 0;
    const improving = predictions.filter(p => p.trend_direction === 'Improving').length;
    
    container.innerHTML = `
        <div class="stats-grid">
            <div class="stat-card">
                <div class="stat-icon purple">
                    <i class="fas fa-brain"></i>
                </div>
                <div class="stat-details">
                    <h3>${totalStudents}</h3>
                    <p>Students Analyzed</p>
                </div>
            </div>
            <div class="stat-card">
                <div class="stat-icon orange">
                    <i class="fas fa-exclamation-triangle"></i>
                </div>
                <div class="stat-details">
                    <h3>${atRisk}</h3>
                    <p>Students At Risk</p>
                </div>
            </div>
            <div class="stat-card">
                <div class="stat-icon green">
                    <i class="fas fa-chart-line"></i>
                </div>
                <div class="stat-details">
                    <h3>${avgPredictedGPA.toFixed(2)}</h3>
                    <p>Avg Predicted GPA</p>
                </div>
            </div>
            <div class="stat-card">
                <div class="stat-icon blue">
                    <i class="fas fa-arrow-up"></i>
                </div>
                <div class="stat-details">
                    <h3>${improving}</h3>
                    <p>Improving Students</p>
                </div>
            </div>
        </div>
    `;
}

function renderRiskAnalysis() {
    const container = document.getElementById('riskAnalysisChart');
    if (!container) return;
    
    const riskData = APP_STATE.riskAnalysis || [];
    
    container.innerHTML = `
        <h3><i class="fas fa-chart-bar"></i> Risk Distribution</h3>
        <div class="risk-chart">
            ${riskData.map(risk => `
                <div class="risk-item">
                    <div class="risk-label">
                        <span class="risk-badge ${getRiskClass(risk.risk_level)}">${risk.risk_level}</span>
                        <span>${risk.student_count} students</span>
                    </div>
                    <div class="risk-bar-container">
                        <div class="risk-bar ${getRiskClass(risk.risk_level)}" 
                             style="width: ${(risk.student_count / riskData.reduce((sum, r) => sum + r.student_count, 0)) * 100}%">
                        </div>
                    </div>
                    <div class="risk-stats">
                        <small>Avg GPA: ${parseFloat(risk.avg_predicted_gpa || 0).toFixed(2)}</small>
                        <small>Avg Attendance: ${parseFloat(risk.avg_attendance || 0).toFixed(1)}%</small>
                    </div>
                </div>
            `).join('')}
        </div>
    `;
}

function renderPredictionsTable(predictions) {
    const tbody = document.getElementById('predictionsTableBody');
    if (!tbody) return;
    
    if (!predictions || predictions.length === 0) {
        tbody.innerHTML = '<tr><td colspan="9" class="text-center">No predictions available</td></tr>';
        return;
    }
    
    tbody.innerHTML = predictions.map(pred => `
        <tr class="${pred.risk_level === 'Critical Risk' ? 'critical-row' : ''}">
            <td>
                <strong>${pred.student_name}</strong>
                <br><small>${pred.email}</small>
            </td>
            <td>
                <div class="gpa-comparison">
                    <div>Current: <strong>${formatGPA(pred.current_gpa || 0)}</strong></div>
                    <div>Predicted: <strong style="color: ${getGPAColor(pred.predicted_gpa, pred.current_gpa)}">${formatGPA(pred.predicted_gpa || 0)}</strong></div>
                </div>
            </td>
            <td><span class="badge badge-info" style="font-size: 1.1em;">${pred.predicted_grade || 'N/A'}</span></td>
            <td><strong>${pred.potential_score != null ? parseFloat(pred.potential_score).toFixed(1) : 'N/A'}</strong>/100</td>
            <td><span class="performance-badge ${getTrendClass(pred.performance_trend)}">${pred.performance_trend || 'N/A'}</span></td>
            <td><span class="risk-badge ${getRiskClass(pred.risk_level)}">${pred.risk_level || 'N/A'}</span></td>
            <td>
                <div class="trend-indicator">
                    <i class="fas fa-arrow-${getTrendIcon(pred.trend_direction)}"></i>
                    ${pred.trend_direction}
                </div>
            </td>
            <td>${pred.confidence_score != null ? parseFloat(pred.confidence_score).toFixed(0) : 'N/A'}%</td>
            <td>
                <button class="btn btn-sm btn-primary" onclick="viewPredictionDetails(${pred.student_id})">
                    <i class="fas fa-eye"></i> Details
                </button>
            </td>
        </tr>
    `).join('');
}

function getRiskClass(riskLevel) {
    const classes = {
        'Low Risk': 'risk-low',
        'Moderate Risk': 'risk-moderate',
        'High Risk': 'risk-high',
        'Critical Risk': 'risk-critical'
    };
    return classes[riskLevel] || 'risk-moderate';
}

function getTrendClass(trend) {
    const classes = {
        'Excellent Progress': 'trend-excellent',
        'Good Improvement': 'trend-good',
        'Stable Performance': 'trend-stable',
        'Declining Trend': 'trend-declining',
        'Significant Decline': 'trend-critical'
    };
    return classes[trend] || 'trend-stable';
}

function getTrendIcon(direction) {
    return direction === 'Improving' ? 'up' : direction === 'Declining' ? 'down' : 'right';
}

function getGPAColor(predicted, current) {
    if (predicted > current) return '#27ae60';
    if (predicted < current) return '#e74c3c';
    return '#95a5a6';
}

async function viewPredictionDetails(studentId) {
    try {
        const [predResponse, attendanceResponse] = await Promise.all([
            apiGet(`/predictions/student/${studentId}`),
            apiGet(`/attendance/student/${studentId}`)
        ]);
        
        const prediction = predResponse.data;
        const attendance = attendanceResponse.data || [];
        
        const modalContent = `
            <div class="prediction-details">
                <div class="prediction-header" style="background: linear-gradient(135deg, ${getPredictionColor(prediction.risk_level)}); color: white; padding: 2rem; border-radius: 10px; margin-bottom: 2rem;">
                    <h2 style="margin: 0; color: white;">${prediction.student_name}</h2>
                    <p style="margin: 0.5rem 0 0 0; opacity: 0.9;">${prediction.email}</p>
                    <div style="display: flex; gap: 2rem; margin-top: 1rem;">
                        <div>
                            <p style="margin: 0; opacity: 0.8; font-size: 0.9rem;">Current GPA</p>
                            <p style="margin: 0; font-size: 1.5rem; font-weight: bold;">${formatGPA(prediction.current_gpa)}</p>
                        </div>
                        <div>
                            <p style="margin: 0; opacity: 0.8; font-size: 0.9rem;">Predicted GPA</p>
                            <p style="margin: 0; font-size: 1.5rem; font-weight: bold;">${formatGPA(prediction.predicted_gpa)}</p>
                        </div>
                        <div>
                            <p style="margin: 0; opacity: 0.8; font-size: 0.9rem;">Predicted Grade</p>
                            <p style="margin: 0; font-size: 1.5rem; font-weight: bold;">${prediction.predicted_grade}</p>
                        </div>
                    </div>
                </div>
                
                <h3><i class="fas fa-chart-line"></i> Performance Analysis</h3>
                <div class="analysis-grid">
                        <div class="analysis-card">
                        <h4>Potential Score</h4>
                        <div class="score-circle">
                            <div class="score-value">${prediction.potential_score != null ? parseFloat(prediction.potential_score).toFixed(0) : 'N/A'}</div>
                            <div class="score-label">out of 100</div>
                        </div>
                    </div>
                    <div class="analysis-card">
                        <h4>Performance Trend</h4>
                        <span class="performance-badge ${getTrendClass(prediction.performance_trend)}">${prediction.performance_trend}</span>
                        <p style="margin-top: 0.5rem;"><small>Improvement Rate: ${prediction.improvement_rate != null ? parseFloat(prediction.improvement_rate).toFixed(1) : '0'}%</small></p>
                    </div>
                    <div class="analysis-card">
                        <h4>Risk Level</h4>
                        <span class="risk-badge ${getRiskClass(prediction.risk_level)}">${prediction.risk_level}</span>
                        <p style="margin-top: 0.5rem;"><small>Confidence: ${prediction.confidence_score != null ? parseFloat(prediction.confidence_score).toFixed(0) : 'N/A'}%</small></p>
                    </div>
                </div>
                
                <h3 class="mt-2"><i class="fas fa-graduation-cap"></i> Key Metrics</h3>
                <table class="data-table">
                    <tr>
                        <td><strong>Average Marks</strong></td>
                        <td>${prediction.avg_marks != null ? parseFloat(prediction.avg_marks).toFixed(2) : 'N/A'}%</td>
                    </tr>
                    <tr>
                        <td><strong>Average Attendance</strong></td>
                        <td>${prediction.avg_attendance != null ? parseFloat(prediction.avg_attendance).toFixed(2) : '0'}%</td>
                    </tr>
                    <tr>
                        <td><strong>Improvement Rate</strong></td>
                        <td>${prediction.improvement_rate != null ? parseFloat(prediction.improvement_rate).toFixed(2) : '0'}%</td>
                    </tr>
                    <tr>
                        <td><strong>Trend Direction</strong></td>
                        <td>
                            <i class="fas fa-arrow-${getTrendIcon(prediction.trend_direction)}"></i>
                            ${prediction.trend_direction}
                        </td>
                    </tr>
                </table>
                
                ${attendance.length > 0 ? `
                    <h3 class="mt-2"><i class="fas fa-calendar-check"></i> Attendance Records</h3>
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Course</th>
                                <th>Semester</th>
                                <th>Attended</th>
                                <th>Total</th>
                                <th>Percentage</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${attendance.map(att => `
                                <tr>
                                    <td>${att.course_code} - ${att.course_name}</td>
                                    <td>${att.semester}</td>
                                    <td>${att.attended_classes}</td>
                                    <td>${att.total_classes}</td>
                                    <td>
                                        <span class="badge ${att.attendance_percentage >= 75 ? 'badge-success' : 'badge-danger'}">
                                            ${parseFloat(att.attendance_percentage).toFixed(1)}%
                                        </span>
                                    </td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                ` : '<p>No attendance records available.</p>'}
                
                <div class="recommendation-box">
                    <h3><i class="fas fa-lightbulb"></i> AI Recommendations</h3>
                    <p>${prediction.recommendation || 'No specific recommendations at this time.'}</p>
                </div>
            </div>
        `;
        
        createModal(`<i class="fas fa-brain"></i> AI Prediction Analysis`, modalContent);
    } catch (error) {
        showToast('Error loading prediction details', 'error');
        console.error(error);
    }
}

function getPredictionColor(riskLevel) {
    const colors = {
        'Low Risk': '#27ae60, #2ecc71',
        'Moderate Risk': '#f39c12, #f1c40f',
        'High Risk': '#e67e22, #d35400',
        'Critical Risk': '#e74c3c, #c0392b'
    };
    return colors[riskLevel] || '#3498db, #2980b9';
}

async function updateAllPredictions() {
    try {
        await apiPost('/predictions/update-all');
        showToast('All predictions updated successfully!', 'success');
        await loadPredictions();
    } catch (error) {
        showToast('Error updating predictions', 'error');
    }
}

// Export functions
window.loadPredictions = loadPredictions;
window.viewPredictionDetails = viewPredictionDetails;
window.updateAllPredictions = updateAllPredictions;

