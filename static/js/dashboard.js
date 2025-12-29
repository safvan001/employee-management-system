// Dashboard JavaScript

document.addEventListener('DOMContentLoaded', async function() {
    await loadDashboardStats();
});

async function loadDashboardStats() {
    // Check if token exists before making API calls
    const token = getToken();
    if (!token) {
        document.getElementById('totalForms').textContent = '-';
        document.getElementById('totalEmployees').textContent = '-';
        return;
    }
    
    try {
        // Get total forms
        const formsResponse = await apiGet('/forms/');
        const formsCount = formsResponse.count || (Array.isArray(formsResponse) ? formsResponse.length : formsResponse.results?.length || 0);
        document.getElementById('totalForms').textContent = formsCount;
        
        // Get total employees
        const employeesResponse = await apiGet('/employees/');
        const employeesCount = employeesResponse.count || (Array.isArray(employeesResponse) ? employeesResponse.length : employeesResponse.results?.length || 0);
        document.getElementById('totalEmployees').textContent = employeesCount;
    } catch (error) {
        console.error('Error loading dashboard stats:', error);
        document.getElementById('totalForms').textContent = 'Error';
        document.getElementById('totalEmployees').textContent = 'Error';
    }
}

