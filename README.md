# Employee Management System

A complete Django + Django REST Framework application for managing employees with dynamic form templates. Admin/HR users can create custom forms and use them to manage employee records.

## Features

- **JWT Authentication**: Secure login and registration with access and refresh tokens
- **Dynamic Form Builder**: Create custom employee forms with multiple field types
- **Employee Management**: Create, update, list, search, and delete employee records using dynamic forms
- **Clean Frontend**: Simple HTML + CSS + Vanilla JavaScript with AJAX-based interactions
- **RESTful API**: Complete REST API for all operations

## Tech Stack

- Python 3.x
- Django 5.1.1
- Django REST Framework 3.14.0
- SimpleJWT 5.3.1
- SQLite (default database)
- HTML, CSS, Vanilla JavaScript

## Project Structure

```
employee_management_system/
├── manage.py
├── employee_management_system/
│   ├── settings.py
│   ├── urls.py
│   └── wsgi.py
├── accounts/          # Authentication app
├── forms_builder/     # Dynamic form builder app
├── employees/         # Employee management app
├── templates/         # HTML templates
├── static/           # CSS and JavaScript files
│   ├── js/
│   └── css/
└── requirements.txt
```

## Installation

1. **Clone the repository** (or navigate to the project directory)

2. **Create a virtual environment** (recommended):
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   # On Linux, activate with:
   source venv/bin/activate
   ```

3. **Install dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

4. **Run migrations**:
   ```bash
   python manage.py makemigrations
   python manage.py migrate
   ```

5. **Create a superuser** (optional, for Django admin):
   ```bash
   python manage.py createsuperuser
   ```

6. **Run the development server**:
   ```bash
   python manage.py runserver
   ```

7. **Access the application**:
   - Frontend: http://127.0.0.1:8000/
   - Django Admin: http://127.0.0.1:8000/admin/
   - API Root: http://127.0.0.1:8000/api/

## User Flow

### 1. Registration & Login
- Navigate to `/register/` to create a new account
- Or go to `/login/` if you already have an account
- JWT tokens are automatically stored in localStorage

### 2. Create Forms (Form Builder)
- Go to `/forms/` (Form Builder page)
- Create a new form by entering a form name
- Click "Edit" on any form to add fields
- For each field, specify:
  - Label (e.g., "Full Name", "Email", "Date of Birth")
  - Field Type (text, number, date, password)
  - Required (checkbox)
- Fields can be deleted individually

### 3. Create Employees
- Go to `/employees/create/`
- Select a form template from the dropdown
- Fill in the dynamic fields based on the selected form
- Submit to create the employee record

### 4. View & Search Employees
- Go to `/employees/` to see all employees
- Filter by form template using the dropdown
- Search employees by any field value
- Edit or delete employees as needed

## API Endpoints

### Authentication (`/api/auth/`)

- **POST** `/api/auth/register/` - Register a new user
  ```json
  {
    "username": "admin",
    "email": "admin@example.com",
    "password": "securepassword",
    "password2": "securepassword",
    "first_name": "Admin",
    "last_name": "User"
  }
  ```

- **POST** `/api/auth/login/` - Login and get JWT tokens
  ```json
  {
    "username": "admin",
    "password": "securepassword"
  }
  ```

- **GET** `/api/auth/profile/` - Get current user profile (requires authentication)

- **POST** `/api/auth/change-password/` - Change password (requires authentication)
  ```json
  {
    "old_password": "oldpassword",
    "new_password": "newpassword",
    "new_password2": "newpassword"
  }
  ```

- **POST** `/api/auth/logout/` - Logout user (clears session)

### Forms (`/api/forms/`)

- **GET** `/api/forms/` - List all forms
- **POST** `/api/forms/` - Create a new form
  ```json
  {
    "name": "Employee Information Form"
  }
  ```

- **GET** `/api/forms/{id}/` - Get form details with fields
- **PUT** `/api/forms/{id}/` - Update form (full update)
- **PATCH** `/api/forms/{id}/` - Partially update form
- **DELETE** `/api/forms/{id}/` - Delete form

- **GET** `/api/forms/{form_id}/fields/` - List fields of a form
- **POST** `/api/forms/{form_id}/fields/` - Add a field to a form
  ```json
  {
    "form": 1,
    "label": "Full Name",
    "field_type": "text",
    "required": true,
    "order": 0
  }
  ```
  Note: The `form` field can be omitted as it's automatically set from the URL parameter.

- **GET** `/api/forms/{form_id}/fields/{id}/` - Get field details
- **PUT** `/api/forms/{form_id}/fields/{id}/` - Update field
- **PATCH** `/api/forms/{form_id}/fields/{id}/` - Partially update field
- **DELETE** `/api/forms/{form_id}/fields/{id}/` - Delete field

- **POST** `/api/forms/{form_id}/update-field-order/` - Update field order
  ```json
  {
    "field_orders": {
      "1": 0,
      "2": 1,
      "3": 2
    }
  }
  ```

### Employees (`/api/employees/`)

- **GET** `/api/employees/` - List employees
  - Query parameters:
    - `form`: Filter by form ID
    - `search`: Search in field values
    - `field_{label}`: Filter by specific field (e.g., `field_name=John`)

- **POST** `/api/employees/` - Create an employee
  ```json
  {
    "form": 1,
    "field_values": {
      "1": "John Doe",
      "2": "john@example.com",
      "3": "1990-01-01"
    }
  }
  ```

- **GET** `/api/employees/{id}/` - Get employee details
- **PUT** `/api/employees/{id}/` - Update employee (full update)
- **PATCH** `/api/employees/{id}/` - Partially update employee
  ```json
  {
    "field_values": {
      "1": "Updated Name Only"
    }
  }
  ```
- **DELETE** `/api/employees/{id}/` - Delete employee

## How Dynamic Forms Work

### Database Design

The system uses a normalized relational database design (no JSON fields):

1. **Form Model**: Stores form templates
   - `name`: Form name
   - `created_by`: User who created it
   - `created_at`: Creation timestamp

2. **FormField Model**: Stores field definitions
   - `form`: Foreign key to Form
   - `label`: Field label (e.g., "Full Name")
   - `field_type`: Type (text, number, date, password)
   - `required`: Boolean
   - `order`: Integer for ordering

3. **Employee Model**: Stores employee records
   - `form`: Foreign key to Form (which template was used)
   - `created_at`, `updated_at`: Timestamps

4. **EmployeeFieldValue Model**: Stores actual employee data
   - `employee`: Foreign key to Employee
   - `form_field`: Foreign key to FormField
   - `value`: Text value (stored as text, converted based on field_type)

### Workflow

1. Admin creates a form template with fields
2. When creating an employee, admin selects a form
3. Frontend dynamically renders input fields based on form fields
4. Employee data is stored as key-value pairs (EmployeeFieldValue)
5. Search/filter works by querying EmployeeFieldValue records

## Authentication

All API endpoints (except registration and login) require JWT authentication. Include the token in the Authorization header:

```
Authorization: Bearer <access_token>
```

Tokens are automatically managed by the frontend JavaScript:
- Stored in localStorage
- Added to all API requests
- Redirects to login if token expires

## Frontend Architecture

- **No JavaScript frameworks**: Pure vanilla JavaScript
- **AJAX-based**: All form submissions use `fetch` API
- **Token management**: Automatic JWT token handling
- **Responsive design**: Works on desktop and mobile

## Testing with Postman

A Postman collection is included (`Employee_Management_System.postman_collection.json`) with all API endpoints pre-configured. Import it into Postman to test the APIs.

**Features of the Postman Collection**:
- Pre-configured authentication with automatic token management
- Collection variables for `base_url`, `access_token`, `refresh_token`, `form_id`, and `employee_id`
- Automatic token extraction and storage after login/register
- All endpoints organized by category (Authentication, Forms, Form Fields, Employees)

**Using the Collection**:
1. Import `Employee_Management_System.postman_collection.json` into Postman
2. The collection uses Bearer token authentication by default
3. Start by calling "Login" or "Register" - tokens will be automatically saved
4. All subsequent requests will use the stored token automatically
5. Collection variables (`form_id`, `employee_id`) are automatically set when creating forms/employees

**Manual Token Setup** (if not using collection variables):
1. First call `/api/auth/login/` or `/api/auth/register/`
2. Copy the `access` token from the response
3. Set it in the Authorization header as `Bearer <token>`

## Development Notes

- The project uses Django's default User model for authentication
- All employee data is stored dynamically - no fixed schema
- Form fields can be reordered (order field) for drag-and-drop functionality
- Search works across all field values using case-insensitive matching





