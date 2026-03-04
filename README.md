# Asana Clone Full‑Stack Application

This repository contains a full-stack project management web app built with **React (Vite)** on the frontend and **Node/Express + MongoDB** on the backend. Features include JWT authentication, Kanban board, real-time updates via Socket.io, comments, and a clean Tailwind UI.

## 🗂 Folder structure

```
/Rsana
 ├─ backend
 │   ├─ config/db.js
 │   ├─ controllers/
 │   ├─ middlewares/auth.js
 │   ├─ models/
 │   ├─ routes/
 │   ├─ server.js
 │   ├─ package.json
 │   └─ .env.example
 └─ frontend
     ├─ src/
     │   ├─ components/
     │   ├─ context/
     │   ├─ hooks/
     │   ├─ pages/
     │   └─ utils/
     ├─ index.css
     ├─ package.json
     ├─ vite.config.js
     └─ tailwind.config.js
```

## 🔧 Backend setup

1. Navigate to `backend`:
   ```bash
   cd backend
   ```
2. Copy `.env.example` to `.env` and fill values (Mongo URI, JWT secret, client URL):
   ```bash
   cp .env.example .env
   ```
   > **Important:** the server now exits if `MONGO_URI` or `JWT_SECRET` are missing,
   so make sure the file contains valid strings before starting.
   `MONGO_URI` can point to your MongoDB Atlas cluster (e.g., `mongodb+srv://<user>:<pass>@cluster0.mongodb.net/rsana?...`).
3. Install backend dependencies:
   ```bash
   npm install
   ```
4. Move to frontend and install dependencies (includes `react-beautiful-dnd`):
   ```bash
   cd ../frontend
   npm install
   ```
4. Start the server (development):
   ```bash
   npm run dev
   ```
   The API will run on http://localhost:5000.

### 📝 API Routes

| Method | Endpoint           | Protected | Description                    |
|--------|--------------------|-----------|--------------------------------|
| POST   | `/api/auth/register` | No        | Register new user              |
| POST   | `/api/auth/login`    | No        | Login, returns JWT             |
| GET/POST| `/api/projects`     | Yes       | List/create projects           |
| GET/POST| `/api/tasks`        | Yes       | List/create tasks (query projectId) |
| PUT/DELETE| `/api/tasks/:id`  | Yes       | Update/delete task             |
| GET/POST| `/api/comments`     | Yes       | List/add comments (query taskId) |

## 💻 Frontend setup

1. Switch to the frontend folder:
   ```bash
   cd ../frontend
   ```
2. Install:
   ```bash
   npm install
   ```
3. Start development server:
   ```bash
   npm run dev
   ```
   App will run on http://localhost:3000 and proxy `/api` to the backend.

## 🚀 Features implemented

- JWT authentication (register/login/logout, protected routes, `/api/auth/profile` for session restore)
- Persistent auth: token stored in localStorage and user re‑loaded on refresh
- Role based system (admin/member) and user listing
- Dashboard layout with collapsible sidebar, navbar with project dropdown, search bar, notifications and profile avatar
- Project selector with ability to create projects on the fly
- Kanban style project board (`To Do` → `Done`) with drag‑and‑drop via `react-beautiful-dnd`
- Task cards show title, assigned user avatar, priority badge and due date
- Task modal with editable details (title, description, priority, due date, assignee), attachments, comment stream and file upload
- Comment mentions (`@username`) generate notifications
- Real‑time task updates, comments and notifications using Socket.io
- Notification dropdown showing unread count and messages
- API endpoints for tasks, comments, projects, notifications, user list
- File uploads handled with Multer and served from `/uploads`
- Clean Tailwind dashboard with shadows, rounded corners, responsive layout

## 🔗 Real‑time flow

Whenever a task is modified or a comment is added, the frontend emits a socket event (`task:update`, `comment:add`) and the backend broadcasts it to all connected clients. Components listen and update accordingly via context reducers.

## 🎯 Next steps / extensions

- Add drag‑and‑drop with `@dnd-kit` or `react-beautiful-dnd`
- File uploads via Multer
- Role‑based access control (admin/member)
- Project selection dropdown and search bar
- Notification system (mention, assigned, comment)
- Persist user profile images (upload to S3/Cloudinary)

Enjoy building on top of this skeleton — it’s a solid starting point that mirrors real‑world project architecture!
