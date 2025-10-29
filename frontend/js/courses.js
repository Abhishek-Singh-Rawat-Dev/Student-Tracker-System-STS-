// =====================================================
// Student Tracking System - Courses Module
// =====================================================

async function loadCourses() {
    try {
        const response = await apiGet('/courses');
        APP_STATE.courses = response.data || [];
        renderCoursesTable(APP_STATE.courses);
        
        setupSearch('courseSearch', 'coursesTableBody', searchCourses);
    } catch (error) {
        showToast('Error loading courses', 'error');
        console.error(error);
    }
}

function renderCoursesTable(courses) {
    const tbody = document.getElementById('coursesTableBody');
    
    if (!courses || courses.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="text-center">No courses found</td></tr>';
        return;
    }
    
    tbody.innerHTML = courses.map(course => `
        <tr>
            <td><strong>${course.course_code}</strong></td>
            <td>${course.course_name}</td>
            <td>${course.credits}</td>
            <td>${course.department_name || 'N/A'}</td>
            <td>${course.faculty_first_name ? `${course.faculty_first_name} ${course.faculty_last_name}` : 'N/A'}</td>
            <td>${getStatusBadge(course.status)}</td>
            <td>
                <button class="btn btn-sm btn-primary" onclick="viewCourse(${course.course_id})">
                    <i class="fas fa-eye"></i>
                </button>
                <button class="btn btn-sm btn-warning" onclick="editCourse(${course.course_id})">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn btn-sm btn-danger" onclick="deleteCourse(${course.course_id})">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        </tr>
    `).join('');
}

function searchCourses(query) {
    const filtered = APP_STATE.courses.filter(course => 
        course.course_code.toLowerCase().includes(query) ||
        course.course_name.toLowerCase().includes(query) ||
        (course.department_name && course.department_name.toLowerCase().includes(query))
    );
    renderCoursesTable(filtered);
}

async function showAddCourseModal() {
    const [deptResponse, facultyResponse] = await Promise.all([
        apiGet('/departments'),
        apiGet('/faculty')
    ]);
    
    const departments = deptResponse.data || [];
    const faculty = facultyResponse.data || [];
    
    const modalContent = `
        <form id="addCourseForm">
            <div class="form-group">
                <label>Course Code *</label>
                <input type="text" name="course_code" placeholder="e.g., CSE301" required>
            </div>
            <div class="form-group">
                <label>Course Name *</label>
                <input type="text" name="course_name" required>
            </div>
            <div class="form-group">
                <label>Credits *</label>
                <input type="number" name="credits" min="1" max="6" value="4" required>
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
                <label>Faculty</label>
                <select name="faculty_id">
                    <option value="">Select Faculty</option>
                    ${faculty.map(f => `
                        <option value="${f.faculty_id}">${f.first_name} ${f.last_name}</option>
                    `).join('')}
                </select>
            </div>
            <div class="form-group">
                <label>Description</label>
                <textarea name="description" rows="3"></textarea>
            </div>
            <div class="flex gap-1">
                <button type="submit" class="btn btn-primary">
                    <i class="fas fa-save"></i> Add Course
                </button>
                <button type="button" class="btn btn-secondary" onclick="closeModal()">
                    Cancel
                </button>
            </div>
        </form>
    `;
    
    createModal('<i class="fas fa-book"></i> Add New Course', modalContent);
    
    document.getElementById('addCourseForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const data = Object.fromEntries(formData.entries());
        
        // Convert empty faculty_id to null
        if (!data.faculty_id) data.faculty_id = null;
        
        try {
            await apiPost('/courses', data);
            showToast('Course added successfully!', 'success');
            closeModal();
            await loadCourses();
            await loadDashboardData();
        } catch (error) {
            showToast('Error adding course: ' + error.message, 'error');
        }
    });
}

async function viewCourse(courseId) {
    try {
        const [courseResponse, studentsResponse] = await Promise.all([
            apiGet(`/courses/${courseId}`),
            apiGet(`/courses/${courseId}/students`)
        ]);
        
        const course = courseResponse.data;
        const students = studentsResponse.data || [];
        
        const modalContent = `
            <div class="course-details">
                <h3>Course Information</h3>
                <p><strong>Code:</strong> ${course.course_code}</p>
                <p><strong>Name:</strong> ${course.course_name}</p>
                <p><strong>Credits:</strong> ${course.credits}</p>
                <p><strong>Department:</strong> ${course.department_name}</p>
                <p><strong>Faculty:</strong> ${course.faculty_first_name ? `${course.faculty_first_name} ${course.faculty_last_name}` : 'N/A'}</p>
                <p><strong>Status:</strong> ${getStatusBadge(course.status)}</p>
                <p><strong>Description:</strong> ${course.description || 'N/A'}</p>
                
                <h3 class="mt-2">Enrolled Students (${students.length})</h3>
                ${students.length > 0 ? `
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Semester</th>
                                <th>Enrolled Date</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${students.map(student => `
                                <tr>
                                    <td>${student.first_name} ${student.last_name}</td>
                                    <td>${student.email}</td>
                                    <td>${student.semester}</td>
                                    <td>${formatDate(student.enrollment_date)}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                ` : '<p>No students enrolled yet.</p>'}
            </div>
        `;
        
        createModal(`<i class="fas fa-book"></i> Course Details`, modalContent);
    } catch (error) {
        showToast('Error loading course details', 'error');
    }
}

async function editCourse(courseId) {
    try {
        const courseResponse = await apiGet(`/courses/${courseId}`);
        const course = courseResponse.data;
        
        const [deptResponse, facultyResponse] = await Promise.all([
            apiGet('/departments'),
            apiGet('/faculty')
        ]);
        
        const departments = deptResponse.data || [];
        const faculty = facultyResponse.data || [];
        
        const modalContent = `
            <form id="editCourseForm">
                <div class="form-group">
                    <label>Course Code *</label>
                    <input type="text" name="course_code" value="${course.course_code}" required>
                </div>
                <div class="form-group">
                    <label>Course Name *</label>
                    <input type="text" name="course_name" value="${course.course_name}" required>
                </div>
                <div class="form-group">
                    <label>Credits *</label>
                    <input type="number" name="credits" min="1" max="6" value="${course.credits}" required>
                </div>
                <div class="form-group">
                    <label>Department *</label>
                    <select name="department_id" required>
                        ${departments.map(dept => `
                            <option value="${dept.department_id}" ${dept.department_id === course.department_id ? 'selected' : ''}>
                                ${dept.department_name}
                            </option>
                        `).join('')}
                    </select>
                </div>
                <div class="form-group">
                    <label>Faculty</label>
                    <select name="faculty_id">
                        <option value="">Select Faculty</option>
                        ${faculty.map(f => `
                            <option value="${f.faculty_id}" ${f.faculty_id === course.faculty_id ? 'selected' : ''}>
                                ${f.first_name} ${f.last_name}
                            </option>
                        `).join('')}
                    </select>
                </div>
                <div class="form-group">
                    <label>Description</label>
                    <textarea name="description" rows="3">${course.description || ''}</textarea>
                </div>
                <div class="flex gap-1">
                    <button type="submit" class="btn btn-primary">
                        <i class="fas fa-save"></i> Update Course
                    </button>
                    <button type="button" class="btn btn-secondary" onclick="closeModal()">
                        Cancel
                    </button>
                </div>
            </form>
        `;
        
        createModal('<i class="fas fa-edit"></i> Edit Course', modalContent);
        
        document.getElementById('editCourseForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            const formData = new FormData(e.target);
            const data = Object.fromEntries(formData.entries());
            
            if (!data.faculty_id) data.faculty_id = null;
            
            try {
                await apiPut(`/courses/${courseId}`, data);
                showToast('Course updated successfully!', 'success');
                closeModal();
                await loadCourses();
            } catch (error) {
                showToast('Error updating course: ' + error.message, 'error');
            }
        });
    } catch (error) {
        showToast('Error loading course details', 'error');
    }
}

async function deleteCourse(courseId) {
    confirmAction('Are you sure you want to delete this course?', async () => {
        try {
            await apiDelete(`/courses/${courseId}`);
            showToast('Course deleted successfully!', 'success');
            await loadCourses();
            await loadDashboardData();
        } catch (error) {
            showToast('Error deleting course: ' + error.message, 'error');
        }
    });
}

window.loadCourses = loadCourses;
window.showAddCourseModal = showAddCourseModal;
window.viewCourse = viewCourse;
window.editCourse = editCourse;
window.deleteCourse = deleteCourse;


