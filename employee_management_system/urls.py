"""
URL configuration for employee_management_system project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/5.1/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""

from django.contrib import admin
from django.urls import path, include
from django.views.generic import RedirectView
from accounts.template_views import login_page, register_page, change_password_page
from employees.template_views import dashboard, form_builder, employee_create, employee_list, employee_edit

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/auth/", include("accounts.urls")),
    path("api/", include("forms_builder.urls")),
    path("api/", include("employees.urls")),
    # Frontend pages
    path("login/", login_page, name="login"),
    path("register/", register_page, name="register"),
    path("change-password/", change_password_page, name="change-password"),
    path("dashboard/", dashboard, name="dashboard"),
    path("forms/", form_builder, name="form-builder"),
    path("employees/create/", employee_create, name="employee-create"),
    path("employees/<int:employee_id>/edit/", employee_edit, name="employee-edit"),
    path("employees/", employee_list, name="employee-list"),
    path("", RedirectView.as_view(url="dashboard/", permanent=False)),
]
