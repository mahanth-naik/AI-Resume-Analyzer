-- SQLite schema reference for Resume Analyzer.
-- Note: TypeORM automatically creates and migrates the SQLite file.

CREATE TABLE IF NOT EXISTS user (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS resume (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  filename TEXT NOT NULL,
  uploadDate DATETIME DEFAULT CURRENT_TIMESTAMP,
  userId INTEGER,
  FOREIGN KEY (userId) REFERENCES user(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS analysis (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  userId INTEGER,
  resumeId INTEGER,
  atsScore INTEGER NOT NULL,
  matchedSkills TEXT,
  missingSkills TEXT,
  suggestions TEXT,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (userId) REFERENCES user(id) ON DELETE CASCADE,
  FOREIGN KEY (resumeId) REFERENCES resume(id) ON DELETE SET NULL
);
