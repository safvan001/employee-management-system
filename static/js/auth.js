// Authentication JavaScript

document.addEventListener('DOMContentLoaded', function() {
    // Check if we're on login or register page
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
    
    if (registerForm) {
        registerForm.addEventListener('submit', handleRegister);
    }
});

async function handleLogin(e) {
    e.preventDefault();
    const errorDiv = document.getElementById('errorMessage');
    errorDiv.textContent = '';
    errorDiv.style.display = 'none';
    
    const formData = {
        username: document.getElementById('username').value,
        password: document.getElementById('password').value,
    };
    
    try {
        const response = await fetch('/api/auth/login/', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(formData),
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.error || 'Login failed');
        }
        
        // Store tokens
        setTokens(data.tokens.access, data.tokens.refresh);
        
        // Redirect to dashboard
        window.location.href = '/dashboard/';
    } catch (error) {
        errorDiv.textContent = error.message;
        errorDiv.style.display = 'block';
    }
}

async function handleRegister(e) {
    e.preventDefault();
    const errorDiv = document.getElementById('errorMessage');
    errorDiv.textContent = '';
    errorDiv.style.display = 'none';
    
    const formData = {
        username: document.getElementById('username').value,
        email: document.getElementById('email').value,
        first_name: document.getElementById('first_name').value,
        last_name: document.getElementById('last_name').value,
        password: document.getElementById('password').value,
        password2: document.getElementById('password2').value,
    };
    
    try {
        const response = await fetch('/api/auth/register/', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(formData),
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            const errorMsg = data.password || data.error || data.message || 'Registration failed';
            throw new Error(typeof errorMsg === 'object' ? JSON.stringify(errorMsg) : errorMsg);
        }
        
        // Store tokens
        setTokens(data.tokens.access, data.tokens.refresh);
        
        // Redirect to dashboard
        window.location.href = '/dashboard/';
    } catch (error) {
        errorDiv.textContent = error.message;
        errorDiv.style.display = 'block';
    }
}


