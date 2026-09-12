# PMFlow — Technical Project Management (TPM) & Portfolio Dashboard

A modern, role-based project management platform designed to demonstrate both **full-stack engineering architecture** (React 18, TypeScript, Vite, Node.js, Express, Prisma, PostgreSQL/SQLite) and **practical Technical Project Management (TPM) competency** (Kanban delivery, 3×3 risk scoring, milestone gateway verification, and workload balance tracking).

![PMFlow Banner](https://images.unsplash.com/photo-1507925921958-8a62f3d1a50d?w=1200&auto=format&fit=crop&q=80)

---

## 🌟 Key Features & TPM Competencies

### 1. 📊 Executive Dashboard & Analytics
- **KPI Metrics**: Real-time rollups of active initiatives, sprint task completion, risk exposure, and overdue alerts.
- **Visual Analytics**: Interactive Recharts donut charts (task status breakdown) and progress velocity bar charts.
- **Audit Feed & Deadlines**: Live activity audit log and upcoming milestone/task deadline tickers.

### 2. 📁 Project Portfolio & Tabbed Delivery Hub (`/projects/:id`)
- **Scope & Governance**: Comprehensive project details with dates, manager assignment, and deliverable health.
- **Tabbed Interface**:
  - **Overview**: Executive summary, project goals, and high-level KPIs.
  - **Tasks (Kanban)**: Project-specific workflow board.
  - **Team**: Contributor roster with project-specific roles (Manager, Member, Viewer).
  - **Milestones**: Strategic gateways with deliverable verification sign-offs.
  - **Risks**: Dedicated project risk register.
  - **Issues**: Blocker resolution and bug tracking.
  - **Activity**: Granular project audit history.

### 3. 📋 Global & Project Kanban Board (`/tasks`)
- 4 Kanban columns: **To Do**, **In Progress**, **In Review**, **Done**.
- Instant status transitions, priority badges, assignee avatars, and task comment threads.
- Filter by project, priority, assignee, or keyword search.

### 4. 🛡️ 3×3 Risk Assessment Matrix & Issue Tracker (`/risks-issues`)
- **Interactive 3×3 Matrix**: Visual heatmap mapping **Probability** (Low/Medium/High) × **Impact** (Low/Medium/High) to derive automated **Risk Severity Scores**.
- **Issue Tracker**: Escalation management with priority flags, target resolution dates, and assignee routing.

### 5. 👥 Team Workload & Capacity Utilization (`/team`)
- Real-time workload capacity score (0–100%) indicating available vs. overloaded team members.
- Task distribution breakdown (In Flight, Completed, Overdue).

### 6. 📅 Project Schedule & Deadline Calendar (`/calendar`)
- Monthly/weekly calendar plotting milestone dates, task deadlines, and project delivery targets.

### 7. 📈 Executive Reporting (`/reports`)
- Executive portfolio progress rollups, velocity distributions, risk exposure charts, and printer-friendly export formats.

---

## 👥 Demo Personas & Role-Based Access Control (RBAC)

PMFlow features a **1-Click Demo Persona Switcher** on the login page and topbar to let recruiters and reviewers test different authorization perspectives instantly:

| Persona | Demo Email | Password | Role | Permissions |
|---|---|---|---|---|
| **Sarah Jenkins** | `sarah.pm@pmflow.dev` | `password123` | `PROJECT_MANAGER` | Create/edit projects, assign tasks, manage milestones, log risks, view reports |
| **Eleanor Vance** | `admin@pmflow.dev` | `password123` | `ADMIN` | Full workspace governance, user management, project & team CRUD |
| **Alex Rivera** | `alex.dev@pmflow.dev` | `password123` | `TEAM_MEMBER` | Assigned tasks, update task status, report issues, add comments |

---

## 🛠️ Technology Stack

- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, React Router v6, TanStack React Query, Recharts, React Hook Form, Zod, Lucide Icons.
- **Backend**: Node.js, Express, TypeScript, Prisma ORM, JWT Authentication, Bcrypt password hashing, Zod schema validation.
- **Database**: PostgreSQL / SQLite (zero-config SQLite for local dev; seamless switch to Supabase/Neon PostgreSQL).

---

## 🚀 Getting Started Locally

### Prerequisites
- Node.js 18+ and npm

### Installation & Run

1. **Clone the repository:**
   ```bash
   git clone https://github.com/your-username/PMFlow.git
   cd PMFlow
   ```

2. **Install dependencies:**
   ```bash
   npm install
   cd server && npm install
   cd ../client && npm install
   cd ..
   ```

3. **Initialize Database & Seed Realistic Sample Data:**
   ```bash
   cd server
   npx prisma db push
   npm run seed
   cd ..
   ```

4. **Start Development Servers (Server + Client):**
   ```bash
   # From root:
   npm run dev

   # Or run independently:
   # Terminal 1: npm run dev:server
   # Terminal 2: npm run dev:client
   ```

5. **Open in Browser:**
   - Frontend: `http://localhost:5173`
   - Backend API Health: `http://localhost:5000/health`
