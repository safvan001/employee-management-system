from django.urls import path
from .views import RegisterView, login_view, ProfileView, change_password_view, logout_view

app_name = "accounts"

urlpatterns = [
    path("register/", RegisterView.as_view(), name="register"),
    path("login/", login_view, name="login"),
    path("logout/", logout_view, name="logout"),
    path("profile/", ProfileView.as_view(), name="profile"),
    path("change-password/", change_password_view, name="change-password"),
]


