# HostelCare — Grievance Management System

A complete frontend for hostel grievance management built with **React 19 + TypeScript + Tailwind CSS v4 + Vite**.

---

## 🚀 Getting Started

### 1. Install dependencies
```bash
npm install
```

### 2. Start development server
```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

---

## 🔑 Demo Credentials

| Role    | Email                  | Password   |
|---------|------------------------|------------|
| Admin   | admin@hostel.edu       | admin123   |
| Student | student@hostel.edu     | student123 |

---

## 📋 Features

### Admin Panel
- **Dashboard** — Stats overview, complaint status bar, recent complaints, category breakdown, quick actions
- **Students** — Full CRUD (add, view detail, edit, delete), search, filter by status
- **Complaints** — View all complaints, filter by status/category/search, update status (pending → in_progress → completed/rejected), add admin notes
- **Reports** — Analytics by status, category, block, and priority with visual bar charts
- **Settings** — Profile update, password change, notification preferences

### Student Portal
- **Home** — Personalized greeting, complaint stats, recent complaints, quick actions
- **My Complaints** — List view with status tabs (All / Pending / In Progress / Completed / Rejected), category filter, search, complaint detail modal
- **File Complaint** — Category picker (10 categories), priority selection, form validation, success screen
- **Contact Us** — Contact info cards, message form, FAQ accordion
- **Profile** — Student details view, change password

---

## 🗂 Project Structure

```
src/
├── components/
│   ├── admin/        AdminLayout.tsx (sidebar nav)
│   ├── student/      StudentLayout.tsx (top navbar)
│   └── shared/       ProtectedRoute.tsx
├── context/          AuthContext.tsx
├── data/             mockData.ts (in-memory store)
├── pages/
│   ├── admin/        Dashboard, Students, Complaints, Reports, Settings
│   └── student/      Home, Complaints, FileComplaint, Contact, Profile
├── types/            index.ts
├── utils/            helpers.ts
├── App.tsx           Router
├── main.tsx          Entry
└── index.css         Tailwind v4 + custom animations
```

---

## 🎨 Tech Stack

- **React 19** with TypeScript
- **Tailwind CSS v4** (via `@tailwindcss/postcss`)
- **React Router v6** with nested routes & protected routes
- **React Toastify** for notifications
- **Font Awesome 6** for icons
- **Syne + DM Sans** fonts (Google Fonts)
- **Vite** for dev & build

---

## 📦 Build for Production

```bash
npm run build
```

Output is in the `dist/` folder.

---

## 🔧 Complaint Categories

Maintenance · Food & Mess · Security · Cleanliness · Wi-Fi · Electricity · Water Supply · Roommate Issue · Staff Behavior · Other

## 📊 Complaint Statuses

Pending → In Progress → Completed / Rejected
