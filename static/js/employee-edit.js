// Employee Edit JavaScript

let employeeId = null;
let selectedForm = null;
let formFields = [];
let employeeData = null;

document.addEventListener('DOMContentLoaded', async function() {
    // Get employee ID from template context or URL
    if (window.EMPLOYEE_ID) {
        employeeId = parseInt(window.EMPLOYEE_ID);
    } else {
        // Fallback: Get employee ID from URL
        const pathParts = window.location.pathname.split('/').filter(part => part !== '');
        const employeesIndex = pathParts.indexOf('employees');
        
        if (employeesIndex !== -1 && employeesIndex + 1 < pathParts.length) {
            employeeId = parseInt(pathParts[employeesIndex + 1]);
        }
    }
    
    if (!employeeId || isNaN(employeeId)) {
        showError('Invalid employee ID');
        return;
    }
    
    await loadEmployee();
    document.getElementById('editEmployeeForm').addEventListener('submit', handleUpdateEmployee);
});

async function loadEmployee() {
    try {
        // Load employee data
        employeeData = await apiGet(`/employees/${employeeId}/`);
        
        if (!employeeData) {
            showError('Employee not found');
            return;
        }
        
        // Load the form to get field definitions
        const form = await apiGet(`/forms/${employeeData.form}/`);
        selectedForm = form;
        formFields = form.fields;
        
        // Render form with existing values
        renderEmployeeForm(form.fields, employeeData.values);
        
    } catch (error) {
        showError('Error loading employee: ' + error.message);
    }
}

function renderEmployeeForm(fields, existingValues = []) {
    const container = document.getElementById('dynamicFields');
    container.innerHTML = '';
    
    if (fields.length === 0) {
        container.innerHTML = '<p>This form has no fields.</p>';
        return;
    }
    
    // Create a map of existing values for quick lookup
    const valueMap = {};
    existingValues.forEach(value => {
        valueMap[value.form_field_id] = value.value;
    });
    
    // Sort fields by order
    const sortedFields = [...fields].sort((a, b) => (a.order || 0) - (b.order || 0));
    
    sortedFields.forEach(field => {
        const fieldDiv = document.createElement('div');
        fieldDiv.className = 'form-group';
        
        const existingValue = valueMap[field.id] || '';
        
        let input;
        switch (field.field_type) {
            case 'number':
                input = `<input type="number" id="field_${field.id}" value="${escapeHtml(existingValue)}" ${field.required ? 'required' : ''}>`;
                break;
            case 'date':
                input = `<input type="date" id="field_${field.id}" value="${escapeHtml(existingValue)}" ${field.required ? 'required' : ''}>`;
                break;
            case 'password':
                // Don't show password value, but allow changing it
                input = `<input type="password" id="field_${field.id}" placeholder="Leave blank to keep current password" ${field.required ? 'required' : ''}>`;
                break;
            default:
                input = `<input type="text" id="field_${field.id}" value="${escapeHtml(existingValue)}" ${field.required ? 'required' : ''}>`;
        }
        
        fieldDiv.innerHTML = `
            <label for="field_${field.id}">
                ${field.label}
                ${field.required ? '<span class="required">*</span>' : ''}
            </label>
            ${input}
        `;
        container.appendChild(fieldDiv);
    });
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

async function handleUpdateEmployee(e) {
    e.preventDefault();
    const errorDiv = document.getElementById('errorMessage');
    const successDiv = document.getElementById('successMessage');
    errorDiv.textContent = '';
    errorDiv.style.display = 'none';
    successDiv.textContent = '';
    successDiv.style.display = 'none';
    
    if (!selectedForm) {
        showError('Form data not loaded');
        return;
    }
    
    // Collect field values
    const fieldValues = {};
    formFields.forEach(field => {
        const input = document.getElementById(`field_${field.id}`);
        if (input) {
            const value = input.value.trim();
            // For password fields, only include if a new value was entered
            if (field.field_type === 'password' && value === '') {
                // Skip empty password fields (don't update)
                return;
            }
            fieldValues[field.id] = value;
        }
    });
    
    const employeeData = {
        form: selectedForm.id,
        field_values: fieldValues,
    };
    
    try {
        await apiPatch(`/employees/${employeeId}/`, employeeData);
        showSuccess('Employee updated successfully!');
        
        // Redirect to employee list after a delay
        setTimeout(() => {
            window.location.href = '/employees/';
        }, 1500);
    } catch (error) {
        showError('Error updating employee: ' + error.message);
    }
}

function showError(message) {
    const errorDiv = document.getElementById('errorMessage');
    errorDiv.textContent = message;
    errorDiv.style.display = 'block';
}

function showSuccess(message) {
    const successDiv = document.getElementById('successMessage');
    successDiv.textContent = message;
    successDiv.style.display = 'block';
}

