// Employee List JavaScript

document.addEventListener('DOMContentLoaded', async function() {
    await loadForms();
    await loadEmployees();
});

async function loadForms() {
    try {
        const response = await apiGet('/forms/');
        const forms = Array.isArray(response) ? response : (response.results || []);
        const select = document.getElementById('searchForm');
        
        forms.forEach(form => {
            const option = document.createElement('option');
            option.value = form.id;
            option.textContent = form.name;
            select.appendChild(option);
        });
    } catch (error) {
        console.error('Error loading forms:', error);
    }
}

async function loadEmployees() {
    try {
        const formId = document.getElementById('searchForm').value;
        const searchQuery = document.getElementById('searchQuery').value;
        
        let url = '/employees/';
        const params = new URLSearchParams();
        if (formId) params.append('form', formId);
        if (searchQuery) params.append('search', searchQuery);
        if (params.toString()) url += '?' + params.toString();
        
        const response = await apiGet(url);
        const employees = Array.isArray(response) ? response : (response.results || []);
        renderEmployees(employees);
    } catch (error) {
        showError('Error loading employees: ' + error.message);
    }
}

function renderEmployees(employees) {
    const container = document.getElementById('employeesList');
    container.innerHTML = '';
    
    if (employees.length === 0) {
        container.innerHTML = '<p>No employees found.</p>';
        return;
    }
    
    employees.forEach(employee => {
        const employeeCard = document.createElement('div');
        employeeCard.className = 'employee-card';
        
        let fieldsHtml = '<div class="employee-fields">';
        employee.values.forEach(value => {
            fieldsHtml += `
                <div class="employee-field">
                    <strong>${value.form_field_label}:</strong> ${value.value || '(empty)'}
                </div>
            `;
        });
        fieldsHtml += '</div>';
        
        employeeCard.innerHTML = `
            <div class="employee-header">
                <h3>Employee #${employee.id}</h3>
                <span class="form-badge">${employee.form_name}</span>
            </div>
            ${fieldsHtml}
            <div class="employee-actions">
                <button onclick="editEmployee(${employee.id})" class="btn-primary btn-sm">Edit</button>
                <button onclick="deleteEmployee(${employee.id})" class="btn-danger btn-sm">Delete</button>
            </div>
            <div class="employee-meta">
                Created: ${new Date(employee.created_at).toLocaleString()}
            </div>
        `;
        container.appendChild(employeeCard);
    });
}

async function searchEmployees() {
    await loadEmployees();
}

function clearSearch() {
    document.getElementById('searchForm').value = '';
    document.getElementById('searchQuery').value = '';
    loadEmployees();
}

async function deleteEmployee(employeeId) {
    if (!confirm('Are you sure you want to delete this employee?')) {
        return;
    }
    
    try {
        await apiDelete(`/employees/${employeeId}/`);
        await loadEmployees();
        showSuccess('Employee deleted successfully!');
    } catch (error) {
        showError('Error deleting employee: ' + error.message);
    }
}

async function editEmployee(employeeId) {
    // For simplicity, redirect to create page with edit mode
    // In a full implementation, you'd have a separate edit page
    window.location.href = `/employees/${employeeId}/edit/`;
}

function showError(message) {
    const errorDiv = document.getElementById('errorMessage');
    errorDiv.textContent = message;
    errorDiv.style.display = 'block';
    setTimeout(() => {
        errorDiv.style.display = 'none';
    }, 5000);
}

function showSuccess(message) {
    // Create success message if it doesn't exist
    let successDiv = document.getElementById('successMessage');
    if (!successDiv) {
        successDiv = document.createElement('div');
        successDiv.id = 'successMessage';
        successDiv.className = 'success-message';
        document.querySelector('.employee-list-container').appendChild(successDiv);
    }
    successDiv.textContent = message;
    successDiv.style.display = 'block';
    setTimeout(() => {
        successDiv.style.display = 'none';
    }, 3000);
}

