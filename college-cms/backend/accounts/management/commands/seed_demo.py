from datetime import timedelta

from django.core.management.base import BaseCommand
from django.utils import timezone

from accounts.models import User
from complaints.models import Complaint


STUDENTS = [
    {
        "email": "aisha.rahman@campusdesk.edu",
        "password": "Student@12345",
        "first_name": "Aisha",
        "last_name": "Rahman",
        "student_id": "STU-24018",
        "department": "Computer Science",
        "phone": "9876543210",
    },
    {
        "email": "rohan.mehta@campusdesk.edu",
        "password": "Student@12345",
        "first_name": "Rohan",
        "last_name": "Mehta",
        "student_id": "STU-24042",
        "department": "Electrical Engineering",
        "phone": "9876501234",
    },
]

COMPLAINTS = [
    {
        "email": "aisha.rahman@campusdesk.edu",
        "title": "Library Wi-Fi drops every afternoon",
        "description": (
            "The wireless network in the central library disconnects repeatedly "
            "between 2 pm and 5 pm. Students lose access to online journals mid-session. "
            "The problem has continued for the past week on the second-floor reading room."
        ),
        "category": Complaint.Category.WIFI,
        "status": Complaint.Status.IN_PROGRESS,
        "admin_notes": "Network team inspected the second-floor access point and will replace it this week.",
        "days_ago": 4,
    },
    {
        "email": "aisha.rahman@campusdesk.edu",
        "title": "Projector failure in CS Laboratory 2",
        "description": (
            "The ceiling projector in Computer Science Laboratory 2 does not power on. "
            "Practical sessions for the third-year batch are being moved to the seminar hall."
        ),
        "category": Complaint.Category.LABORATORY,
        "status": Complaint.Status.PENDING,
        "admin_notes": "",
        "days_ago": 1,
    },
    {
        "email": "aisha.rahman@campusdesk.edu",
        "title": "Water leakage near Hostel Block C",
        "description": (
            "Water leaks from the ceiling outside room C-214 whenever the overhead tank refills. "
            "The corridor floor stays wet through the evening and is difficult to walk on."
        ),
        "category": Complaint.Category.HOSTEL,
        "status": Complaint.Status.RESOLVED,
        "admin_notes": "Hostel maintenance replaced the damaged supply line on 28 September.",
        "days_ago": 12,
    },
    {
        "email": "rohan.mehta@campusdesk.edu",
        "title": "Route 4 bus leaves before the last class",
        "description": (
            "Campus bus route 4 departs the main gate at 4:10 pm, before the final laboratory "
            "session ends at 4:30 pm. Electrical engineering students on this route miss the bus daily."
        ),
        "category": Complaint.Category.TRANSPORT,
        "status": Complaint.Status.PENDING,
        "admin_notes": "",
        "days_ago": 2,
    },
    {
        "email": "rohan.mehta@campusdesk.edu",
        "title": "Flickering lights on the EE second floor",
        "description": (
            "Corridor lights outside Electrical Engineering classrooms 201 to 206 flicker "
            "continuously after 6 pm. Two tube lights near the stairwell are completely out."
        ),
        "category": Complaint.Category.ELECTRICAL,
        "status": Complaint.Status.IN_PROGRESS,
        "admin_notes": "Electrical maintenance has ordered replacement fittings.",
        "days_ago": 6,
    },
]


class Command(BaseCommand):
    help = "Create demonstration administrator, student, and complaint records."

    def handle(self, *args, **options):
        admin, created = User.objects.get_or_create(
            email="registrar@campusdesk.edu",
            defaults={
                "first_name": "Campus",
                "last_name": "Registrar",
                "role": User.Role.ADMIN,
                "is_staff": True,
                "is_superuser": True,
                "department": "Administration",
            },
        )
        if created:
            admin.set_password("Admin@12345")
            admin.save()
        else:
            admin.role = User.Role.ADMIN
            admin.is_staff = True
            admin.is_superuser = True
            admin.save()

        students = {}
        for item in STUDENTS:
            payload = dict(item)
            password = payload.pop("password")
            user, was_created = User.objects.get_or_create(
                email=payload["email"],
                defaults={**payload, "role": User.Role.STUDENT},
            )
            if was_created:
                user.set_password(password)
                user.save()
            students[user.email] = user

        now = timezone.now()
        for item in COMPLAINTS:
            student = students[item["email"]]
            complaint, was_created = Complaint.objects.get_or_create(
                student=student,
                title=item["title"],
                defaults={
                    "description": item["description"],
                    "category": item["category"],
                    "status": item["status"],
                    "admin_notes": item["admin_notes"],
                },
            )
            if was_created:
                submitted = now - timedelta(days=item["days_ago"])
                Complaint.objects.filter(pk=complaint.pk).update(
                    submitted_at=submitted,
                    updated_at=submitted + timedelta(hours=5),
                    in_progress_at=(
                        None
                        if item["status"] == Complaint.Status.PENDING
                        else submitted + timedelta(days=1)
                    ),
                    resolved_at=(
                        submitted + timedelta(days=4)
                        if item["status"] == Complaint.Status.RESOLVED
                        else None
                    ),
                )

        self.stdout.write(self.style.SUCCESS("Demonstration records are ready."))
        self.stdout.write("Administrator  registrar@campusdesk.edu  /  Admin@12345")
        self.stdout.write("Student         aisha.rahman@campusdesk.edu  /  Student@12345")
        self.stdout.write("Student         rohan.mehta@campusdesk.edu  /  Student@12345")
