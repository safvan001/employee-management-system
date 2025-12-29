from django.contrib import admin
from .models import Form, FormField


@admin.register(Form)
class FormAdmin(admin.ModelAdmin):
    list_display = ["name", "created_by", "created_at", "field_count"]
    list_filter = ["created_at"]
    search_fields = ["name"]
    
    def field_count(self, obj):
        return obj.fields.count()
    field_count.short_description = "Fields"


@admin.register(FormField)
class FormFieldAdmin(admin.ModelAdmin):
    list_display = ["form", "label", "field_type", "required", "order"]
    list_filter = ["field_type", "required", "form"]
    search_fields = ["label", "form__name"]
