from django.contrib import admin

from .models import Complaint


@admin.register(Complaint)
class ComplaintAdmin(admin.ModelAdmin):
    list_display = (
        "reference",
        "title",
        "student",
        "category",
        "status",
        "submitted_at",
        "resolved_at",
    )
    list_filter = ("status", "category", "submitted_at")
    search_fields = (
        "reference",
        "title",
        "description",
        "student__email",
        "student__first_name",
        "student__last_name",
        "student__student_id",
    )
    autocomplete_fields = ("student",)
    readonly_fields = (
        "reference",
        "submitted_at",
        "updated_at",
        "in_progress_at",
        "resolved_at",
    )
    date_hierarchy = "submitted_at"
    fieldsets = (
        (
            "Complaint",
            {"fields": ("reference", "student", "title", "description", "category")},
        ),
        (
            "Progress",
            {
                "fields": (
                    "status",
                    "admin_notes",
                    "submitted_at",
                    "in_progress_at",
                    "resolved_at",
                    "updated_at",
                )
            },
        ),
    )
