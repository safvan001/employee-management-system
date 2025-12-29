from django.db import models
from forms_builder.models import Form, FormField


class Employee(models.Model):
    """
    Employee record that belongs to a specific form template.
    Employee data is stored dynamically via EmployeeFieldValue.
    """
    form = models.ForeignKey(Form, on_delete=models.CASCADE, related_name="employees")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ["-created_at"]
    
    def __str__(self):
        name_value = self.values.filter(form_field__label__icontains="name").first()
        if name_value:
            return f"Employee: {name_value.value}"
        return f"Employee #{self.id}"


class EmployeeFieldValue(models.Model):
    """
    Stores the actual value for a specific field of an employee.
    Uses key-value approach where key is the FormField and value is stored as text.
    """
    employee = models.ForeignKey(Employee, on_delete=models.CASCADE, related_name="values")
    form_field = models.ForeignKey(FormField, on_delete=models.CASCADE, related_name="employee_values")
    value = models.TextField(blank=True) 
    
    class Meta:
        unique_together = [["employee", "form_field"]]
    
    def __str__(self):
        return f"{self.employee} - {self.form_field.label}: {self.value}"
