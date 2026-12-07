# CampusDesk

College Complaint Management System. Students file and track campus complaints. Administrators review every case, place it in the correct category, update its status, and mark it resolved.

The interface is a React application. The API is Django REST Framework with JWT authentication. Records are stored in SQLite for local use.

## What each role can do

**Students**

- Register and sign in with a college email
- Submit a complaint with a category, title, and description
- Categories: Wi-Fi, Classroom, Laboratory, Electrical, Cleanliness, Hostel, Transport, Other
- View only the complaints they submitted
- Track status: Pending, In progress, Resolved
- See the submission date and any office note

**Administrators**

- View every complaint, with filters for status, category, and search
- Change a complaint’s category
- Update status and record an office note
- Mark a complaint as resolved
- Review the same records in Django admin at `/admin/`

Students cannot change status. Administrators cannot file a complaint through the student form. A student cannot open another student’s complaint.

## Project layout

```
college-cms/
  backend/          Django project (config, accounts, complaints)
  frontend/         React + Vite application
```

## Run it locally

Use two terminals from the `college-cms` folder.

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r backend/requirements.txt
cd backend
python manage.py migrate
python manage.py seed_demo
python manage.py runserver
```

```bash
cd frontend
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

The Vite dev server proxies `/api` to Django on port 8000.

## Demonstration accounts

Created by `python manage.py seed_demo`:

| Role | Email | Password |
| --- | --- | --- |
| Administrator | registrar@campusdesk.edu | Admin@12345 |
| Student | aisha.rahman@campusdesk.edu | Student@12345 |
| Student | rohan.mehta@campusdesk.edu | Student@12345 |

The administrator can also sign in to Django admin at [http://127.0.0.1:8000/admin/](http://127.0.0.1:8000/admin/).

## API

| Method | Path | Who |
| --- | --- | --- |
| POST | `/api/auth/register/` | Public, creates a student |
| POST | `/api/auth/login/` | Public, returns JWT access and refresh tokens |
| POST | `/api/auth/refresh/` | Public, exchanges a refresh token |
| GET | `/api/auth/me/` | Signed-in user |
| GET, POST | `/api/complaints/` | Students create and list their own. Administrators list all. |
| GET | `/api/complaints/{id}/` | Owner or administrator |
| PATCH | `/api/complaints/{id}/` | Administrator: `category`, `status`, `admin_notes` |
| GET | `/api/complaints/summary/` | Counts for the signed-in user’s visible complaints |

List filters: `status`, `category`, and `search`.

## Tests

```bash
cd backend
python manage.py test
```
