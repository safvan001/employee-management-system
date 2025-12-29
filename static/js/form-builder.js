// Form Builder JavaScript

let currentFormId = null;

document.addEventListener('DOMContentLoaded', function() {
    loadForms();
    
    document.getElementById('createFormForm').addEventListener('submit', handleCreateForm);
    document.getElementById('addFieldForm').addEventListener('submit', handleAddField);
});

async function loadForms() {
    try {
        const response = await apiGet('/forms/');
        const forms = Array.isArray(response) ? response : (response.results || []);
        const formsList = document.getElementById('formsList');
        formsList.innerHTML = '';
        
        if (forms.length === 0) {
            formsList.innerHTML = '<p>No forms created yet.</p>';
            return;
        }
        
        forms.forEach(form => {
            const formCard = document.createElement('div');
            formCard.className = 'form-card';
            formCard.innerHTML = `
                <h3>${form.name}</h3>
                <p>Created: ${new Date(form.created_at).toLocaleDateString()}</p>
                <p>Fields: ${form.fields.length}</p>
                <button onclick="editForm(${form.id}, '${form.name}')" class="btn-primary">Edit</button>
                <button onclick="deleteForm(${form.id})" class="btn-danger">Delete</button>
            `;
            formsList.appendChild(formCard);
        });
    } catch (error) {
        showError('Error loading forms: ' + error.message);
    }
}

async function handleCreateForm(e) {
    e.preventDefault();
    const formName = document.getElementById('formName').value;
    
    try {
        await apiPost('/forms/', { name: formName });
        document.getElementById('formName').value = '';
        loadForms();
        showSuccess('Form created successfully!');
    } catch (error) {
        showError('Error creating form: ' + error.message);
    }
}

async function editForm(formId, formName) {
    currentFormId = formId;
    document.getElementById('editingFormName').textContent = formName;
    document.getElementById('formEditor').style.display = 'block';
    
    try {
        const form = await apiGet(`/forms/${formId}/`);
        renderFields(form.fields);
    } catch (error) {
        showError('Error loading form: ' + error.message);
    }
}

function closeFormEditor() {
    document.getElementById('formEditor').style.display = 'none';
    currentFormId = null;
    document.getElementById('fieldsContainer').innerHTML = '';
}

function renderFields(fields) {
    const container = document.getElementById('fieldsContainer');
    container.innerHTML = '<h3>Form Fields</h3>';
    
    if (fields.length === 0) {
        container.innerHTML += '<p>No fields yet. Add fields below.</p>';
        return;
    }
    
    fields.forEach(field => {
        const fieldDiv = document.createElement('div');
        fieldDiv.className = 'field-item';
        fieldDiv.dataset.fieldId = field.id;
        fieldDiv.innerHTML = `
            <div class="field-info">
                <strong>${field.label}</strong> (${field.field_type})
                ${field.required ? '<span class="required-badge">Required</span>' : ''}
            </div>
            <div class="field-actions">
                <button onclick="deleteField(${field.id})" class="btn-danger btn-sm">Delete</button>
            </div>
        `;
        container.appendChild(fieldDiv);
    });
}

async function handleAddField(e) {
    e.preventDefault();
    if (!currentFormId) {
        showError('Please select a form to edit first');
        return;
    }
    
    const fieldData = {
        form: currentFormId,
        label: document.getElementById('fieldLabel').value,
        field_type: document.getElementById('fieldType').value,
        required: document.getElementById('fieldRequired').checked,
        order: document.querySelectorAll('.field-item').length,
    };
    
    try {
        await apiPost(`/forms/${currentFormId}/fields/`, fieldData);
        document.getElementById('addFieldForm').reset();
        
        // Reload form to get updated fields
        const form = await apiGet(`/forms/${currentFormId}/`);
        renderFields(form.fields);
        showSuccess('Field added successfully!');
    } catch (error) {
        showError('Error adding field: ' + error.message);
    }
}

async function deleteField(fieldId) {
    if (!confirm('Are you sure you want to delete this field?')) {
        return;
    }
    
    try {
        await apiDelete(`/forms/${currentFormId}/fields/${fieldId}/`);
        
        // Reload form
        const form = await apiGet(`/forms/${currentFormId}/`);
        renderFields(form.fields);
        showSuccess('Field deleted successfully!');
    } catch (error) {
        showError('Error deleting field: ' + error.message);
    }
}

async function deleteForm(formId) {
    if (!confirm('Are you sure you want to delete this form? This will also delete all associated employees.')) {
        return;
    }
    
    try {
        await apiDelete(`/forms/${formId}/`);
        loadForms();
        if (currentFormId === formId) {
            closeFormEditor();
        }
        showSuccess('Form deleted successfully!');
    } catch (error) {
        showError('Error deleting form: ' + error.message);
    }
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
    // Create or update success message
    let successDiv = document.getElementById('successMessage');
    if (!successDiv) {
        successDiv = document.createElement('div');
        successDiv.id = 'successMessage';
        successDiv.className = 'success-message';
        document.querySelector('.form-builder-container').appendChild(successDiv);
    }
    successDiv.textContent = message;
    successDiv.style.display = 'block';
    setTimeout(() => {
        successDiv.style.display = 'none';
    }, 3000);
}

