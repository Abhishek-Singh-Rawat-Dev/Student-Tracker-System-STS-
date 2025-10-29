// =====================================================
// Student Tracking System - Main Application Logic
// =====================================================

// Global state
const APP_STATE = {
    currentTab: 'dashboard',
    students: [],
    courses: [],
    enrollments: [],
    grades: [],
    departments: []
};

// Initialize application
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
});

async function initializeApp() {
    setupTabNavigation();
    await loadDashboardData();
    showToast('Welcome to Student Tracking System!', 'success');
}

// Tab Navigation
function setupTabNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const tab = link.dataset.tab;
            switchTab(tab);
        });
    });
}

function switchTab(tabName) {
    // Update active nav link
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });
    document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
    
    // Update active tab content
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
    });
    document.getElementById(tabName).classList.add('active');
    
    // Load tab data
    loadTabData(tabName);
    APP_STATE.currentTab = tabName;
}

async function loadTabData(tabName) {
    switch(tabName) {
        case 'dashboard':
            await loadDashboardData();
            break;
        case 'students':
            await loadStudents();
            break;
        case 'courses':
            await loadCourses();
            break;
        case 'enrollments':
            await loadEnrollments();
            break;
        case 'grades':
            await loadGrades();
            break;
        case 'reports':
            await loadReports();
            break;
        case 'predictions':
            await loadPredictions();
            break;
        case 'attendance':
            await loadAttendance();
            break;
    }
}

// Dashboard Functions
async function loadDashboardData() {
    try {
        // Load statistics
        const [students, courses, enrollments, departments] = await Promise.all([
            apiGet('/students'),
            apiGet('/courses'),
            apiGet('/enrollments'),
            apiGet('/departments')
        ]);
        
        // Update statistics
        document.getElementById('totalStudents').textContent = students.data?.length || 0;
        document.getElementById('totalCourses').textContent = courses.data?.length || 0;
        document.getElementById('totalEnrollments').textContent = 
            enrollments.data?.filter(e => e.status === 'enrolled').length || 0;
        document.getElementById('totalDepartments').textContent = departments.data?.length || 0;
        
        // Load recent activities
        loadRecentActivities();
    } catch (error) {
        console.error('Error loading dashboard:', error);
        showToast('Error loading dashboard data', 'error');
    }
}

function loadRecentActivities() {
    const activities = [
        { title: 'New Student Enrolled', description: 'Student enrolled in Database Management Systems', time: '2 hours ago' },
        { title: 'Grade Updated', description: 'Grades posted for Computer Networks', time: '5 hours ago' },
        { title: 'Course Added', description: 'New course "Machine Learning" created', time: '1 day ago' },
        { title: 'Report Generated', description: 'Semester report cards generated', time: '2 days ago' }
    ];
    
    const container = document.getElementById('recentActivities');
    container.innerHTML = activities.map(activity => `
        <div class="activity-item">
            <h4>${activity.title}</h4>
            <p>${activity.description}</p>
            <small style="color: var(--text-muted);">${activity.time}</small>
        </div>
    `).join('');
}

// Toast Notification
function showToast(message, type = 'info') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast show ${type}`;
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// Modal Functions
function createModal(title, content) {
    const modalHTML = `
        <div class="modal active" id="dynamicModal">
            <div class="modal-content">
                <div class="modal-header">
                    <h2>${title}</h2>
                    <button class="close-modal" onclick="closeModal()">&times;</button>
                </div>
                <div class="modal-body">
                    ${content}
                </div>
            </div>
        </div>
    `;
    
    document.getElementById('modalContainer').innerHTML = modalHTML;
    
    // Close on background click
    document.getElementById('dynamicModal').addEventListener('click', (e) => {
        if (e.target.classList.contains('modal')) {
            closeModal();
        }
    });
}

function closeModal() {
    const modal = document.getElementById('dynamicModal');
    if (modal) {
        modal.classList.remove('active');
        setTimeout(() => {
            document.getElementById('modalContainer').innerHTML = '';
        }, 300);
    }
}

// Utility Functions
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric' 
    });
}

function formatGPA(gpa) {
    return parseFloat(gpa).toFixed(2);
}

function getStatusBadge(status) {
    const badges = {
        'active': 'badge-success',
        'enrolled': 'badge-success',
        'completed': 'badge-info',
        'inactive': 'badge-warning',
        'dropped': 'badge-danger',
        'failed': 'badge-danger',
        'graduated': 'badge-info',
        'suspended': 'badge-danger'
    };
    
    return `<span class="badge ${badges[status] || 'badge-info'}">${status}</span>`;
}

// Search functionality
function setupSearch(inputId, tableBodyId, searchFunction) {
    const searchInput = document.getElementById(inputId);
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            searchFunction(e.target.value.toLowerCase());
        });
    }
}

// Confirmation dialog
function confirmAction(message, callback) {
    if (confirm(message)) {
        callback();
    }
}

// Export functions for use in other modules
window.APP_STATE = APP_STATE;
window.showToast = showToast;
window.createModal = createModal;
window.closeModal = closeModal;
window.formatDate = formatDate;
window.formatGPA = formatGPA;
window.getStatusBadge = getStatusBadge;
window.confirmAction = confirmAction;
window.setupSearch = setupSearch;
window.loadDashboardData = loadDashboardData;


