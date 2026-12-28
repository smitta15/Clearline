# Clearline – Digital Student Clearance Portal

**Clearline** is a digital student clearance management platform designed to simplify and automate the traditional No-Dues clearance process in educational institutions.

It replaces time-consuming paperwork and manual department approvals with a centralized, transparent, and secure digital workflow. Students can submit clearance requests, track approval progress, and obtain digitally generated clearance certificates.

---

## 🚀 Features

### 👨‍🎓 Student Workspace
- Student registration and secure login.
- Manage and update student profile information.
- Submit digital No-Dues clearance requests.
- Track clearance progress in real time.
- View department-wise approval status.
- Receive notifications about clearance updates.
- Download digitally generated clearance certificates.

### 🏢 Department Staff Workspace
- Dedicated dashboards for department staff.
- View and manage student clearance requests.
- Approve or reject clearance requests.
- Provide mandatory reasons for rejected requests.
- Track pending and completed approvals.

### 🛡️ Admin Workspace
- Centralized clearance management.
- Manage student and department workflows.
- Monitor clearance request activities.
- Access audit logs for important system events.
- Track overall clearance progress.

### 📄 Digital Certificate Generation
- Generate downloadable PDF clearance certificates.
- QR code integration for certificate verification.
- Public certificate verification functionality.
- Secure certificate validation.

### 🔄 Automated Clearance Workflow
- Parallel clearance processing across multiple departments.
- Library, Hostel, Sports, and Accounts department approvals.
- Centralized request tracking.
- Transparent approval and rejection status.

---

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| React 19 | Frontend development |
| TypeScript | Type-safe development |
| Vite | Development server and build tool |
| Tailwind CSS | UI styling |
| React Router | Client-side navigation |
| Supabase | Authentication and database services |
| PostgreSQL | Relational database |
| jsPDF | PDF certificate generation |
| QRCode | QR code generation |

---

## 🏛️ Departments

Clearline supports clearance processing across four departments:

1. **Library** – Library dues and pending book verification.
2. **Hostel** – Hostel-related clearance.
3. **Sports** – Sports equipment and department clearance.
4. **Accounts** – Financial dues and payment clearance.

Each department independently reviews and updates its clearance decision.

---

## ⚙️ Installation and Setup

### Prerequisites

Make sure you have installed:

- Node.js 20.19+ or 22.12+
- npm
- Git
- A Supabase account

### 1. Clone the Repository

```bash
git clone https://github.com/smitta15/Clearline.git
```

### 2. Navigate to the Project

```bash
cd Clearline
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file in the project root directory.

Add your Supabase credentials:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

Replace the placeholder values with your actual Supabase project credentials.

### 5. Start the Development Server

```bash
npm run dev
```

Open the local development URL displayed in your terminal.

### 6. Build for Production

```bash
npm run build
```

---

## 🗄️ Database and Authentication

Clearline uses Supabase for authentication, PostgreSQL database management, and secure access control.

The application supports:

- Supabase authentication and session management.
- Role-based access for students, department staff, and administrators.
- Row Level Security (RLS) policies
