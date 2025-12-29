from rest_framework import serializers
from .models import Employee, EmployeeFieldValue
from forms_builder.models import Form, FormField


class EmployeeFieldValueSerializer(serializers.ModelSerializer):
    """Serializer for employee field values"""
    form_field_id = serializers.IntegerField(source="form_field.id", read_only=True)
    form_field_label = serializers.CharField(source="form_field.label", read_only=True)
    form_field_type = serializers.CharField(source="form_field.field_type", read_only=True)
    
    class Meta:
        model = EmployeeFieldValue
        fields = ["id", "form_field_id", "form_field_label", "form_field_type", "value"]
        read_only_fields = ["id"]


class EmployeeSerializer(serializers.ModelSerializer):
    """Serializer for employees with their field values"""
    form_name = serializers.CharField(source="form.name", read_only=True)
    values = EmployeeFieldValueSerializer(many=True, read_only=True)
    
    class Meta:
        model = Employee
        fields = ["id", "form", "form_name", "created_at", "updated_at", "values"]
        read_only_fields = ["id", "created_at", "updated_at"]


class EmployeeCreateUpdateSerializer(serializers.Serializer):
    """Serializer for creating/updating employees with dynamic field values"""
    form = serializers.PrimaryKeyRelatedField(queryset=Form.objects.all())
    field_values = serializers.DictField(
        child=serializers.CharField(allow_blank=True),
        help_text="Dictionary mapping form_field_id to value"
    )
    
    def validate(self, attrs):
        form = attrs["form"]
        field_values = attrs["field_values"]
        
        # Get all fields for this form
        form_fields = FormField.objects.filter(form=form)
        field_ids = set(form_fields.values_list("id", flat=True))
        provided_ids = set(int(k) for k in field_values.keys())
        
        # Check for invalid field IDs
        invalid_ids = provided_ids - field_ids
        if invalid_ids:
            raise serializers.ValidationError({
                "field_values": f"Invalid form_field IDs: {invalid_ids}"
            })
        
        # Check required fields
        required_fields = form_fields.filter(required=True)
        missing_required = []
        for field in required_fields:
            if str(field.id) not in field_values or not field_values[str(field.id)].strip():
                missing_required.append(field.label)
        
        if missing_required:
            raise serializers.ValidationError({
                "field_values": f"Missing required fields: {', '.join(missing_required)}"
            })
        
        return attrs
    
    def create(self, validated_data):
        form = validated_data["form"]
        field_values = validated_data["field_values"]
        
        # Create employee
        employee = Employee.objects.create(form=form)
        
        # Create field values
        for field_id_str, value in field_values.items():
            field_id = int(field_id_str)
            form_field = FormField.objects.get(id=field_id, form=form)
            EmployeeFieldValue.objects.create(
                employee=employee,
                form_field=form_field,
                value=value
            )
        
        return employee
    
    def update(self, instance, validated_data):
        form = validated_data.get("form", instance.form)
        field_values = validated_data.get("field_values", {})
        
        # Update form if changed
        if form != instance.form:
            instance.form = form
            instance.save()
            # Delete old values
            instance.values.all().delete()
        
        # Update or create field values
        for field_id_str, value in field_values.items():
            field_id = int(field_id_str)
            form_field = FormField.objects.get(id=field_id, form=form)
            EmployeeFieldValue.objects.update_or_create(
                employee=instance,
                form_field=form_field,
                defaults={"value": value}
            )
        
        return instance


