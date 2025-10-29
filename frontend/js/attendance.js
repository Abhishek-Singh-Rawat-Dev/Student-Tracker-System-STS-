// =====================================================
// Student Tracking System - Attendance Module
// =====================================================

async function loadAttendance() {
    try {
        const [attendanceResponse, summaryResponse] = await Promise.all([
            apiGet('/attendance'),
            apiGet('/attendance/summary')
        ]);
        
        APP_STATE.attendance = attendanceResponse.data || [];
        APP_STATE.attendanceSummary = summaryResponse.data || {};
        
        renderAttendanceSummary();
        renderAttendanceTable(APP_STATE.attendance);
    } catch (error) {
        showToast('Error loading attendance', 'error');
        console.error(error);
    }
}

function renderAttendanceSummary() {
    const container = document.getElementById('attendanceSummary');
    if (!container) return;
    
    const summary = APP_STATE.attendanceSummary;
    
    container.innerHTML = `
        <div class="stats-grid">
            <div class="stat-card">
                <div class="stat-icon blue">
                    <i class="fas fa-users"></i>
                </div>
                <div class="stat-details">
                    <h3>${summary.total_students || 0}</h3>
                    <p>Students Tracked</p>
                </div>
            </div>
            <div class="stat-card">
                <div class="stat-icon green">
                    <i class="fas fa-check-circle"></i>
                </div>
                <div class="stat-details">
                    <h3>${summary.avg_attendance != null ? parseFloat(summary.avg_attendance).toFixed(1) : '0'}%</h3>
                    <p>Average Attendance</p>
                </div>
            </div>
            <div class="stat-card">
                <div class="stat-icon orange">
                    <i class="fas fa-exclamation-circle"></i>
                </div>
                <div class="stat-details">
                    <h3>${summary.below_threshold || 0}</h3>
                    <p>Below 75% Threshold</p>
                </div>
            </div>
            <div class="stat-card">
                <div class="stat-icon purple">
                    <i class="fas fa-star"></i>
                </div>
                <div class="stat-details">
                    <h3>${summary.excellent_attendance || 0}</h3>
                    <p>Excellent (≥90%)</p>
                </div>
            </div>
        </div>
    `;
}

function renderAttendanceTable(attendance) {
    const tbody = document.getElementById('attendanceTableBody');
    if (!tbody) return;
    
    if (!attendance || attendance.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="text-center">No attendance records found</td></tr>';
        return;
    }
    
    tbody.innerHTML = attendance.map(att => `
        <tr>
            <td>${att.student_name}</td>
            <td>${att.course_code} - ${att.course_name}</td>
            <td>${att.semester}</td>
            <td>${att.attended_classes}</td>
            <td>${att.total_classes}</td>
            <td>
                <span class="badge ${getAttendanceBadge(att.attendance_percentage)}">
                    ${parseFloat(att.attendance_percentage).toFixed(1)}%
                </span>
            </td>
            <td>
                <button class="btn btn-sm btn-primary" onclick="editAttendance(${att.attendance_id})">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn btn-sm btn-danger" onclick="deleteAttendance(${att.attendance_id})">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        </tr>
    `).join('');
}

function getAttendanceBadge(percentage) {
    if (percentage >= 90) return 'badge-success';
    if (percentage >= 75) return 'badge-info';
    if (percentage >= 60) return 'badge-warning';
    return 'badge-danger';
}

async function showAddAttendanceModal() {
    const [studentsResponse, coursesResponse] = await Promise.all([
        apiGet('/students'),
        apiGet('/courses')
    ]);
    
    const students = studentsResponse.data || [];
    const courses = coursesResponse.data || [];
    
    const modalContent = `
        <form id="addAttendanceForm">
            <div class="form-group">
                <label>Student *</label>
                <select name="student_id" required>
                    <option value="">Select Student</option>
                    ${students.map(student => `
                        <option value="${student.student_id}">
                            ${student.first_name} ${student.last_name}
                        </option>
                    `).join('')}
                </select>
            </div>
            <div class="form-group">
                <label>Course *</label>
                <select name="course_id" required>
                    <option value="">Select Course</option>
                    ${courses.map(course => `
                        <option value="${course.course_id}">
                            ${course.course_code} - ${course.course_name}
                        </option>
                    `).join('')}
                </select>
            </div>
            <div class="form-group">
                <label>Semester *</label>
                <input type="text" name="semester" placeholder="e.g., Fall 2024" required>
            </div>
            <div class="form-group">
                <label>Total Classes *</label>
                <input type="number" name="total_classes" min="1" required>
            </div>
            <div class="form-group">
                <label>Attended Classes *</label>
                <input type="number" name="attended_classes" min="0" required>
            </div>
            <div class="flex gap-1">
                <button type="submit" class="btn btn-primary">
                    <i class="fas fa-save"></i> Save Attendance
                </button>
                <button type="button" class="btn btn-secondary" onclick="closeModal()">
                    Cancel
                </button>
            </div>
        </form>
    `;
    
    createModal('<i class="fas fa-calendar-check"></i> Add Attendance Record', modalContent);
    
    document.getElementById('addAttendanceForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const data = Object.fromEntries(formData.entries());
        
        try {
            await apiPost('/attendance', data);
            showToast('Attendance saved! Prediction updated automatically.', 'success');
            closeModal();
            await loadAttendance();
            await loadPredictions();
        } catch (error) {
            showToast('Error saving attendance: ' + error.message, 'error');
        }
    });
}

async function editAttendance(attendanceId) {
    try {
        const response = await apiGet('/attendance');
        const attendance = response.data.find(a => a.attendance_id === attendanceId);
        
        if (!attendance) {
            showToast('Attendance record not found', 'error');
            return;
        }
        
        const modalContent = `
            <form id="editAttendanceForm">
                <div class="form-group">
                    <label>Student</label>
                    <input type="text" value="${attendance.student_name}" disabled>
                </div>
                <div class="form-group">
                    <label>Course</label>
                    <input type="text" value="${attendance.course_code} - ${attendance.course_name}" disabled>
                </div>
                <div class="form-group">
                    <label>Semester</label>
                    <input type="text" value="${attendance.semester}" disabled>
                </div>
                <div class="form-group">
                    <label>Total Classes *</label>
                    <input type="number" name="total_classes" value="${attendance.total_classes}" min="1" required>
                </div>
                <div class="form-group">
                    <label>Attended Classes *</label>
                    <input type="number" name="attended_classes" value="${attendance.attended_classes}" min="0" required>
                </div>
                <div class="flex gap-1">
                    <button type="submit" class="btn btn-primary">
                        <i class="fas fa-save"></i> Update Attendance
                    </button>
                    <button type="button" class="btn btn-secondary" onclick="closeModal()">
                        Cancel
                    </button>
                </div>
            </form>
        `;
        
        createModal('<i class="fas fa-edit"></i> Edit Attendance', modalContent);
        
        document.getElementById('editAttendanceForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            const formData = new FormData(e.target);
            const data = Object.fromEntries(formData.entries());
            data.student_id = attendance.student_id;
            data.course_id = attendance.course_id;
            data.semester = attendance.semester;
            
            try {
                await apiPost('/attendance', data);
                showToast('Attendance updated! Prediction recalculated.', 'success');
                closeModal();
                await loadAttendance();
                await loadPredictions();
            } catch (error) {
                showToast('Error updating attendance: ' + error.message, 'error');
            }
        });
    } catch (error) {
        showToast('Error loading attendance details', 'error');
    }
}

async function deleteAttendance(attendanceId) {
    confirmAction('Are you sure you want to delete this attendance record?', async () => {
        try {
            await apiDelete(`/attendance/${attendanceId}`);
            showToast('Attendance deleted successfully!', 'success');
            await loadAttendance();
            await loadPredictions();
        } catch (error) {
            showToast('Error deleting attendance: ' + error.message, 'error');
        }
    });
}

// Export functions
window.loadAttendance = loadAttendance;
window.showAddAttendanceModal = showAddAttendanceModal;
window.editAttendance = editAttendance;
window.deleteAttendance = deleteAttendance;

