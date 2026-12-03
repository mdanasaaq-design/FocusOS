/**
 * Explicit inventory of user-owned Firestore collections/documents included
 * in a FocusOS JSON backup. Keep this in sync with src/lib/data.js and every
 * domain data module. The manifest is tested as part of npm test.
 */
export const BACKUP_COLLECTIONS = Object.freeze([
  "pages",
  "activity",
  "nodes",
  "capabilities",
  "reminders",
  "timetables",
  "timetableCompletions",
  "deadlines",
  "habits",
  "habitLogs",
  "pomodoroSessions",
  "exerciseLogs",
  "tasks",
  "weightLogs",
  "prayerLogs",
  "subjects",
  "studyPrograms",
  "studySubjects",
  "studyContents",
  "meta",
  "migrations",
]);

export const BACKUP_DOCUMENTS = Object.freeze([
  { key: "profile", collectionName: "profile", id: "main" },
  { key: "config", collectionName: "config", id: "main" },
  { key: "toolSettings", collectionName: "config", id: "tools" },
]);
