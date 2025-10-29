// =====================================================
// Student Tracking System - Grades Module
// =====================================================

async function loadGrades() {
    try {
        const response = await apiGet('/grades');
        APP_STATE.grades = response.data || [];
        renderGradesTable(APP_STATE.grades);
    } catch (error) {
        showToast('Error loading grades', 'error');
        console.error(error);
    }
}

function renderGradesTable(grades) {
    const tbody = document.getElementById('gradesTableBody');
    
    if (!grades || grades.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" class="text-center">No grades found</td></tr>';
        return;
    }
    
    tbody.innerHTML = grades.map(grade => `
        <tr>
            <td>${grade.student_name}</td>
            <td>${grade.course_code} - ${grade.course_name}</td>
            <td><strong>${grade.grade}</strong></td>
            <td><span class="badge badge-info">${grade.letter_grade}</span></td>
            <td><strong>${formatGPA(grade.grade_point)}</strong></td>
            <td>${grade.semester}</td>
            <td>${formatDate(grade.grade_date)}</td>
            <td>
                <button class="btn btn-sm btn-warning" onclick="editGrade(${grade.grade_id})">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn btn-sm btn-danger" onclick="deleteGrade(${grade.grade_id})">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        </tr>
    `).join('');
}

async function showAddGradeModal() {
    const [studentsResponse, coursesResponse] = await Promise.all([
        apiGet('/students'),
        apiGet('/courses')
    ]);
    
    const students = studentsResponse.data || [];
    const courses = coursesResponse.data || [];
    
    const modalContent = `
        <form id="addGradeForm">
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
                <label>Grade (0-100) *</label>
                <input type="number" name="grade" min="0" max="100" step="0.01" required>
                <small style="color: var(--text-muted);">Letter grade and GPA will be auto-calculated by triggers</small>
            </div>
            <div class="form-group">
                <label>Semester *</label>
                <input type="text" name="semester" placeholder="e.g., Fall 2024" required>
            </div>
            <div class="form-group">
                <label>Grade Date *</label>
                <input type="date" name="grade_date" value="${new Date().toISOString().split('T')[0]}" required>
            </div>
            <div class="flex gap-1">
                <button type="submit" class="btn btn-primary">
                    <i class="fas fa-save"></i> Add Grade
                </button>
                <button type="button" class="btn btn-secondary" onclick="closeModal()">
                    Cancel
                </button>
            </div>
        </form>
    `;
    
    createModal('<i class="fas fa-chart-line"></i> Add Grade', modalContent);
    
    document.getElementById('addGradeForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const data = Object.fromEntries(formData.entries());
        
        try {
            await apiPost('/grades', data);
            showToast('Grade added successfully! GPA auto-calculated.', 'success');
            closeModal();
            await loadGrades();
            await loadStudents(); // Refresh to show updated GPA
        } catch (error) {
            showToast('Error adding grade: ' + error.message, 'error');
        }
    });
}

async function editGrade(gradeId) {
    try {
        const response = await apiGet('/grades');
        const grade = response.data.find(g => g.grade_id === gradeId);
        
        if (!grade) {
            showToast('Grade not found', 'error');
            return;
        }
        
        const modalContent = `
            <form id="editGradeForm">
                <div class="form-group">
                    <label>Student</label>
                    <input type="text" value="${grade.student_name}" disabled>
                </div>
                <div class="form-group">
                    <label>Course</label>
                    <input type="text" value="${grade.course_code} - ${grade.course_name}" disabled>
                </div>
                <div class="form-group">
                    <label>Grade (0-100) *</label>
                    <input type="number" name="grade" min="0" max="100" step="0.01" value="${grade.grade}" required>
                    <small style="color: var(--text-muted);">Letter grade and GPA will be auto-updated by triggers</small>
                </div>
                <div class="form-group">
                    <label>Semester *</label>
                    <input type="text" name="semester" value="${grade.semester}" required>
                </div>
                <div class="flex gap-1">
                    <button type="submit" class="btn btn-primary">
                        <i class="fas fa-save"></i> Update Grade
                    </button>
                    <button type="button" class="btn btn-secondary" onclick="closeModal()">
                        Cancel
                    </button>
                </div>
            </form>
        `;
        
        createModal('<i class="fas fa-edit"></i> Edit Grade', modalContent);
        
        document.getElementById('editGradeForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            const formData = new FormData(e.target);
            const data = Object.fromEntries(formData.entries());
            
            try {
                await apiPut(`/grades/${gradeId}`, data);
                showToast('Grade updated successfully! GPA recalculated.', 'success');
                closeModal();
                await loadGrades();
                await loadStudents();
            } catch (error) {
                showToast('Error updating grade: ' + error.message, 'error');
            }
        });
    } catch (error) {
        showToast('Error loading grade details', 'error');
    }
}

async function deleteGrade(gradeId) {
    confirmAction('Are you sure you want to delete this grade?', async () => {
        try {
            await apiDelete(`/grades/${gradeId}`);
            showToast('Grade deleted successfully!', 'success');
            await loadGrades();
            await loadStudents();
        } catch (error) {
            showToast('Error deleting grade: ' + error.message, 'error');
        }
    });
}

window.loadGrades = loadGrades;
window.showAddGradeModal = showAddGradeModal;
window.editGrade = editGrade;
window.deleteGrade = deleteGrade;


