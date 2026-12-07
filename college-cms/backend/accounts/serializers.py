import re

from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

from .models import User


class UserSerializer(serializers.ModelSerializer):
    full_name = serializers.CharField(read_only=True)

    class Meta:
        model = User
        fields = [
            "id",
            "full_name",
            "email",
            "role",
            "student_id",
            "department",
            "phone",
        ]


class RegisterSerializer(serializers.ModelSerializer):
    full_name = serializers.CharField(max_length=120)
    password = serializers.CharField(write_only=True, trim_whitespace=False)
    student_id = serializers.CharField(max_length=32)
    department = serializers.CharField(max_length=120)
    phone = serializers.CharField(required=False, allow_blank=True, max_length=20)

    class Meta:
        model = User
        fields = [
            "full_name",
            "email",
            "password",
            "student_id",
            "department",
            "phone",
        ]

    def validate_full_name(self, value):
        value = " ".join(value.split())
        if len(value) < 3:
            raise serializers.ValidationError("Enter your full name.")
        return value

    def validate_email(self, value):
        return value.strip().lower()

    def validate_student_id(self, value):
        value = value.strip().upper()
        if not re.fullmatch(r"[A-Z0-9-]{4,20}", value):
            raise serializers.ValidationError(
                "Use 4–20 letters, numbers, or hyphens."
            )
        return value

    def validate_department(self, value):
        value = value.strip()
        if not value:
            raise serializers.ValidationError("Select a department.")
        return value

    def validate_phone(self, value):
        value = value.strip()
        if value and not re.fullmatch(r"[0-9+\- ]{8,20}", value):
            raise serializers.ValidationError("Enter a valid phone number.")
        return value

    def validate_password(self, value):
        validate_password(value)
        return value

    def create(self, validated_data):
        full_name = validated_data.pop("full_name")
        password = validated_data.pop("password")
        email = validated_data.pop("email")
        parts = full_name.split(" ", 1)
        return User.objects.create_user(
            email,
            password,
            first_name=parts[0],
            last_name=parts[1] if len(parts) > 1 else "",
            role=User.Role.STUDENT,
            **validated_data,
        )


class EmailTokenObtainPairSerializer(TokenObtainPairSerializer):
    def validate(self, attrs):
        if "email" in attrs:
            attrs["email"] = attrs["email"].strip().lower()
        data = super().validate(attrs)
        data["user"] = UserSerializer(self.user).data
        return data
