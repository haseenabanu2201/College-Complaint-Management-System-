from django.db import models
from django.utils import timezone

from accounts.models import User


class Complaint(models.Model):
    class Category(models.TextChoices):
        WIFI = "wifi", "Wi-Fi"
        CLASSROOM = "classroom", "Classroom"
        LABORATORY = "laboratory", "Laboratory"
        ELECTRICAL = "electrical", "Electrical"
        CLEANLINESS = "cleanliness", "Cleanliness"
        HOSTEL = "hostel", "Hostel"
        TRANSPORT = "transport", "Transport"
        OTHER = "other", "Other"

    class Status(models.TextChoices):
        PENDING = "pending", "Pending"
        IN_PROGRESS = "in_progress", "In Progress"
        RESOLVED = "resolved", "Resolved"

    reference = models.CharField(max_length=20, unique=True, null=True, blank=True)
    student = models.ForeignKey(
        User,
        on_delete=models.PROTECT,
        related_name="complaints",
    )
    title = models.CharField(max_length=160)
    description = models.TextField()
    category = models.CharField(max_length=20, choices=Category.choices)
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.PENDING,
    )
    admin_notes = models.TextField(blank=True)
    submitted_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    in_progress_at = models.DateTimeField(null=True, blank=True)
    resolved_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["-submitted_at"]
        indexes = [
            models.Index(fields=["status"]),
            models.Index(fields=["category"]),
            models.Index(fields=["-submitted_at"]),
        ]

    def save(self, *args, **kwargs):
        now = timezone.now()
        update_fields = kwargs.get("update_fields")
        if update_fields is not None:
            update_fields = set(update_fields)

        if self.status == self.Status.PENDING:
            self.in_progress_at = None
            self.resolved_at = None
        elif self.status == self.Status.IN_PROGRESS:
            if self.in_progress_at is None:
                self.in_progress_at = now
            self.resolved_at = None
        elif self.status == self.Status.RESOLVED:
            if self.in_progress_at is None:
                self.in_progress_at = now
            if self.resolved_at is None:
                self.resolved_at = now

        if update_fields is not None:
            update_fields.update({"status", "in_progress_at", "resolved_at"})
            if self.reference:
                update_fields.add("reference")
            kwargs["update_fields"] = list(update_fields)

        super().save(*args, **kwargs)

        if not self.reference:
            self.reference = f"CMS-{self.pk:05d}"
            super().save(update_fields=["reference"])

    def __str__(self):
        return f"{self.reference or 'Draft'} — {self.title}"
