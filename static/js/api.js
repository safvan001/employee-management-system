// API utility functions for making authenticated requests

const API_BASE_URL = '/api';

// Get JWT token from localStorage
function getToken() {
    return localStorage.getItem('access_token');
}

// Set JWT tokens in localStorage
function setTokens(accessToken, refreshToken) {
    localStorage.setItem('access_token', accessToken);
    localStorage.setItem('refresh_token', refreshToken);
}

// Clear tokens from localStorage
function clearTokens() {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
}

// Make authenticated API request
async function apiRequest(url, options = {}) {
    const token = getToken();
    
    const headers = {
        'Content-Type': 'application/json',
        ...options.headers,
    };
    
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }
    
    const config = {
        ...options,
        headers,
    };
    
    try {
        const response = await fetch(`${API_BASE_URL}${url}`, config);
        
        // Handle 401 Unauthorized - token might be expired
        if (response.status === 401) {
            clearTokens();
            // Only redirect if not already on login page to prevent infinite loops
            if (window.location.pathname !== '/login/' && window.location.pathname !== '/register/') {
                window.location.href = '/login/';
            }
            throw new Error('Unauthorized - please login again');
        }
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.error || data.message || 'Request failed');
        }
        
        return data;
    } catch (error) {
        console.error('API Request Error:', error);
        throw error;
    }
}

// GET request
async function apiGet(url) {
    return apiRequest(url, { method: 'GET' });
}

// POST request
async function apiPost(url, data) {
    return apiRequest(url, {
        method: 'POST',
        body: JSON.stringify(data),
    });
}

// PUT request
async function apiPut(url, data) {
    return apiRequest(url, {
        method: 'PUT',
        body: JSON.stringify(data),
    });
}

// PATCH request
async function apiPatch(url, data) {
    return apiRequest(url, {
        method: 'PATCH',
        body: JSON.stringify(data),
    });
}

// DELETE request
async function apiDelete(url) {
    return apiRequest(url, { method: 'DELETE' });
}

// Logout function
async function logout() {
    try {
        // Call Django logout endpoint to clear session
        await fetch('/api/auth/logout/', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
        });
    } catch (error) {
        console.error('Error during logout:', error);
    } finally {
        // Clear JWT tokens from localStorage
        clearTokens();
        // Redirect to login page
        window.location.href = '/login/';
    }
}




