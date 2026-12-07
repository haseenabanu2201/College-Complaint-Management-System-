from rest_framework.permissions import BasePermission

from .models import User


class IsAdministrator(BasePermission):
    message = "Only administrators can perform this action."

    def has_permission(self, request, view):
        user = request.user
        return bool(user and user.is_authenticated and user.role == User.Role.ADMIN)


class IsStudent(BasePermission):
    message = "Only students can submit complaints."

    def has_permission(self, request, view):
        user = request.user
        return bool(user and user.is_authenticated and user.role == User.Role.STUDENT)


class IsStudentOrAdministrator(BasePermission):
    message = "Sign in as a student or an administrator."

    def has_permission(self, request, view):
        user = request.user
        return bool(
            user
            and user.is_authenticated
            and user.role in (User.Role.STUDENT, User.Role.ADMIN)
        )
