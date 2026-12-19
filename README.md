# SmartTask

SmartTask is a full-stack personal task management application built with React, Node.js, Express, and MongoDB. It supports authenticated project and standalone task workflows, filtering, dashboards, and owner-level data isolation.

## Features

- User registration, login, logout, JWT authentication, and protected frontend routes
- Personal tasks and project-scoped tasks
- Task title, description, status, priority, due date, tags, search, filtering, and sorting
- Task CRUD, status updates, and completed-task tracking
- Dashboard totals, status statistics, completion percentage, overdue tasks, and recent work
- Project CRUD and project-level task statistics
- Zod request validation, centralized error handling, CORS, Helmet, rate limiting, and bcrypt password hashing
- Responsive React UI with Tailwind CSS, Bootstrap 5 styling support, and Lucide icons

## Technology Stack

| Area | Technology |
|---|---|
| Frontend | React 18, Vite, React Router, Axios, Tailwind CSS, Bootstrap 5, Lucide React |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas or local MongoDB, Mongoose |
| Security | JWT, bcryptjs, HTTP-only cookies, Helmet, CORS |
| Validation | Zod |
| Testing | Jest, Supertest, mongodb-memory-server, Vitest, React Testing Library |

## Architecture

The application uses separate React and Express applications:

- `client/` contains pages, layout components, API clients, authentication context, hooks, and tests.
- `server/` contains Express configuration, routes, controllers, Mongoose models, services, middleware, validators, and tests.

API requests use `/api/v1`. Authentication accepts an HTTP-only cookie or a Bearer JWT. Task queries are owner-scoped using the authenticated user's ID.

## Folder Structure

```text
SmartTask-MERN/
├── client/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── tests/
│   │   └── utils/
│   └── package.json
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/
│   │   └── validators/
│   └── tests/
├── .gitignore
└── README.md
```

## Database Models

### User

- `name`: required string, 2–60 characters
- `email`: required, normalized, unique email
- `password`: required, minimum 8 characters, bcrypt-hashed, excluded from JSON
- `role`: `user` or `admin`, default `user`
- timestamps

### Task

- `title`: required string, 2–150 characters
- `description`: optional string, maximum 2,000 characters
- `project`: optional Mongoose ObjectId reference to `Project`
- `createdBy`: required Mongoose ObjectId reference to `User`
- `assignee`: Mongoose ObjectId reference to `User`
- `status`: `todo`, `in_progress`, `in_review`, or `done`
- `priority`: `low`, `medium`, `high`, or `urgent`
- `dueDate`: optional Date
- `tags`: up to five strings
- `completedAt`: set when status becomes `done`
- timestamps

### Project

- `name`: required string, 2–100 characters
- `description`: optional string
- `status`: `active`, `on_hold`, `completed`, or `archived`
- `color`, `dueDate`, `owner`, and optional `members`
- timestamps

## API Overview

All routes below are prefixed by `/api/v1`.

| Method | Route | Authentication | Purpose |
|---|---|---|---|
| GET | `/health` | No | API and database readiness |
| POST | `/auth/register` | No | Register and issue JWT |
| POST | `/auth/login` | No | Login and issue JWT |
| POST | `/auth/logout` | Yes | Clear authentication cookie |
| GET | `/auth/me` | Yes | Get current user |
| PATCH | `/auth/me` | Yes | Update profile/password |
| GET | `/projects` | Yes | List accessible projects |
| POST | `/projects` | Yes | Create project |
| GET/PATCH/DELETE | `/projects/:id` | Yes | Read, update, or delete owned project |
| POST | `/projects/:projectId/tasks` | Yes | Create project task |
| GET | `/tasks` | Yes | List/search/filter/sort personal and project tasks |
| POST | `/tasks` | Yes | Create standalone personal task |
| GET/PATCH/DELETE | `/tasks/:id` | Yes | Read, update, or delete owned task |
| PATCH | `/tasks/:id/status` | Yes | Update task status |
| GET | `/dashboard/summary` | Yes | Dashboard and recent-work summary |

Task list query parameters include `search`, `status`, `priority`, `sortBy`, `order`, `projectId`, `overdue`, `page`, and `limit`.

## Installation

Prerequisites:

- Node.js 18 or newer
- npm
- MongoDB local instance or MongoDB Atlas

```powershell
cd D:\SmartTask-MERN
npm --prefix server install
npm --prefix client install
```

## Environment Configuration

Copy the examples to local environment files and replace placeholders:

```powershell
copy server\.env.example server\.env
copy client\.env.example client\.env
```

`server/.env`:

- `NODE_ENV=development`
- `PORT=5000`
- `MONGO_URI`: Your MongoDB connection URI (MongoDB Atlas or local MongoDB).
- `JWT_SECRET`: Set a secure random secret of at least 32 characters.
- `JWT_EXPIRES_IN=7d`
- `CLIENT_URL=http://localhost:5173`

`client/.env.example` supports `VITE_API_BASE_URL=/api/v1`. Local Vite development uses `/api` proxying to port 5000.

## Running the Application

Terminal 1:

```powershell
npm --prefix server run dev
```

Terminal 2:

```powershell
npm --prefix client run dev
```

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:5000`
- Health: `http://localhost:5000/api/v1/health`

Optional seed data:

```powershell
npm --prefix server run seed
```

## Testing

Backend:

```powershell
npm --prefix server test
```

Frontend:

```powershell
npm --prefix client test
npm --prefix client run build
```

Backend tests use mongodb-memory-server and cover authentication, authorization, projects, tasks, filtering, isolation, middleware, and utility behavior.

## Screenshots

No screenshots are included in this repository yet. Capture the login, dashboard, task list/modal, project list, and mobile sidebar before final submission if required.

## GitHub Readiness

- `.env` and nested environment files are ignored.
- `.env.example` files remain tracked.
- Do not commit MongoDB credentials or JWT secrets.
- `node_modules`, build output, coverage, and logs are ignored.
- Publishing or pushing is intentionally not performed.

## Known Limitations

- MongoDB Atlas credentials or a local MongoDB instance must be provided before live database startup.
- Bootstrap is loaded through a CDN in `client/index.html`; Internet access is required for that external stylesheet.
- Task assignment UI is not exposed as a multi-user collaboration feature; standalone and project tasks are assigned to the authenticated creator.
- The project member model is present, but full member invitation/management workflows are not included.
