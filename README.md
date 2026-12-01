# Employee Management System

A web application for managing employee profiles, departments, leave requests, and compensation. The project is split into a React frontend and an Express/MongoDB API.

## Features

- Role-aware administrator and employee workspaces
- Employee and department management
- Leave requests and administrator review
- Employee compensation overview, calculated from each employee profile
- Salary payment records and per-employee payment history
- Dashboard workforce and compensation summaries
- JWT-protected API routes and employee profile image uploads

## Technology

- Frontend: React 18, Vite, React Router, Tailwind CSS, and `react-data-table-component`
- Backend: Node.js, Express 5, Mongoose, MongoDB, and JSON Web Tokens

## Project layout

```text
EMS/
├── frontend/       React application
└── server/         Express API, MongoDB models, and uploads
```

## Prerequisites

- Node.js 20.19 or newer (or Node.js 22.12 or newer)
- npm
- A MongoDB database, local or hosted

## Local setup

### 1. Configure and start the API

In PowerShell, from the project folder:

```powershell
cd server
npm install
```

Create `server/.env` with your local database connection and a strong, private JWT signing key:

```dotenv
PORT=3000
MONGODB_URL=mongodb://127.0.0.1:27017/ems
JWT_KEY=replace_with_a_long_random_secret
```

Use your MongoDB connection string in place of the local example if you use a hosted database. Keep `.env` private and do not commit real credentials.

Start the API:

```powershell
npm start
```

The API connects to MongoDB before listening on the configured port. The frontend currently calls the API at `http://localhost:3000`, so use port `3000` for local development unless you also update the frontend API URLs.

#### Initial administrator account

The backend includes a development seed command:

```powershell
npm run seed:admin
```

The seed script creates or resets the administrator account defined in `server/userSeed.js`. Review and secure that script before running it, and do not use its development credentials in production.

### 2. Start the frontend

Open a second PowerShell terminal from the project folder:

```powershell
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`). Sign in with an administrator account to manage the workspace. Employee accounts are created by an administrator through the employee form.

## Application workflows

- **Employee compensation** shows the salary stored on each employee profile. Its total and average are calculated from the current employee records, so adding, editing, or deleting an employee affects these figures when the page reloads.
- **Salary payment records** are separate historical payment entries with basic salary, allowances, deductions, and a pay date. They are available through the salary-history views; they are not automatically created when an employee profile is added.
- Deleting an employee also deletes that employee's salary payment records and leave requests.
- Uploaded employee images are served from `server/public/uploads`.

## API overview

All routes below require a bearer token except `POST /api/auth/login`. The API returns JSON.

| Area | Routes |
| --- | --- |
| Authentication | `POST /api/auth/login`, `GET /api/auth/verify` |
| Dashboard | `GET /api/dashboard/summary` |
| Departments | `GET /api/department`, `POST /api/department/add`, `GET /api/department/:id`, `PUT /api/department/:id`, `DELETE /api/department/:id` |
| Employees | `GET /api/employee`, `POST /api/employee/add`, `GET /api/employee/:id`, `PUT /api/employee/:id`, `DELETE /api/employee/:id`, `GET /api/employee/department/:id` |
| Salary | `GET /api/salary`, `POST /api/salary/add`, `GET /api/salary/:id/:role` |
| Leave | `GET /api/leave`, `POST /api/leave/add`, `GET /api/leave/detail/:id`, `GET /api/leave/:id/:role`, `PUT /api/leave/:id` |
| Settings | `PUT /api/setting/change-password` |

Send protected requests with:

```http
Authorization: Bearer <token>
```

## Development commands

Run these from the relevant folder:

| Folder | Command | Purpose |
| --- | --- | --- |
| `frontend` | `npm run dev` | Start the Vite development server |
| `frontend` | `npm run lint` | Run ESLint |
| `frontend` | `npm run build` | Create the production frontend build in `frontend/dist` |
| `frontend` | `npm run preview` | Preview the production build |
| `server` | `npm start` | Start the API with Nodemon and `server/.env` |
| `server` | `npm run seed:admin` | Run the development administrator seed |

## Troubleshooting

- **MongoDB connection fails:** check that MongoDB is running and `MONGODB_URL` is correct.
- **Login or API requests fail:** verify the API is running on port `3000`, confirm the frontend is using that port, and sign in again if the token has expired.
- **No employee appears in compensation:** confirm the employee was saved successfully and has a salary value; reload the Compensation page to fetch the latest employee records.
- **Employee images do not load:** confirm the image exists under `server/public/uploads` and that the API server is running.
