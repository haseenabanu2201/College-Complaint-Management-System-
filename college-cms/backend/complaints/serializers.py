from rest_framework import serializers

from accounts.serializers import UserSerializer

from .models import Complaint


class ComplaintSerializer(serializers.ModelSerializer):
    student = UserSerializer(read_only=True)
    category_label = serializers.CharField(source="get_category_display", read_only=True)
    status_label = serializers.CharField(source="get_status_display", read_only=True)

    class Meta:
        model = Complaint
        fields = [
            "id",
            "reference",
            "title",
            "description",
            "category",
            "category_label",
            "status",
            "status_label",
            "admin_notes",
            "submitted_at",
            "updated_at",
            "in_progress_at",
            "resolved_at",
            "student",
        ]
        read_only_fields = [
            "id",
            "reference",
            "submitted_at",
            "updated_at",
            "in_progress_at",
            "resolved_at",
            "student",
        ]

    def validate_title(self, value):
        value = " ".join(value.split())
        if len(value) < 5:
            raise serializers.ValidationError("Title must be at least 5 characters.")
        return value

    def validate_description(self, value):
        value = value.strip()
        if len(value) < 20:
            raise serializers.ValidationError(
                "Describe the issue in at least 20 characters."
            )
        return value

    def validate_admin_notes(self, value):
        return value.strip()

    def create(self, validated_data):
        validated_data["status"] = Complaint.Status.PENDING
        validated_data["admin_notes"] = ""
        return super().create(validated_data)

    def update(self, instance, validated_data):
        user = self.context["request"].user
        if getattr(user, "role", None) == "admin":
            validated_data.pop("title", None)
            validated_data.pop("description", None)
        else:
            validated_data.pop("status", None)
            validated_data.pop("admin_notes", None)
        return super().update(instance, validated_data)
