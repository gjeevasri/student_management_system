# 🎓 EduTrack — Student Information & Result Management System

A full-stack web application for managing student records, exam results, and generating marksheets.

**Tech Stack:** HTML5 · Tailwind CSS · Vanilla JS · Node.js · Express.js · MySQL · JWT Auth

---

## 📸 Features

| Feature | Description |
|---|---|
| 🔐 JWT Authentication | Secure login for admin and student roles |
| 👨‍🎓 Student Management | Add, edit, search, filter, and delete students |
| 📚 Subject Management | Manage subjects by department and semester |
| 📊 Result Entry | Enter marks with subject/exam type/year filters |
| 📋 Marksheet Generator | Auto-calculates grade, percentage, pass/fail |
| 🏆 Topper Rankings | View top performers per department and semester |
| 🖨️ Print & PDF | Print-ready marksheet with PDF download |
| 📈 Dashboard | Stats, charts, and recent student activity |

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** v18 or higher
- **MySQL** 8.0 or higher
- **npm** v9 or higher

---

### 1. Database Setup

```sql
-- Connect to MySQL and run:
CREATE DATABASE student_result_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Then run the schema file:
```bash
mysql -u root -p student_result_db < schema.sql
```

This creates all tables AND inserts sample data including:
- 2 demo users (admin + student)  
- 10 students across 3 departments
- 19 subjects across departments/semesters
- Sample exam results

---

### 2. Backend Setup

```bash
cd backend
npm install
```

Configure your `.env` file:
```bash
# Edit backend/.env with your MySQL credentials
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=yourpassword
DB_NAME=student_result_db
DB_PORT=3306
JWT_SECRET=supersecretjwtkey_changeme_in_production_2024
PORT=5000
```

Start the server:
```bash
# Development (with auto-reload)
npm run dev

# Production
npm start
```

The API will be available at: **http://localhost:5000/api**

---

### 3. Frontend Setup

Open `frontend/index.html` in your browser.

**Options:**
- Open directly in browser (file://)
- Use VS Code **Live Server** extension (recommended)
- Use any static file server: `npx serve frontend/`

---

## 🔑 Demo Credentials

| Role | Username | Password |
|------|----------|----------|
| Admin | `admin` | `password` |
| Student | `student1` | `password` |

> ⚠️ Change these immediately in production!

---

## 📂 Project Structure

```
student-information-system/
├── schema.sql                  ← Full MySQL schema + seed data
├── .env.example                ← Environment variables template
├── README.md
│
├── backend/
│   ├── server.js               ← Express entry point
│   ├── package.json
│   ├── .env                    ← Your actual config (never commit!)
│   ├── config/
│   │   └── db.js               ← MySQL connection pool
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── studentController.js
│   │   ├── resultController.js
│   │   └── reportController.js
│   ├── middleware/
│   │   ├── authMiddleware.js   ← JWT verify + role guard
│   │   └── validateMiddleware.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── studentRoutes.js
│   │   ├── resultRoutes.js
│   │   └── reportRoutes.js
│   └── utils/
│       └── gradeCalculator.js  ← Grade & pass/fail logic
│
└── frontend/
    ├── index.html              ← Login page
    ├── dashboard.html          ← Admin dashboard
    ├── students.html           ← Student management
    ├── results.html            ← Result entry
    ├── report.html             ← Marksheet & reports
    ├── css/
    │   └── style.css           ← Custom CSS (animations, components)
    └── js/
        ├── utils.js            ← Shared utilities (API, toast, modal)
        ├── auth.js
        ├── students.js
        ├── results.js
        └── report.js
```

---

## 🌐 API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | Login, returns JWT |
| POST | `/api/auth/logout` | Logout |
| POST | `/api/auth/register` | Create user (admin only) |

### Students
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/students` | List all (supports ?search, ?department, ?semester) |
| GET | `/api/students/:id` | Get single student |
| POST | `/api/students` | Add student (admin only) |
| PUT | `/api/students/:id` | Update student (admin only) |
| DELETE | `/api/students/:id` | Delete student (admin only) |

### Subjects
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/results/subjects` | List subjects |
| POST | `/api/results/subjects` | Add subject |
| DELETE | `/api/results/subjects/:id` | Delete subject |

### Results
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/results/:studentId` | Get student results |
| POST | `/api/results` | Add result |
| PUT | `/api/results/:resultId` | Update result |
| DELETE | `/api/results/:resultId` | Delete result |

### Reports
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/reports/marksheet/:studentId` | Full marksheet |
| GET | `/api/reports/topper/:dept/:sem` | Top 5 students |
| GET | `/api/reports/summary` | Dashboard stats |

---

## 🎨 Grade Scale

| Grade | Description | Min % |
|-------|-------------|-------|
| O | Outstanding | ≥ 90% |
| A+ | Excellent | ≥ 80% |
| A | Very Good | ≥ 70% |
| B+ | Good | ≥ 60% |
| B | Above Average | ≥ 50% |
| C | Average (PASS) | ≥ 40% |
| F | Fail | < 40% |

A student passes a subject if they score ≥ 40% of max marks.  
Overall result is **PASS** only if all subjects are individually passed.

---

## 🔒 Security Features

- Passwords hashed with **bcryptjs** (saltRounds: 10)
- All routes protected with **JWT middleware**
- **Role-based access** — only admins can create/edit/delete
- Input validation with **express-validator**
- **Parameterized SQL queries** prevent SQL injection
- Sensitive credentials stored in **.env** (not committed)

---

## 🛠️ Development

```bash
# Install nodemon globally for development
npm install -g nodemon

# Run with auto-reload
cd backend && npm run dev
```

### Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `DB_HOST` | MySQL host | `localhost` |
| `DB_USER` | MySQL username | `root` |
| `DB_PASSWORD` | MySQL password | `yourpassword` |
| `DB_NAME` | Database name | `student_result_db` |
| `DB_PORT` | MySQL port | `3306` |
| `JWT_SECRET` | JWT signing key | Random 32+ char string |
| `PORT` | Server port | `5000` |

---

## 📝 License

MIT License — Free to use for educational purposes.

---

Built with ❤️ for educational institutions.
