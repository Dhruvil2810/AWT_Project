# LifeTract App

LifeTract is a local SaaS-style productivity tracker that helps you track daily activities. It supports checkbox habits, duration-based activities, weekly stats, charts, and an admin panel for user and login management.

## Features
- User authentication with JWT and secure cookies
- Create and manage activities (checkbox or duration)
- Weekly logs with progress visualization
- Dashboard with KPI cards and charts
- Profile management and password reset
- Admin panel for users, logs, and system stats

## Tech Stack
- Next.js (App Router)
- React, TypeScript
- MongoDB + Mongoose
- Tailwind CSS
- Recharts
- Zod validation

## Getting Started

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment variables
Create a `.env.local` file in the project root:
```bash
MONGO_URI=mongodb://localhost:27017/lifetrack_db
JWT_SECRET=your_long_random_secret
```

### 3. Run the development server
```bash
npm run dev
```

Open `http://localhost:3000` in your browser.

## Scripts
```bash
npm run dev
npm run build
npm run start
npm run lint
```

## Project Structure (Highlights)
- `src/app` - Pages, layouts, and API routes
- `src/components` - Reusable UI components
- `src/lib` - Auth helpers, DB connection, utilities
- `src/models` - Mongoose models

## Key API Routes
- `POST /api/auth/login` - Login
- `POST /api/auth/register` - Register
- `POST /api/auth/logout` - Logout
- `POST /api/auth/reset-password` - Password reset
- `GET /api/activities` - List activities
- `POST /api/activities` - Create activity
- `DELETE /api/activities/:id` - Delete activity
- `GET /api/logs?weekStart=YYYY-MM-DD` - Weekly logs
- `POST /api/logs` - Create/update log
- `GET /api/admin/*` - Admin-only endpoints

## Admin Access
Admin users can view system stats, manage users, and audit login logs from `/admin/*`.

## Screenshots
Add your screenshots to `screenshots/` and reference them below.

![Dashboard (1)](screenshots/dashboard1.png)
![Dashboard (2)](screenshots/dashboard2.png)
![Activities (1)](screenshots/activity1.png)
![Activities (2)](screenshots/activity2.png)
![Activity Log](screenshots/activitylog1.png)
![Profile](screenshots/profile1.png)
![Admin (1)](screenshots/admin1.png)
![Admin (2)](screenshots/admin2.png)
![Users (1)](screenshots/users1.png)
![Users (2)](screenshots/users2.png)

## GitHub Deployment Prompt (Exact Commands)
Run these commands from the project root to push to your GitHub repo:
```bash
git init
git add .
git commit -m "Initial commit: LifeTract app"
git branch -M main
git remote add origin https://github.com/Dhruvil2810/AWT_Project.git
git push -u origin main
```

If the remote already exists, replace the remote line with:
```bash
git remote set-url origin https://github.com/Dhruvil2810/AWT_Project.git
```
