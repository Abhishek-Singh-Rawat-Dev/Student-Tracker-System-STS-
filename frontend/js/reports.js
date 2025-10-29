// =====================================================
// Student Tracking System - Reports Module
// =====================================================

async function loadReports() {
    try {
        await Promise.all([
            loadTopPerformers(),
            loadDepartmentStatistics()
        ]);
    } catch (error) {
        showToast('Error loading reports', 'error');
        console.error(error);
    }
}

async function loadTopPerformers() {
    try {
        const response = await apiGet('/students');
        const students = response.data || [];
        
        // Sort by GPA and take top 10
        const topStudents = students
            .filter(s => s.gpa > 0)
            .sort((a, b) => b.gpa - a.gpa)
            .slice(0, 10);
        
        const container = document.getElementById('topPerformers');
        
        if (topStudents.length === 0) {
            container.innerHTML = '<p>No data available</p>';
            return;
        }
        
        container.innerHTML = `
            <table class="data-table">
                <thead>
                    <tr>
                        <th>Rank</th>
                        <th>Student</th>
                        <th>Department</th>
                        <th>GPA</th>
                    </tr>
                </thead>
                <tbody>
                    ${topStudents.map((student, index) => `
                        <tr>
                            <td><strong>${index + 1}</strong></td>
                            <td>${student.first_name} ${student.last_name}</td>
                            <td>${student.department_name}</td>
                            <td><strong>${formatGPA(student.gpa)}</strong></td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    } catch (error) {
        document.getElementById('topPerformers').innerHTML = '<p>Error loading data</p>';
    }
}

async function loadDepartmentStatistics() {
    try {
        const response = await apiGet('/departments');
        const departments = response.data || [];
        
        const container = document.getElementById('departmentStats');
        
        if (departments.length === 0) {
            container.innerHTML = '<p>No data available</p>';
            return;
        }
        
        container.innerHTML = `
            <table class="data-table">
                <thead>
                    <tr>
                        <th>Department</th>
                        <th>Students</th>
                        <th>Courses</th>
                    </tr>
                </thead>
                <tbody>
                    ${departments.map(dept => `
                        <tr>
                            <td><strong>${dept.department_name}</strong></td>
                            <td>${dept.student_count || 0}</td>
                            <td>${dept.course_count || 0}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    } catch (error) {
        document.getElementById('departmentStats').innerHTML = '<p>Error loading data</p>';
    }
}

async function loadStudentReport() {
    const studentId = document.getElementById('reportStudentId').value;
    
    if (!studentId) {
        showToast('Please enter a student ID', 'warning');
        return;
    }
    
    try {
        const [studentResponse, reportResponse] = await Promise.all([
            apiGet(`/students/${studentId}`),
            apiGet(`/students/${studentId}/reportcard`)
        ]);
        
        const student = studentResponse.data;
        const reportCard = reportResponse.data || [];
        
        // Calculate semester-wise statistics
        const semesterStats = {};
        reportCard.forEach(record => {
            if (!semesterStats[record.semester]) {
                semesterStats[record.semester] = {
                    courses: 0,
                    totalGrade: 0,
                    totalCredits: 0,
                    totalGradePoints: 0
                };
            }
            semesterStats[record.semester].courses++;
            semesterStats[record.semester].totalGrade += parseFloat(record.grade);
            semesterStats[record.semester].totalCredits += record.credits;
            semesterStats[record.semester].totalGradePoints += record.grade_point * record.credits;
        });
        
        const container = document.getElementById('studentReport');
        container.innerHTML = `
            <div class="report-card">
                <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 2rem; border-radius: 10px; margin-bottom: 2rem;">
                    <h2 style="margin: 0;">${student.first_name} ${student.last_name}</h2>
                    <p style="margin: 0.5rem 0 0 0; opacity: 0.9;">${student.email}</p>
                    <div style="display: flex; gap: 2rem; margin-top: 1rem;">
                        <div>
                            <p style="margin: 0; opacity: 0.8; font-size: 0.9rem;">Department</p>
                            <p style="margin: 0; font-size: 1.2rem; font-weight: bold;">${student.department_name}</p>
                        </div>
                        <div>
                            <p style="margin: 0; opacity: 0.8; font-size: 0.9rem;">CGPA</p>
                            <p style="margin: 0; font-size: 1.5rem; font-weight: bold;">${formatGPA(student.gpa)}</p>
                        </div>
                        <div>
                            <p style="margin: 0; opacity: 0.8; font-size: 0.9rem;">Status</p>
                            <p style="margin: 0; font-size: 1.2rem; font-weight: bold; text-transform: capitalize;">${student.status}</p>
                        </div>
                    </div>
                </div>
                
                <h3>Academic Performance</h3>
                ${reportCard.length > 0 ? `
                    <table class="data-table" style="margin-bottom: 2rem;">
                        <thead>
                            <tr>
                                <th>Course Code</th>
                                <th>Course Name</th>
                                <th>Credits</th>
                                <th>Grade</th>
                                <th>Letter</th>
                                <th>GPA</th>
                                <th>Semester</th>
                                <th>Faculty</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${reportCard.map(record => `
                                <tr>
                                    <td><strong>${record.course_code}</strong></td>
                                    <td>${record.course_name}</td>
                                    <td>${record.credits}</td>
                                    <td>${record.grade}</td>
                                    <td><span class="badge badge-info">${record.letter_grade}</span></td>
                                    <td><strong>${formatGPA(record.grade_point)}</strong></td>
                                    <td>${record.semester}</td>
                                    <td>${record.faculty_name || 'N/A'}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                    
                    <h3>Semester-wise Summary</h3>
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Semester</th>
                                <th>Courses</th>
                                <th>Credits</th>
                                <th>Average %</th>
                                <th>Semester GPA</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${Object.entries(semesterStats).map(([semester, stats]) => `
                                <tr>
                                    <td><strong>${semester}</strong></td>
                                    <td>${stats.courses}</td>
                                    <td>${stats.totalCredits}</td>
                                    <td>${(stats.totalGrade / stats.courses).toFixed(2)}%</td>
                                    <td><strong>${(stats.totalGradePoints / stats.totalCredits).toFixed(2)}</strong></td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                ` : '<p>No grades recorded for this student.</p>'}
            </div>
        `;
    } catch (error) {
        showToast('Error loading student report: ' + error.message, 'error');
        document.getElementById('studentReport').innerHTML = '<p>Student not found or error loading report.</p>';
    }
}

window.loadReports = loadReports;
window.loadStudentReport = loadStudentReport;


