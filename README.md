# Kimai MERN Edition

A modern, reengineered version of the legacy Kimai v1 time-tracking application, built with the MERN stack (MongoDB, Express, React, Node.js).

## Project Structure
- `/backend`: Express.js REST API with MVC architecture and Mongoose ODM.
- `/frontend`: React + Vite single-page application with Tailwind CSS and Zustand state management.

## Setup Instructions

### 1. Backend Setup
```bash
cd backend
npm install

# Copy environment variables
cp .env.example .env
# Make sure your MongoDB instance is running locally at mongodb://localhost:27017

# Seed the default admin user
node seeder.js

# Start backend server (runs on port 5000)
npm run dev
```

### 2. Frontend Setup
```bash
cd frontend
npm install

# Start Vite dev server (runs on port 5173)
npm run dev
```

## Default Login
- **Email:** `admin@kimai.local`
- **Password:** `admin123`

## Features Reengineered from Kimai v1
1. **Authentication:** Replaced legacy cookie-based sessions and MD5 hashing with modern JWT Bearer tokens and bcrypt.
2. **MVC Architecture:** Replaced the procedural `processor.php` switch-cases with strict Express MVC (Models, Controllers, Routes).
3. **Database:** Migrated from raw MySQL queries to MongoDB + Mongoose ODM for NoSQL flexibility.
4. **Time Tracking:** Reengineered the `startRecord`/`stopRecord` AJAX logic into a real-time React timer and REST endpoints.
5. **Dashboard:** Built a dynamic React dashboard using Recharts, replacing server-rendered PHP tables.
