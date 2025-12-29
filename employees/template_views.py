from django.shortcuts import render
from django.contrib.auth.decorators import login_required


@login_required
def dashboard(request):
    """Render dashboard page"""
    return render(request, "employees/dashboard.html")


@login_required
def form_builder(request):
    """Render form builder page"""
    return render(request, "forms_builder/form_builder.html")


@login_required
def employee_create(request):
    """Render employee create page"""
    return render(request, "employees/employee_create.html")


@login_required
def employee_list(request):
    """Render employee list page"""
    return render(request, "employees/employee_list.html")


@login_required
def employee_edit(request, employee_id):
    """Render employee edit page"""
    return render(request, "employees/employee_edit.html", {"employee_id": employee_id})
