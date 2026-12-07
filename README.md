# College-Complaint-Management-System-
The College Complaint Management System aims to provide a transparent, efficient, and user-friendly platform for managing student complaints and improving the quality of college services.
## Features

- Student registration and login
- Submit complaints online
- View and track complaint status
- Admin can manage and update complaints
- Maintain complaint records in a database
- Improve communication between students and college management

## Technologies Used

- Frontend: HTML, CSS, JavaScript
- Backend: Add your actual backend technology
- Database: Add your actual database technology

## Project Description

The College Complaint Management System is a web-based application designed to simplify the process of submitting and managing student complaints. It provides a common platform for students to report problems related to academics, infrastructure, hostel facilities, transportation, and other college activities.

Students can submit complaints and track their status online. The administrator can view complaints, assign them to the concerned department, and update their status. The system maintains complaint records in a database, making it easier to manage and retrieve information.

The main objective of this project is to improve transparency, reduce the time required to resolve complaints, and provide an efficient way to manage student grievances.

## Future Enhancements

- Email notifications for complaint updates
- Complaint priority management
- Feedback and rating system
- Complaint resolution reports

## Project Folder Structure

```text
college-cms/
├── Makefile              Shortcuts: install, backend, frontend, test, seed
├── backend/
│   ├── config/           Django settings, URLs, WSGI/ASGI
│   ├── accounts/         Custom User model, auth endpoints, permissions, seed_demo command
│   ├── complaints/       Complaint model, serializers, viewset, tests
│   ├── manage.py
│   └── requirements.txt
└── frontend/
    ├── src/
    │   ├── pages/        Login, Register, dashboards, complaint list/detail/form
    │   ├── components/   Shell, ComplaintTable, StatusTracker, StatusPill, etc.
    │   ├── api.js        Axios client
    │   └── auth.jsx      Auth context (login state, role handling)
    ├── public/campus/    Campus images
    ├── vite.config.js    Dev server on :5173, proxies /api to Django
    └── package.json

public/
└── campus/
    ├── campus-hall.jpg
    ├── hostel.jpg
    ├── lab.jpg
    ├── lecture.jpg
```
    ├── library.jpg
    ├── quad.jpg
    ├── students.jpg
    ├── tech.jpg
    └── walkway.jpg
