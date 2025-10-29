// =====================================================
// Student Tracking System - API Handler
// =====================================================

const API_BASE_URL = 'http://localhost:3000/api';

// Generic API request handler
async function apiRequest(endpoint, method = 'GET', data = null) {
    const options = {
        method: method,
        headers: {
            'Content-Type': 'application/json'
        }
    };
    
    if (data) {
        options.body = JSON.stringify(data);
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, options);
        const result = await response.json();
        
        if (!response.ok) {
            throw new Error(result.message || 'API request failed');
        }
        
        return result;
    } catch (error) {
        console.error('API Error:', error);
        throw error;
    }
}

// GET request
async function apiGet(endpoint) {
    return await apiRequest(endpoint, 'GET');
}

// POST request
async function apiPost(endpoint, data) {
    return await apiRequest(endpoint, 'POST', data);
}

// PUT request
async function apiPut(endpoint, data) {
    return await apiRequest(endpoint, 'PUT', data);
}

// DELETE request
async function apiDelete(endpoint) {
    return await apiRequest(endpoint, 'DELETE');
}

// Export API functions
window.apiGet = apiGet;
window.apiPost = apiPost;
window.apiPut = apiPut;
window.apiDelete = apiDelete;


