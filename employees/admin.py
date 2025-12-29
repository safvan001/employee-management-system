from django.contrib import admin
from .models import Employee, EmployeeFieldValue


class EmployeeFieldValueInline(admin.TabularInline):
    model = EmployeeFieldValue
    extra = 0


@admin.register(Employee)
class EmployeeAdmin(admin.ModelAdmin):
    list_display = ["id", "form", "created_at"]
    list_filter = ["form", "created_at"]
    inlines = [EmployeeFieldValueInline]


@admin.register(EmployeeFieldValue)
class EmployeeFieldValueAdmin(admin.ModelAdmin):
    list_display = ["employee", "form_field", "value"]
    list_filter = ["form_field__form", "form_field__field_type"]
    search_fields = ["value", "form_field__label"]
