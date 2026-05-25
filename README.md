# AI Resume Analyzer & ATS Checker

A full-stack web application that enables users to upload resume PDFs, paste job descriptions, and receive an ATS compatibility analysis.

## Features

- User registration and login with JWT authentication
- Secure password hashing
- Resume PDF upload and text extraction
- ATS score calculation with skill matching and keyword detection
- Dashboard with history, analysis details, and statistics
- Responsive, modern frontend with dark mode
- SQLite database integration

## Folder structure

- `src/`: NestJS backend source
- `public/`: frontend static HTML, CSS, JS assets
- `uploads/`: uploaded resume files
- `dist/`: compiled TypeScript output

## Setup

1. Copy `.env.example` to `.env`.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the backend and frontend together:
   ```bash
   npm run start:dev
   ```
4. Open `http://localhost:3000` in your browser.

## Database

SQLite is used by default. The file `database.sqlite` is created automatically when the server starts.

If you want to inspect schema or seed data, use the `src/database-schema.sql` file as a reference.

## API Endpoints

- `POST /auth/register`
- `POST /auth/login`
- `POST /resume/upload`
- `POST /analysis/run`
- `GET /analysis/history`
- `GET /analysis/:id`

## Notes

The frontend communicates with the backend API using JWT tokens stored in `localStorage`. The backend serves the static frontend from the `public` folder.
