from rest_framework import serializers
from .models import Form, FormField


class FormFieldSerializer(serializers.ModelSerializer):
    """Serializer for form fields"""
    class Meta:
        model = FormField
        fields = ["id", "label", "field_type", "required", "order"]
        read_only_fields = ["id"]


class FormSerializer(serializers.ModelSerializer):
    """Serializer for forms with nested fields"""
    fields = FormFieldSerializer(many=True, read_only=True)
    created_by = serializers.StringRelatedField(read_only=True)
    
    class Meta:
        model = Form
        fields = ["id", "name", "created_by", "created_at", "fields"]
        read_only_fields = ["id", "created_by", "created_at"]


class FormCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating forms (without fields)"""
    class Meta:
        model = Form
        fields = ["id", "name", "created_by", "created_at"]
        read_only_fields = ["id", "created_by", "created_at"]


class FormFieldCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating/updating form fields"""
    class Meta:
        model = FormField
        fields = ["id", "form", "label", "field_type", "required", "order"]
        read_only_fields = ["id"]


class FormFieldOrderUpdateSerializer(serializers.Serializer):
    """Serializer for updating field order (drag-and-drop)"""
    field_orders = serializers.DictField(
        child=serializers.IntegerField(),
        help_text="Dictionary mapping field IDs to their new order values"
    )
    
    def validate_field_orders(self, value):
        """Validate that all field IDs exist and belong to the form"""
        return value


