# Angular SPA + Node TypeScript Dummy API

## Tech Stack
- Frontend: Angular 12 (TypeScript, Reactive Forms, Router, HTTP Interceptor)
- Backend: Node.js + Express + TypeScript
- Persistence: Pluggable repository layer
  - Local JSON file (`backend/data/db.json`) for offline demo
  - MongoDB (Atlas/local) via environment switch for cloud-ready persistence

## Architecture Highlights
- Frontend modules organized by `core` and `features`
- Backend uses repository pattern (`LocalJsonRepository` and `MongoRepository`)
- Same API contract regardless of storage engine
- Persistence mode controlled by env var: `PERSISTENCE_MODE=local|mongo`

## Features Implemented
- Login page with `User ID`, `Password`, `Role` (`General User`, `Admin`)
- Dummy login API with role validation
- Logged-in dashboard showing:
  - user details
  - record list in table format
- Role-based data visibility:
  - General user gets limited records
  - Admin gets all records
- Admin page to manage users in DB (list/create/delete)
- Configurable API delay (`?delay=`) to demonstrate async behavior on app load
- Modularized services (`AuthService`, `UserService`, `AdminService`) and guards/interceptor

## Demo Credentials
- General: `Issac / Pass@123` (Role: General User)
- General: `sam / Pass@123` (Role: General User)
- Admin: `admin / Admin@123` (Role: Admin)

## Backend Configuration
Create `backend/.env` from `backend/.env.example`.

### Local JSON Mode (default)
```env
PERSISTENCE_MODE=local
PORT=3000
```

### MongoDB Mode (cloud-ready)
```env
PERSISTENCE_MODE=mongo
PORT=3000
MONGO_URI=mongodb+srv://<username>:<password>@<cluster-url>/?retryWrites=true&w=majority
MONGO_DB_NAME=spa_demo
```

When Mongo mode is enabled, backend reads/writes users and records from Mongo collections:
- `users`
- `records`

## Mongo Seed Script
Load existing demo data (`backend/data/db.json`) into MongoDB:

```powershell
cd backend
npm.cmd run seed:mongo
```

Reset Mongo collections and reseed:

```powershell
cd backend
npm.cmd run seed:mongo:reset
```

## Run Backend
```powershell
cd backend
npm.cmd install
npm.cmd run dev
```
API runs at `http://localhost:3000`.

## Run Frontend
Angular 12 on modern Node versions needs OpenSSL legacy flag.

```powershell
cd frontend
npm.cmd install
$env:NODE_OPTIONS='--openssl-legacy-provider'
npm.cmd start
```
UI runs at `http://localhost:4200`.
