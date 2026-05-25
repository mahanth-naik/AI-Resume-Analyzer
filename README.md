# AI Analyzer – ATS Resume Analyzer

A full-stack ATS (Applicant Tracking System) Resume Analyzer built with NestJS, TypeScript, SQLite, and JWT Authentication.

Users can upload resume PDFs, compare them against job descriptions, and receive ATS compatibility insights including skill matching, keyword detection, and resume analysis history.

---

## Features

- JWT Authentication (Register/Login)
- Secure Password Hashing
- Resume PDF Upload
- PDF Text Extraction
- ATS Score Calculation
- Skill Matching Analysis
- Keyword Detection
- Missing Skills Identification
- Analysis History Tracking
- Dashboard Statistics
- Responsive UI with Dark Mode
- SQLite Database Integration

---

## Tech Stack

### Backend
- NestJS
- TypeScript
- JWT Authentication
- bcrypt
- Multer
- SQLite

### Frontend
- HTML
- CSS
- JavaScript

### Database
- SQLite

---

## Project Structure

```text
src/          NestJS backend source
public/       Frontend assets (HTML, CSS, JS)
uploads/      Uploaded resume PDFs
dist/         Compiled TypeScript build
```

---

## Installation

Clone the repository:

```bash
git clone https://github.com/mahanth-naik/AI-Resume-Analyzer.git
cd AI-Resume-Analyzer
```

Install dependencies:

```bash
npm install
```

Create environment file:

```bash
cp .env.example .env
```

Start development server:

```bash
npm run start:dev
```

Open:

```text
http://localhost:3000
```

---

## API Endpoints

### Authentication

```http
POST /auth/register
POST /auth/login
```

### Resume

```http
POST /resume/upload
```

### Analysis

```http
POST /analysis/run
GET /analysis/history
GET /analysis/:id
```

---

## Database

SQLite is used as the default database.

The database file:

```text
database.sqlite
```

is automatically created when the application starts.

Reference schema:

```text
src/database-schema.sql
```

---

## Future Improvements

- Job Description Matching Score
- AI Resume Suggestions
- Resume Section Analysis
- Resume Rewriter
- Interview Question Generator
- Cover Letter Generator
- Advanced Analytics Dashboard

---

## Author

Mahanth Naik

GitHub: https://github.com/mahanth-naik