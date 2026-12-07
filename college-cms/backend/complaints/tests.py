from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from accounts.models import User
from complaints.models import Complaint


class ComplaintApiTests(APITestCase):
    def setUp(self):
        self.student = User.objects.create_user(
            "student@example.com",
            "Student@12345",
            first_name="Aisha",
            last_name="Rahman",
            role=User.Role.STUDENT,
            student_id="STU1001",
            department="Computer Science",
        )
        self.other = User.objects.create_user(
            "other@example.com",
            "Student@12345",
            first_name="Rohan",
            last_name="Mehta",
            role=User.Role.STUDENT,
            student_id="STU1002",
            department="Electrical Engineering",
        )
        self.admin = User.objects.create_user(
            "admin@example.com",
            "Admin@12345",
            first_name="Campus",
            last_name="Registrar",
            role=User.Role.ADMIN,
            is_staff=True,
        )

    def login(self, email, password):
        response = self.client.post(
            "/api/auth/login/",
            {"email": email, "password": password},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {response.data['access']}")
        return response

    def test_student_can_register_and_file_a_complaint(self):
        response = self.client.post(
            "/api/auth/register/",
            {
                "full_name": "Neha Iyer",
                "email": "neha.iyer@example.com",
                "password": "Student@12345",
                "student_id": "stu-2044",
                "department": "Mechanical Engineering",
                "phone": "9988776655",
            },
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data["role"], "student")
        self.assertEqual(response.data["student_id"], "STU-2044")

        self.login("neha.iyer@example.com", "Student@12345")
        created = self.client.post(
            "/api/complaints/",
            {
                "title": "Unclean corridor in the science block",
                "description": "The science block corridor has not been cleaned for three days and bins are overflowing.",
                "category": "cleanliness",
                "status": "resolved",
            },
            format="json",
        )
        self.assertEqual(created.status_code, status.HTTP_201_CREATED)
        self.assertEqual(created.data["status"], Complaint.Status.PENDING)
        self.assertTrue(created.data["reference"].startswith("CMS-"))
        self.assertIsNotNone(created.data["submitted_at"])
        self.assertEqual(created.data["category_label"], "Cleanliness")

    def test_students_only_see_their_own_complaints(self):
        self.login("student@example.com", "Student@12345")
        created = self.client.post(
            "/api/complaints/",
            {
                "title": "Classroom fans are not working",
                "description": "Ceiling fans in classroom 104 of the main block do not start during afternoon lectures.",
                "category": "classroom",
            },
            format="json",
        )
        complaint_id = created.data["id"]

        self.login("other@example.com", "Student@12345")
        listing = self.client.get("/api/complaints/")
        self.assertEqual(listing.status_code, status.HTTP_200_OK)
        self.assertEqual(listing.data, [])
        hidden = self.client.get(f"/api/complaints/{complaint_id}/")
        self.assertEqual(hidden.status_code, status.HTTP_404_NOT_FOUND)

        summary = self.client.get("/api/complaints/summary/")
        self.assertEqual(summary.data["total"], 0)

    def test_student_can_edit_and_cannot_change_status(self):
        self.login("student@example.com", "Student@12345")
        created = self.client.post(
            "/api/complaints/",
            {
                "title": "Hostel reading room lights",
                "description": "Three tube lights in the hostel reading room have been out since Monday evening.",
                "category": "hostel",
            },
            format="json",
        )
        response = self.client.patch(
            f"/api/complaints/{created.data['id']}/",
            {
                "status": "resolved",
                "category": "electrical",
                "title": "Hostel reading room lights out",
                "description": "Three tube lights in the hostel reading room have been out since Monday evening.",
                "admin_notes": "Student should not write this.",
            },
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["status"], Complaint.Status.PENDING)
        self.assertEqual(response.data["category"], "electrical")
        self.assertEqual(response.data["title"], "Hostel reading room lights out")
        self.assertEqual(response.data["admin_notes"], "")

    def test_student_can_delete_own_complaint_only(self):
        self.login("student@example.com", "Student@12345")
        created = self.client.post(
            "/api/complaints/",
            {
                "title": "Classroom fans are not working",
                "description": "Ceiling fans in classroom 104 of the main block do not start during afternoon lectures.",
                "category": "classroom",
            },
            format="json",
        )
        complaint_id = created.data["id"]

        self.login("other@example.com", "Student@12345")
        hidden = self.client.delete(f"/api/complaints/{complaint_id}/")
        self.assertEqual(hidden.status_code, status.HTTP_404_NOT_FOUND)

        self.login("admin@example.com", "Admin@12345")
        blocked = self.client.delete(f"/api/complaints/{complaint_id}/")
        self.assertEqual(blocked.status_code, status.HTTP_403_FORBIDDEN)

        self.login("student@example.com", "Student@12345")
        deleted = self.client.delete(f"/api/complaints/{complaint_id}/")
        self.assertEqual(deleted.status_code, status.HTTP_204_NO_CONTENT)
        self.assertFalse(Complaint.objects.filter(pk=complaint_id).exists())

    def test_admin_can_recategorize_and_resolve(self):
        self.login("student@example.com", "Student@12345")
        created = self.client.post(
            "/api/complaints/",
            {
                "title": "Loose switchboard near the canteen",
                "description": "The switchboard outside the canteen is loose and sparks when the corridor lights are turned on.",
                "category": "other",
            },
            format="json",
        )
        complaint_id = created.data["id"]

        self.login("admin@example.com", "Admin@12345")
        listing = self.client.get("/api/complaints/")
        self.assertEqual(len(listing.data), 1)

        updated = self.client.patch(
            f"/api/complaints/{complaint_id}/",
            {
                "category": "electrical",
                "status": "in_progress",
                "admin_notes": "Assigned to the campus electrician.",
            },
            format="json",
        )
        self.assertEqual(updated.status_code, status.HTTP_200_OK)
        self.assertEqual(updated.data["category"], "electrical")
        self.assertEqual(updated.data["status"], "in_progress")
        self.assertIsNotNone(updated.data["in_progress_at"])
        self.assertIsNone(updated.data["resolved_at"])

        resolved = self.client.patch(
            f"/api/complaints/{complaint_id}/",
            {"status": "resolved"},
            format="json",
        )
        self.assertEqual(resolved.status_code, status.HTTP_200_OK)
        self.assertEqual(resolved.data["status"], "resolved")
        self.assertIsNotNone(resolved.data["resolved_at"])
        self.assertEqual(resolved.data["admin_notes"], "Assigned to the campus electrician.")

        summary = self.client.get("/api/complaints/summary/")
        self.assertEqual(summary.data["resolved"], 1)
        self.assertEqual(summary.data["total"], 1)

    def test_admin_cannot_file_a_student_complaint(self):
        self.login("admin@example.com", "Admin@12345")
        response = self.client.post(
            "/api/complaints/",
            {
                "title": "Office printer jam",
                "description": "This request should be rejected because administrators do not file student complaints.",
                "category": "other",
            },
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
        self.assertFalse(Complaint.objects.exists())

    def test_auth_routes_are_wired(self):
        self.assertTrue(reverse("auth-login"))
        self.assertTrue(reverse("complaint-summary"))
