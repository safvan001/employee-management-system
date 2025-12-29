from django.db import models
from django.contrib.auth.models import User


class Form(models.Model):
    """
    Dynamic form template created by admin/HR users.
    Each form can have multiple fields.
    """
    name = models.CharField(max_length=200)
    created_by = models.ForeignKey(User, on_delete=models.CASCADE, related_name="created_forms")
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ["-created_at"]
    
    def __str__(self):
        return self.name


class FormField(models.Model):
    """
    Field definition for a form.
    Each field has a type, label, and validation rules.
    """
    FIELD_TYPE_CHOICES = [
        ("text", "Text"),
        ("number", "Number"),
        ("date", "Date"),
        ("password", "Password"),
    ]
    
    form = models.ForeignKey(Form, on_delete=models.CASCADE, related_name="fields")
    label = models.CharField(max_length=200)
    field_type = models.CharField(max_length=20, choices=FIELD_TYPE_CHOICES, default="text")
    required = models.BooleanField(default=False)
    order = models.IntegerField(default=0) 
    
    class Meta:
        ordering = ["order", "id"]
        unique_together = [["form", "label"]] 
    
    def __str__(self):
        return f"{self.form.name} - {self.label}"
