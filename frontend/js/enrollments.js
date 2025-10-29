// =====================================================
// Student Tracking System - Enrollments Module
// =====================================================

async function loadEnrollments() {
    try {
        const response = await apiGet('/enrollments');
        APP_STATE.enrollments = response.data || [];
        renderEnrollmentsTable(APP_STATE.enrollments);
    } catch (error) {
        showToast('Error loading enrollments', 'error');
        console.error(error);
    }
}

function renderEnrollmentsTable(enrollments) {
    const tbody = document.getElementById('enrollmentsTableBody');
    
    if (!enrollments || enrollments.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center">No enrollments found</td></tr>';
        return;
    }
    
    tbody.innerHTML = enrollments.map(enrollment => `
        <tr>
            <td>${enrollment.student_name}</td>
            <td>${enrollment.course_code} - ${enrollment.course_name}</td>
            <td>${enrollment.semester}</td>
            <td>${formatDate(enrollment.enrollment_date)}</td>
            <td>${getStatusBadge(enrollment.status)}</td>
            <td>
                <button class="btn btn-sm btn-danger" onclick="deleteEnrollment(${enrollment.enrollment_id})">
                    <i class="fas fa-trash"></i> Drop
                </button>
            </td>
        </tr>
    `).join('');
}

async function showEnrollModal() {
    const [studentsResponse, coursesResponse] = await Promise.all([
        apiGet('/students'),
        apiGet('/courses')
    ]);
    
    const students = studentsResponse.data || [];
    const courses = coursesResponse.data || [];
    
    const modalContent = `
        <form id="enrollStudentForm">
            <div class="form-group">
                <label>Student *</label>
                <select name="student_id" required>
                    <option value="">Select Student</option>
                    ${students.map(student => `
                        <option value="${student.student_id}">
                            ${student.first_name} ${student.last_name} (${student.email})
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
                <label>Enrollment Date *</label>
                <input type="date" name="enrollment_date" value="${new Date().toISOString().split('T')[0]}" required>
            </div>
            <div class="flex gap-1">
                <button type="submit" class="btn btn-primary">
                    <i class="fas fa-save"></i> Enroll Student
                </button>
                <button type="button" class="btn btn-secondary" onclick="closeModal()">
                    Cancel
                </button>
            </div>
        </form>
    `;
    
    createModal('<i class="fas fa-clipboard-list"></i> Enroll Student in Course', modalContent);
    
    document.getElementById('enrollStudentForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const data = Object.fromEntries(formData.entries());
        
        try {
            await apiPost('/enrollments', data);
            showToast('Student enrolled successfully!', 'success');
            closeModal();
            await loadEnrollments();
            await loadDashboardData();
        } catch (error) {
            showToast('Error enrolling student: ' + error.message, 'error');
        }
    });
}

async function deleteEnrollment(enrollmentId) {
    confirmAction('Are you sure you want to drop this enrollment?', async () => {
        try {
            await apiDelete(`/enrollments/${enrollmentId}`);
            showToast('Enrollment dropped successfully!', 'success');
            await loadEnrollments();
            await loadDashboardData();
        } catch (error) {
            showToast('Error dropping enrollment: ' + error.message, 'error');
        }
    });
}

window.loadEnrollments = loadEnrollments;
window.showEnrollModal = showEnrollModal;
window.deleteEnrollment = deleteEnrollment;


