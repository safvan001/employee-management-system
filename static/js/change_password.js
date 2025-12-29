// Change Password JavaScript

document.addEventListener('DOMContentLoaded', function() {
    const changePasswordForm = document.getElementById('changePasswordForm');
    
    if (changePasswordForm) {
        changePasswordForm.addEventListener('submit', handleChangePassword);
    }
});

async function handleChangePassword(e) {
    e.preventDefault();
    const errorDiv = document.getElementById('errorMessage');
    const successDiv = document.getElementById('successMessage');
    
    // Clear previous messages
    errorDiv.textContent = '';
    errorDiv.style.display = 'none';
    successDiv.textContent = '';
    successDiv.style.display = 'none';
    
    const oldPassword = document.getElementById('old_password').value;
    const newPassword = document.getElementById('new_password').value;
    const newPassword2 = document.getElementById('new_password2').value;
    
    // Client-side validation
    if (newPassword !== newPassword2) {
        errorDiv.textContent = 'New password fields do not match.';
        errorDiv.style.display = 'block';
        return;
    }
    
    if (newPassword.length < 8) {
        errorDiv.textContent = 'New password must be at least 8 characters long.';
        errorDiv.style.display = 'block';
        return;
    }
    
    const formData = {
        old_password: oldPassword,
        new_password: newPassword,
        new_password2: newPassword2,
    };
    
    try {
        const response = await apiPost('/auth/change-password/', formData);
        
        // Show success message
        successDiv.textContent = response.message || 'Password changed successfully!';
        successDiv.style.display = 'block';
        
        // Clear form
        document.getElementById('changePasswordForm').reset();
        
        // Optionally redirect after a delay
        setTimeout(() => {
            window.location.href = '/dashboard/';
        }, 2000);
    } catch (error) {
        errorDiv.textContent = error.message || 'Failed to change password. Please try again.';
        errorDiv.style.display = 'block';
    }
}

