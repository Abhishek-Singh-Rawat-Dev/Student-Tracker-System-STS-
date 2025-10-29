// =====================================================
// Student Tracking System - Students Module
// =====================================================

async function loadStudents() {
    try {
        const response = await apiGet('/students');
        APP_STATE.students = response.data || [];
        renderStudentsTable(APP_STATE.students);
        
        // Setup search
        setupSearch('studentSearch', 'studentsTableBody', searchStudents);
    } catch (error) {
        showToast('Error loading students', 'error');
        console.error(error);
    }
}

function renderStudentsTable(students) {
    const tbody = document.getElementById('studentsTableBody');
    
    if (!students || students.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="text-center">No students found</td></tr>';
        return;
    }
    
    tbody.innerHTML = students.map(student => `
        <tr>
            <td>${student.student_id}</td>
            <td>${student.first_name} ${student.last_name}</td>
            <td>${student.email}</td>
            <td>${student.department_name || 'N/A'}</td>
            <td><strong>${formatGPA(student.gpa || 0)}</strong></td>
            <td>${getStatusBadge(student.status)}</td>
            <td>
                <button class="btn btn-sm btn-primary" onclick="viewStudent(${student.student_id})">
                    <i class="fas fa-eye"></i>
                </button>
                <button class="btn btn-sm btn-warning" onclick="editStudent(${student.student_id})">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn btn-sm btn-danger" onclick="deleteStudent(${student.student_id})">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        </tr>
    `).join('');
}

function searchStudents(query) {
    const filtered = APP_STATE.students.filter(student => 
        student.first_name.toLowerCase().includes(query) ||
        student.last_name.toLowerCase().includes(query) ||
        student.email.toLowerCase().includes(query) ||
        (student.department_name && student.department_name.toLowerCase().includes(query))
    );
    renderStudentsTable(filtered);
}

async function showAddStudentModal() {
    // Load departments for dropdown
    const deptResponse = await apiGet('/departments');
    const departments = deptResponse.data || [];
    
    const modalContent = `
        <form id="addStudentForm">
            <div class="form-group">
                <label>First Name *</label>
                <input type="text" name="first_name" required>
            </div>
            <div class="form-group">
                <label>Last Name *</label>
                <input type="text" name="last_name" required>
            </div>
            <div class="form-group">
                <label>Email *</label>
                <input type="email" name="email" required>
            </div>
            <div class="form-group">
                <label>Phone</label>
                <input type="tel" name="phone">
            </div>
            <div class="form-group">
                <label>Date of Birth *</label>
                <input type="date" name="date_of_birth" required>
            </div>
            <div class="form-group">
                <label>Department *</label>
                <select name="department_id" required>
                    <option value="">Select Department</option>
                    ${departments.map(dept => `
                        <option value="${dept.department_id}">${dept.department_name}</option>
                    `).join('')}
                </select>
            </div>
            <div class="form-group">
                <label>Enrollment Year *</label>
                <input type="number" name="enrollment_year" min="2000" max="2030" value="${new Date().getFullYear()}" required>
            </div>
            <div class="flex gap-1">
                <button type="submit" class="btn btn-primary">
                    <i class="fas fa-save"></i> Add Student
                </button>
                <button type="button" class="btn btn-secondary" onclick="closeModal()">
                    Cancel
                </button>
            </div>
        </form>
    `;
    
    createModal('<i class="fas fa-user-plus"></i> Add New Student', modalContent);
    
    // Handle form submission
    document.getElementById('addStudentForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const data = Object.fromEntries(formData.entries());
        
        try {
            await apiPost('/students', data);
            showToast('Student added successfully!', 'success');
            closeModal();
            await loadStudents();
            await loadDashboardData();
        } catch (error) {
            showToast('Error adding student: ' + error.message, 'error');
        }
    });
}

async function viewStudent(studentId) {
    try {
        const response = await apiGet(`/students/${studentId}`);
        const student = response.data;
        
        // Get student's report card
        const reportResponse = await apiGet(`/students/${studentId}/reportcard`);
        const reportCard = reportResponse.data || [];
        
        const modalContent = `
            <div class="student-details">
                <h3>Personal Information</h3>
                <p><strong>Name:</strong> ${student.first_name} ${student.last_name}</p>
                <p><strong>Email:</strong> ${student.email}</p>
                <p><strong>Phone:</strong> ${student.phone || 'N/A'}</p>
                <p><strong>Department:</strong> ${student.department_name}</p>
                <p><strong>Enrollment Year:</strong> ${student.enrollment_year}</p>
                <p><strong>GPA:</strong> ${formatGPA(student.gpa || 0)}</p>
                <p><strong>Status:</strong> ${getStatusBadge(student.status)}</p>
                
                <h3 class="mt-2">Academic Record</h3>
                ${reportCard.length > 0 ? `
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Course</th>
                                <th>Grade</th>
                                <th>Letter</th>
                                <th>Semester</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${reportCard.map(record => `
                                <tr>
                                    <td>${record.course_name}</td>
                                    <td>${record.grade}</td>
                                    <td><strong>${record.letter_grade}</strong></td>
                                    <td>${record.semester}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                ` : '<p>No grades recorded yet.</p>'}
            </div>
        `;
        
        createModal(`<i class="fas fa-user"></i> Student Details`, modalContent);
    } catch (error) {
        showToast('Error loading student details', 'error');
    }
}

async function editStudent(studentId) {
    try {
        const response = await apiGet(`/students/${studentId}`);
        const student = response.data;
        
        const deptResponse = await apiGet('/departments');
        const departments = deptResponse.data || [];
        
        const modalContent = `
            <form id="editStudentForm">
                <div class="form-group">
                    <label>First Name *</label>
                    <input type="text" name="first_name" value="${student.first_name}" required>
                </div>
                <div class="form-group">
                    <label>Last Name *</label>
                    <input type="text" name="last_name" value="${student.last_name}" required>
                </div>
                <div class="form-group">
                    <label>Email *</label>
                    <input type="email" name="email" value="${student.email}" required>
                </div>
                <div class="form-group">
                    <label>Phone</label>
                    <input type="tel" name="phone" value="${student.phone || ''}">
                </div>
                <div class="form-group">
                    <label>Date of Birth *</label>
                    <input type="date" name="date_of_birth" value="${student.date_of_birth.split('T')[0]}" required>
                </div>
                <div class="form-group">
                    <label>Department *</label>
                    <select name="department_id" required>
                        ${departments.map(dept => `
                            <option value="${dept.department_id}" ${dept.department_id === student.department_id ? 'selected' : ''}>
                                ${dept.department_name}
                            </option>
                        `).join('')}
                    </select>
                </div>
                <div class="flex gap-1">
                    <button type="submit" class="btn btn-primary">
                        <i class="fas fa-save"></i> Update Student
                    </button>
                    <button type="button" class="btn btn-secondary" onclick="closeModal()">
                        Cancel
                    </button>
                </div>
            </form>
        `;
        
        createModal('<i class="fas fa-edit"></i> Edit Student', modalContent);
        
        document.getElementById('editStudentForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            const formData = new FormData(e.target);
            const data = Object.fromEntries(formData.entries());
            
            try {
                await apiPut(`/students/${studentId}`, data);
                showToast('Student updated successfully!', 'success');
                closeModal();
                await loadStudents();
            } catch (error) {
                showToast('Error updating student: ' + error.message, 'error');
            }
        });
    } catch (error) {
        showToast('Error loading student details', 'error');
    }
}

async function deleteStudent(studentId) {
    confirmAction('Are you sure you want to delete this student?', async () => {
        try {
            await apiDelete(`/students/${studentId}`);
            showToast('Student deleted successfully!', 'success');
            await loadStudents();
            await loadDashboardData();
        } catch (error) {
            showToast('Error deleting student: ' + error.message, 'error');
        }
    });
}

// Export functions
window.loadStudents = loadStudents;
window.showAddStudentModal = showAddStudentModal;
window.viewStudent = viewStudent;
window.editStudent = editStudent;
window.deleteStudent = deleteStudent;


