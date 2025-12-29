from django.shortcuts import get_object_or_404
from rest_framework import generics, status
from rest_framework.decorators import api_view
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from .models import Form, FormField
from .serializers import (
    FormSerializer,
    FormCreateSerializer,
    FormFieldSerializer,
    FormFieldCreateSerializer
)


class FormListCreateView(generics.ListCreateAPIView):
    """
    API endpoint to list all forms and create new forms.
    """
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        return Form.objects.all().prefetch_related("fields")
    
    def get_serializer_class(self):
        if self.request.method == "POST":
            return FormCreateSerializer
        return FormSerializer
    
    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)


class FormDetailView(generics.RetrieveUpdateDestroyAPIView):
    """
    API endpoint to retrieve, update, or delete a form.
    """
    permission_classes = [IsAuthenticated]
    queryset = Form.objects.all().prefetch_related("fields")
    serializer_class = FormSerializer


class FormFieldListCreateView(generics.ListCreateAPIView):
    """
    API endpoint to list fields of a form and add new fields.
    """
    permission_classes = [IsAuthenticated]
    serializer_class = FormFieldSerializer
    
    def get_queryset(self):
        form_id = self.kwargs["form_id"]
        return FormField.objects.filter(form_id=form_id)
    
    def perform_create(self, serializer):
        form_id = self.kwargs["form_id"]
        form = get_object_or_404(Form, id=form_id)
        serializer.save(form=form)


class FormFieldDetailView(generics.RetrieveUpdateDestroyAPIView):
    """
    API endpoint to retrieve, update, or delete a form field.
    """
    permission_classes = [IsAuthenticated]
    serializer_class = FormFieldSerializer
    
    def get_queryset(self):
        form_id = self.kwargs["form_id"]
        return FormField.objects.filter(form_id=form_id)
