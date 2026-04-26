# Placement Portal Application (PPA)

A full-stack campus placement management system built with Flask, VueJS, SQLite, Redis and Celery.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend API | Flask (Python) |
| Frontend UI | VueJS 3 (CDN) + Bootstrap 5 |
| Database | SQLite (via SQLAlchemy ORM) |
| Cache / Broker | Redis |
| Background Jobs | Celery + Celery Beat |
| Auth | Flask-JWT-Extended (JWT tokens) |
| Email | Flask-Mail (SMTP) |

---

## Folder Structure

```
placement_portal/
├── backend/
│   ├── app.py               # Flask app factory + admin seed
│   ├── config.py            # All configuration
│   ├── extensions.py        # db, jwt, cache, mail, celery
│   ├── models.py            # SQLAlchemy models
│   ├── requirements.txt
│   ├── uploads/             # Uploaded resumes (auto-created)
│   ├── routes/
│   │   ├── auth.py          # /api/auth/*
│   │   ├── admin.py         # /api/admin/*
│   │   ├── company.py       # /api/company/*
│   │   ├── student.py       # /api/student/*
│   │   └── drives.py        # /api/drives/*
│   └── tasks/
│       ├── reminders.py     # Daily deadline reminders
│       ├── report.py        # Monthly HTML report
│       └── export.py        # Async CSV export
└── frontend/
    └── src/
        ├── index.html           # Jinja2 entry point
        ├── app.js               # Vue Router setup + guards
        └── components/
            ├── shared/
            │   ├── store.js     # Reactive auth state
            │   ├── api.js       # Axios API calls
            │   └── Layout.js    # Sidebar + layout shell
            ├── auth/
            │   ├── Login.js
            │   ├── RegisterStudent.js
            │   └── RegisterCompany.js
            ├── admin/
            │   ├── AdminDashboard.js
            │   ├── AdminCompanies.js
            │   ├── AdminStudents.js
            │   ├── AdminDrives.js
            │   └── AdminApplications.js
            ├── company/
            │   ├── CompanyDashboard.js
            │   ├── CompanyDrives.js
            │   ├── CompanyApplications.js
            │   └── CompanyProfile.js
            └── student/
                ├── StudentDashboard.js
                ├── StudentDrives.js
                ├── StudentApplications.js
                └── StudentProfile.js
```

---

## Prerequisites

- Python 3.9+
- Redis server running on localhost:6379
- (Optional) SMTP credentials for email features

### Install Redis
- **Mac:** `brew install redis && brew services start redis`
- **Ubuntu/Debian:** `sudo apt install redis-server && sudo systemctl start redis`

---

## Quick Start

```bash
# 1. Run setup
chmod +x setup.sh
./setup.sh

# 2. Configure environment (optional — edit backend/config.py)
#    Set MAIL_USERNAME, MAIL_PASSWORD, GOOGLE_CHAT_WEBHOOK

# 3. Terminal 1 — Start Flask
cd backend
source venv/bin/activate
python app.py

# 4. Terminal 2 — Start Celery Worker
cd backend
source venv/bin/activate
celery -A app.celery worker --loglevel=info

# 5. Terminal 3 — Start Celery Beat (scheduled tasks)
cd backend
source venv/bin/activate
celery -A app.celery beat --loglevel=info
```

Open **http://localhost:5000**

---

## Default Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@placement.com | Admin@1234 |

---

## API Endpoints

### Auth  `/api/auth`
| Method | Path | Description |
|--------|------|-------------|
| POST | /register/student | Student registration |
| POST | /register/company | Company registration |
| POST | /login | Login (all roles) |
| GET | /me | Get current user |
| PUT | /change-password | Update password |

### Admin  `/api/admin`
| Method | Path | Description |
|--------|------|-------------|
| GET | /dashboard | Stats overview |
| GET | /companies | List all companies |
| PUT | /companies/:id/approve | Approve/reject company |
| PUT | /companies/:id/blacklist | Blacklist company |
| GET | /students | List all students |
| PUT | /students/:id/blacklist | Blacklist student |
| GET | /drives | List all drives |
| PUT | /drives/:id/approve | Approve/reject drive |
| GET | /applications | All applications |
| GET | /stats/monthly | Monthly stats |

### Company  `/api/company`
| Method | Path | Description |
|--------|------|-------------|
| GET/PUT | /profile | Company profile |
| GET | /dashboard | Company dashboard |
| POST | /drives | Create drive |
| GET | /drives | List drives |
| PUT | /drives/:id | Update drive |
| PUT | /drives/:id/close | Close drive |
| GET | /drives/:id/applications | View applicants |
| PUT | /applications/:id/status | Update status |

### Student  `/api/student`
| Method | Path | Description |
|--------|------|-------------|
| GET/PUT | /profile | Student profile |
| POST | /resume | Upload resume |
| GET | /dashboard | Dashboard + drives |
| GET | /drives | Browse drives |
| POST | /drives/:id/apply | Apply to drive |
| GET | /applications | My applications |
| GET | /applications/export | Trigger CSV export |
| GET | /history | Placement history |

---

## Database Models (ER Summary)

```
User (id, email, password_hash, role, is_active, is_blacklisted)
  |-- CompanyProfile (id, user_id FK, company_name, approval_status, ...)
  |     |-- PlacementDrive (id, company_id FK, job_title, status, ...)
  |           |-- Application (id, student_id FK, drive_id FK, status, ...)
  |-- StudentProfile (id, user_id FK, full_name, cgpa, branch, year, ...)
        |-- Application (same table, student_id FK)
```

---

## Background Jobs

| Job | Trigger | Description |
|-----|---------|-------------|
| Daily Reminders | Every 24h (Celery Beat) | Emails students about upcoming deadlines |
| Monthly Report | Every 30 days (Celery Beat) | HTML report to admin email |
| CSV Export | User-triggered (async) | Exports student's application history, emails CSV |

---

## Caching

Redis cache applied on:
- `GET /api/drives/` — approved drives list (5 min TTL)
- `GET /api/admin/dashboard` — admin stats (5 min TTL)
Cache invalidated when drives are approved/rejected/closed.

---

## Environment Variables

Set in `backend/config.py` or as env variables:

```
SECRET_KEY            Flask secret key
JWT_SECRET_KEY        JWT signing key
REDIS_URL             redis://localhost:6379/0
MAIL_SERVER           smtp.gmail.com
MAIL_PORT             587
MAIL_USERNAME         your@gmail.com
MAIL_PASSWORD         your app password
ADMIN_EMAIL           admin@placement.com
ADMIN_PASSWORD        Admin@1234
GOOGLE_CHAT_WEBHOOK   (optional) Google Chat webhook URL
```

---

## Notes

- Admin is pre-seeded on first run — no registration needed.
- Company users can only log in after admin approval.
- Students cannot apply to the same drive twice (DB-level unique constraint).
- Eligibility is validated server-side before allowing application.
- All DB tables are created programmatically via SQLAlchemy `db.create_all()`.
