// Employee Create JavaScript

let selectedForm = null;
let formFields = [];

document.addEventListener('DOMContentLoaded', async function() {
    await loadForms();
    
    document.getElementById('selectForm').addEventListener('change', handleFormSelect);
    document.getElementById('createEmployeeForm').addEventListener('submit', handleCreateEmployee);
});

async function loadForms() {
    try {
        const response = await apiGet('/forms/');
        const forms = Array.isArray(response) ? response : (response.results || []);
        const select = document.getElementById('selectForm');
        select.innerHTML = '<option value="">-- Select a form --</option>';
        
        forms.forEach(form => {
            const option = document.createElement('option');
            option.value = form.id;
            option.textContent = `${form.name} (${form.fields.length} fields)`;
            select.appendChild(option);
        });
    } catch (error) {
        showError('Error loading forms: ' + error.message);
    }
}

async function handleFormSelect(e) {
    const formId = e.target.value;
    
    if (!formId) {
        document.getElementById('employeeFormContainer').style.display = 'none';
        return;
    }
    
    try {
        const form = await apiGet(`/forms/${formId}/`);
        selectedForm = form;
        formFields = form.fields;
        renderEmployeeForm(form.fields);
        document.getElementById('employeeFormContainer').style.display = 'block';
    } catch (error) {
        showError('Error loading form: ' + error.message);
    }
}

function renderEmployeeForm(fields) {
    const container = document.getElementById('dynamicFields');
    container.innerHTML = '';
    
    if (fields.length === 0) {
        container.innerHTML = '<p>This form has no fields. Please add fields to the form first.</p>';
        return;
    }
    
    fields.forEach(field => {
        const fieldDiv = document.createElement('div');
        fieldDiv.className = 'form-group';
        
        let input;
        switch (field.field_type) {
            case 'number':
                input = `<input type="number" id="field_${field.id}" ${field.required ? 'required' : ''}>`;
                break;
            case 'date':
                input = `<input type="date" id="field_${field.id}" ${field.required ? 'required' : ''}>`;
                break;
            case 'password':
                input = `<input type="password" id="field_${field.id}" ${field.required ? 'required' : ''}>`;
                break;
            default:
                input = `<input type="text" id="field_${field.id}" ${field.required ? 'required' : ''}>`;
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

async function handleCreateEmployee(e) {
    e.preventDefault();
    const errorDiv = document.getElementById('errorMessage');
    const successDiv = document.getElementById('successMessage');
    errorDiv.textContent = '';
    errorDiv.style.display = 'none';
    successDiv.textContent = '';
    successDiv.style.display = 'none';
    
    if (!selectedForm) {
        showError('Please select a form first');
        return;
    }
    
    // Collect field values
    const fieldValues = {};
    formFields.forEach(field => {
        const input = document.getElementById(`field_${field.id}`);
        fieldValues[field.id] = input ? input.value : '';
    });
    
    const employeeData = {
        form: selectedForm.id,
        field_values: fieldValues,
    };
    
    try {
        await apiPost('/employees/', employeeData);
        showSuccess('Employee created successfully!');
        document.getElementById('createEmployeeForm').reset();
        
        // Optionally redirect to employee list
        setTimeout(() => {
            window.location.href = '/employees/';
        }, 1500);
    } catch (error) {
        showError('Error creating employee: ' + error.message);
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

