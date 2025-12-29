from django.urls import path
from .views import (
    FormListCreateView,
    FormDetailView,
    FormFieldListCreateView,
    FormFieldDetailView,
)

app_name = "forms_builder"

urlpatterns = [
    path("forms/", FormListCreateView.as_view(), name="form-list-create"),
    path("forms/<int:pk>/", FormDetailView.as_view(), name="form-detail"),
    path("forms/<int:form_id>/fields/", FormFieldListCreateView.as_view(), name="form-field-list-create"),
    path("forms/<int:form_id>/fields/<int:pk>/", FormFieldDetailView.as_view(), name="form-field-detail"),
]


