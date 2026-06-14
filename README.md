# Academic ERP Module

A production-grade college ERP web application that manages the academic lifecycle — from student enrollment and assignment management to grading, attendance tracking, and institutional analytics.

## Tech Stack

- **Frontend:** React 19 + Vite + Tailwind CSS v4 + React Router 6
- **Backend:** Node.js + Express
- **Database:** MongoDB
- **Infrastructure:** Local Development

## Quick Start

### Prerequisites
- Node.js 20+
- MongoDB

### Manual Setup
```bash
# Backend (Server)
cd server
npm install
npm run dev

# Frontend
cd frontend
npm install
npm run dev
```

## Default Admin Account
- Email: `admin@cimdr.ac.in`
- Password: `admin123`

## Project Structure
```
eduportal/
├── server/      # Node.js/Express REST API
└── frontend/    # React SPA
```

## Roles
| Role | Access |
|------|--------|
| **Student** | View assignments, submit work, check grades/attendance, request document |
| **Faculty** | Create assignments, grade, mark attendance, upload materials |
| **Admin** | Manage users, courses, subjects, analytics, grievances,document approve |
