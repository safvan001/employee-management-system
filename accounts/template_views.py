from django.shortcuts import render, redirect
from django.contrib.auth.decorators import login_required


def login_page(request):
    """Render login page"""
    if request.user.is_authenticated:
        return redirect("dashboard")
    return render(request, "accounts/login.html")


def register_page(request):
    """Render registration page"""
    if request.user.is_authenticated:
        return redirect("dashboard")
    return render(request, "accounts/register.html")


@login_required
def change_password_page(request):
    """Render change password page"""
    return render(request, "accounts/change_password.html")


