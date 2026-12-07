from django.db.models import Count
from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from accounts.permissions import IsStudent, IsStudentOrAdministrator

from .models import Complaint
from .serializers import ComplaintSerializer


class ComplaintViewSet(viewsets.ModelViewSet):
    serializer_class = ComplaintSerializer
    http_method_names = ["get", "post", "patch", "delete", "head", "options"]
    filterset_fields = ["status", "category"]
    search_fields = [
        "title",
        "description",
        "reference",
        "student__first_name",
        "student__last_name",
        "student__email",
        "student__student_id",
    ]
    ordering_fields = ["submitted_at", "updated_at", "status"]
    ordering = ["-submitted_at"]

    def get_queryset(self):
        queryset = Complaint.objects.select_related("student")
        if getattr(self.request.user, "role", None) != "admin":
            queryset = queryset.filter(student=self.request.user)
        return queryset

    def get_permissions(self):
        if self.action in ("create", "destroy"):
            return [IsStudent()]
        if self.action in ("update", "partial_update"):
            return [IsStudentOrAdministrator()]
        return super().get_permissions()

    def perform_create(self, serializer):
        serializer.save(student=self.request.user)

    @action(detail=False, methods=["get"])
    def summary(self, request):
        queryset = self.get_queryset()
        counts = {
            row["category"]: row["count"]
            for row in queryset.values("category").annotate(count=Count("id"))
        }
        status_counts = {
            row["status"]: row["count"]
            for row in queryset.values("status").annotate(count=Count("id"))
        }
        return Response(
            {
                "total": queryset.count(),
                "pending": status_counts.get(Complaint.Status.PENDING, 0),
                "in_progress": status_counts.get(Complaint.Status.IN_PROGRESS, 0),
                "resolved": status_counts.get(Complaint.Status.RESOLVED, 0),
                "by_category": [
                    {
                        "category": value,
                        "label": label,
                        "count": counts.get(value, 0),
                    }
                    for value, label in Complaint.Category.choices
                ],
            }
        )
