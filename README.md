# Mini CRM — Client Lead Management System

A full-stack Client Relationship Management system built to help businesses capture, track, and convert leads. Designed with a professional UI, secure authentication, and a complete analytics dashboard.

---

## About The Project

Most businesses struggle to keep track of potential clients coming from their website, referrals, or social media. This CRM solves that by giving admins a single dashboard to:

- See all incoming leads in one place
- Track where each lead came from
- Follow up with notes and scheduled reminders
- Move leads through a sales pipeline
- Analyze conversion rates and lead sources over time

Built entirely from scratch — no CRM framework used. Every feature was implemented manually including authentication, database design, REST API, and UI.



## Features

### Core
- Secure admin login with JWT authentication and bcrypt password hashing
- Add leads with name, email, message and lead source
- View all leads in a clean expandable card layout
- Update lead status across a 3-stage pipeline — New, Contacted, Converted
- Add and save private notes per lead
- Delete leads with confirmation prompt

### Pipeline & Follow-ups
- Set follow-up dates per lead
- Automatic overdue detection — leads past their follow-up date are flagged red
- Due today alerts shown on lead cards and in the sidebar
- Clear follow-up dates with one click

### Dashboard & Analytics
- Welcome banner showing new leads, overdue count and due today count
- Conversion rate with animated progress bar
- Pipeline breakdown with per-stage progress bars
- Lead source pie chart — shows which channels bring the most leads
- Follow-up summary showing overdue, due today and upcoming counts
- Sidebar pipeline counts — click any to filter instantly

### Search & Filter
- Real-time search by name or email
- Filter leads by status from dropdown or sidebar

### UI & UX
- Dark and light mode toggle
- Sidebar navigation with lead count badges
- Auto-generated avatar with initials and unique color per lead
- Status badges with Lucide React icons
- Source badges — website, referral, social media, email campaign, other
- Quick status dots on each card for instant status changes
- Time ago display — shows "2 days ago" instead of raw dates
- Designed empty states with helpful messages
- Form validation with inline error messages
- Collapsible lead cards for a clean interface

---

## Tech Stack

| Layer | Technology | Purpose |
|---|---|---|
| Frontend | React.js | UI framework |
| Styling | Tailwind CSS | Utility-first CSS |
| Icons | Lucide React | Icon library |
| Charts | Recharts | Data visualization |
| Backend | Node.js | Runtime environment |
| Framework | Express.js | REST API server |
| Database | MySQL | Data storage |
| Auth | JWT (jsonwebtoken) | Token-based authentication |
| Security | bcryptjs | Password hashing |
| Dev Tool | nodemon | Auto-restart on file change |
| Config | dotenv | Environment variable management |

---

## Architecture
FUTURE_FS_01/
├── backend/
│   ├── server.js           # Express server and all API routes
│   ├── .env                # Environment variables (not committed)
│   ├── .env.example        # Template for environment variables
│   ├── .gitignore          # Excludes node_modules and .env
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── App.js          # Auth state and routing
│   │   ├── Dashboard.jsx   # Main CRM dashboard
│   │   └── Login.jsx       # Login page
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   └── package.json
│
└── README.md

---

## Database Schema

### leads table

| Column | Type | Description |
|---|---|---|
| id | INT AUTO_INCREMENT | Primary key |
| name | VARCHAR(100) | Lead full name |
| email | VARCHAR(100) | Lead email address |
| message | TEXT | Initial message from lead |
| status | VARCHAR(50) | new / contacted / converted |
| notes | TEXT | Private admin notes |
| source | VARCHAR(100) | website / referral / social / email / other |
| followup_date | DATE | Scheduled follow-up date |
| created_at | TIMESTAMP | Auto-set on creation |

### users table

| Column | Type | Description |
|---|---|---|
| id | INT AUTO_INCREMENT | Primary key |
| username | VARCHAR(100) | Admin username |
| password | VARCHAR(255) | Bcrypt hashed password |

---

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | /register | Create a new admin user |
| POST | /login | Authenticate and receive JWT token |
| GET | /leads | Fetch all leads ordered by date |
| POST | /leads | Add a new lead |
| PUT | /leads/:id | Update lead status |
| PUT | /leads/:id/notes | Save notes for a lead |
| PUT | /leads/:id/followup | Save follow-up date for a lead |
| DELETE | /leads/:id | Delete a lead |

---

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v18+
- [MySQL](https://www.mysql.com/) v8+
- [Git](https://git-scm.com/)

---

### 1. Clone the repository

```bash
git clone https://github.com/Noluthando-2018/FUTURE_FS_01.git
cd FUTURE_FS_01
```

---

### 2. Set up the database

Open MySQL Workbench and run:

```sql
CREATE DATABASE crm_db;
USE crm_db;

CREATE TABLE leads (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100),
  email VARCHAR(100),
  message TEXT,
  status VARCHAR(50) DEFAULT 'new',
  notes TEXT,
  source VARCHAR(100) DEFAULT 'website',
  followup_date DATE DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(100),
  password VARCHAR(255)
);
```

---

### 3. Set up the backend

```bash
cd backend
npm install
```

Create a `.env` file in the `backend` folder:
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=crm_db
JWT_SECRET=your_secret_key_here

Start the backend:

```bash
npx nodemon server.js
```

---

### 4. Set up the frontend

```bash
cd frontend
npm install
npm start
```

Opens at `http://localhost:3000`

---

### 5. Create your admin account

Run once in PowerShell:

```powershell
Invoke-WebRequest -Uri "http://localhost:5000/register" -Method POST -ContentType "application/json" -Body '{"username":"admin","password":"yourpassword"}'
```

---

## Security

- Passwords hashed with **bcryptjs** — plain text never stored
- **JWT tokens** expire after 24 hours
- `.env` excluded from version control via `.gitignore`
- All sensitive config loaded from environment variables
- `.env.example` provided as a safe template

---

## What I Learned

- Designing and building a REST API from scratch with Node.js and Express
- Connecting a backend to MySQL using mysql2
- Implementing JWT authentication with bcrypt password hashing
- Managing environment variables securely with dotenv
- Building a React application with useState and useEffect hooks
- Styling a professional UI with Tailwind CSS
- Data visualization with Recharts (pie chart, progress bars)
- Using Lucide React for a consistent icon system
- Debugging real-world issues — CORS, MySQL auth errors, Windows permissions

---

## Future Improvements

- Email notifications when a follow-up date is due
- Multiple admin users with role-based access
- Export leads to CSV
- Kanban board drag-and-drop view

---

## Author

**Noluthando Vutomi Sekhula**
- GitHub: [@Noluthando-2018](https://github.com/Noluthando-2018)
- LinkedIn: [linkedin.com/in/noluthando-sekhula](https://linkedin.com/in/noluthando-sekhula)
- Email: noluthandosekhula63@gmail.com

---

## License

This project is open source and available under the [MIT License](LICENSE).
