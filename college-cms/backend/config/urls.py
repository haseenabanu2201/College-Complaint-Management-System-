from django.contrib import admin
from django.urls import include, path

admin.site.site_header = "CampusDesk administration"
admin.site.site_title = "CampusDesk"
admin.site.index_title = "Complaint records"

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/auth/", include("accounts.urls")),
    path("api/", include("complaints.urls")),
]
