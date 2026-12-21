# Smart Study Planner using the MERN Stack

A responsive study planning app for organizing study sessions, tracking completion, and seeing what is due today. It uses MongoDB, Express, React, and Node.js. Sessions and dashboard data are scoped to the signed-in user.

## Features

- Account registration with input validation and bcrypt password hashing
- JWT login, protected routes, and logout
- Create, view, edit, delete, and complete/pause study sessions
- Today's schedule, reminders due today, past pending sessions, and today's completed sessions
- Today's completed-versus-total session progress and completed-minute summary
- Responsive student-friendly interface

## Technologies

- MongoDB and Mongoose
- Node.js and Express.js
- React.js, React Router, and Fetch API
- JWT and bcrypt
- CSS

## Installation

Requirements: Node.js 20.19 or newer and npm, plus a running MongoDB instance (local or hosted).

1. Copy `server/.env.example` to `server/.env` and set `MONGODB_URI`, `JWT_SECRET`, and `CLIENT_URL`. Use a long, unique random value for `JWT_SECRET`.
2. Copy `client/.env.example` to `client/.env`. Set `VITE_API_URL` if the backend API is not at `http://localhost:5000/api`.
3. In a terminal, install and start the backend:

   ```powershell
   cd server
   npm install
   npm run dev
   ```

4. In a second terminal, install and start the frontend:

   ```powershell
   cd client
   npm install
   npm run dev
   ```

5. Open the Vite URL shown in the frontend terminal (normally `http://localhost:5173`) and register an account.

For a production frontend bundle, run `npm run build` in `client`. Start the API with `npm start` in `server`.

## Environment variables

### `server/.env`

| Variable | Description |
| --- | --- |
| `PORT` | API port (optional; defaults to `5000`) |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Private signing secret for authentication tokens |
| `CLIENT_URL` | Allowed frontend origin for CORS |

### `client/.env`

| Variable | Description |
| --- | --- |
| `VITE_API_URL` | Backend API base URL, normally `http://localhost:5000/api` |

Do not commit `.env` files or expose `JWT_SECRET` to the frontend.

## API endpoints

All endpoints use the `/api` prefix. Protected endpoints require `Authorization: Bearer <token>`.

| Method | Endpoint | Auth | Purpose |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | No | Register with `name`, `email`, and `password` |
| `POST` | `/api/auth/login` | No | Log in with `email` and `password` |
| `GET` | `/api/auth/me` | Yes | Get the current account |
| `GET` | `/api/dashboard` | Yes | Get today's sessions, due/overdue items, and totals |
| `POST` | `/api/study-sessions` | Yes | Create a session |
| `GET` | `/api/study-sessions` | Yes | List the current user's sessions |
| `GET` | `/api/study-sessions/:id` | Yes | Get one of the current user's sessions |
| `PUT` | `/api/study-sessions/:id` | Yes | Update a session |
| `PATCH` | `/api/study-sessions/:id/status` | Yes | Set status to `Pending` or `Completed` |
| `DELETE` | `/api/study-sessions/:id` | Yes | Delete a session |

Study session fields are `subject`, `topic`, `studyDate` (`YYYY-MM-DD`), `duration` (positive whole minutes), `reminderTime` (`HH:mm`), and `status` (`Pending` or `Completed`; defaults to `Pending`).

## AI-assisted development

The following prompts were used while building and checking the project:

1. "Build a Smart Study Planner using the MERN Stack with registration, login, protected study-session CRUD, reminders, and a daily progress dashboard."
   - Checked the generated features against the project requirements and verified user-scoped database queries.
2. "Compare this MERN project with the requirement document and identify what is incomplete."
   - Compared the dashboard implementation and found that its progress cards showed all-time totals instead of today's progress.
3. "Update the dashboard to show today's completed sessions versus total sessions and completed minutes."
   - Verified the frontend production build and checked the dashboard API response against today's session data.

## Postman API checks

Import `postman/Smart-Study-Planner.postman_collection.json` into Postman and run the collection in order. It creates a uniquely named test account and exercises registration, login, authentication, dashboard, and study-session CRUD. The collection uses the local API by default; change `baseUrl` for a deployed API.

## Screenshots

- Login: `screenshots/01-login.png`
- Add session: `screenshots/02-add-session.png`
- Daily progress: `screenshots/03-dashboard-progress.png`
- Edit session: `screenshots/04-edit-session.png`
- Due and overdue reminders: `screenshots/05-reminders.png`

## Submission checklist

- [x] Push the `client` and `server` folders to a public GitHub repository.
- [ ] Deploy the API and frontend, and configure MongoDB Atlas and production environment variables.
- [ ] Run the Postman collection and save the test results.
- [x] Add 4–6 screenshots of the login, dashboard, add-session form, and progress summary.
- [ ] Create a dedicated demo account for reviewers and share its credentials securely with the submission.

## Local demo recording

Deployment was intentionally skipped; this recording is included instead: [Watch the demo](demo/smart-study-planner-local-demo.webm).
