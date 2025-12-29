from rest_framework import generics, status
from rest_framework.decorators import api_view
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from django.db.models import Q
from .models import Employee, EmployeeFieldValue
from .serializers import EmployeeSerializer, EmployeeCreateUpdateSerializer
from forms_builder.models import FormField


class EmployeeListCreateView(generics.ListCreateAPIView):
    """
    API endpoint to list employees and create new employees.
    Supports search/filtering by dynamic field values.
    """
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        queryset = Employee.objects.all().select_related("form").prefetch_related("values__form_field")
        
        search_query = self.request.query_params.get("search", None)
        form_id = self.request.query_params.get("form", None)
        
        if form_id:
            queryset = queryset.filter(form_id=form_id)
        
        if search_query:
            matching_values = EmployeeFieldValue.objects.filter(
                value__icontains=search_query
            ).values_list("employee_id", flat=True)
            queryset = queryset.filter(id__in=matching_values)
        
        
        return queryset  
    
    def get_serializer_class(self):
        if self.request.method == "POST":
            return EmployeeCreateUpdateSerializer
        return EmployeeSerializer
    
    def create(self, request, *args, **kwargs):
        """Create employee and return response using EmployeeSerializer"""
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        employee = serializer.save()
        
        employee = Employee.objects.select_related("form").prefetch_related("values__form_field").get(id=employee.id)
    
        response_serializer = EmployeeSerializer(employee)
        headers = self.get_success_headers(response_serializer.data)
        return Response(response_serializer.data, status=status.HTTP_201_CREATED, headers=headers)


class EmployeeDetailView(generics.RetrieveUpdateDestroyAPIView):
    """
    API endpoint to retrieve, update, or delete an employee.
    """
    permission_classes = [IsAuthenticated]
    queryset = Employee.objects.all().select_related("form").prefetch_related("values__form_field")
    serializer_class = EmployeeSerializer
    
    def get_serializer_class(self):
        if self.request.method in ["PUT", "PATCH"]:
            return EmployeeCreateUpdateSerializer
        return EmployeeSerializer
    
    def update(self, request, *args, **kwargs):
        instance = self.get_object()
        serializer = EmployeeCreateUpdateSerializer(instance, data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        
        updated_instance = Employee.objects.select_related("form").prefetch_related("values__form_field").get(id=instance.id)
        response_serializer = EmployeeSerializer(updated_instance)
        return Response(response_serializer.data)
