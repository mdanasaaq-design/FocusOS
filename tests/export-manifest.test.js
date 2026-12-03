import assert from "node:assert/strict";
import { BACKUP_COLLECTIONS, BACKUP_DOCUMENTS } from "../src/data/exportManifest.js";

const expectedCollections = [
  "pages", "activity", "nodes", "capabilities", "reminders", "timetables",
  "timetableCompletions", "deadlines", "habits", "habitLogs", "pomodoroSessions",
  "exerciseLogs", "tasks", "weightLogs", "prayerLogs", "subjects", "studyPrograms",
  "studySubjects", "studyContents", "meta", "migrations",
];

assert.deepEqual(BACKUP_COLLECTIONS, expectedCollections, "backup must enumerate every current and compatibility collection");
assert.deepEqual(BACKUP_DOCUMENTS, [
  { key: "profile", collectionName: "profile", id: "main" },
  { key: "config", collectionName: "config", id: "main" },
  { key: "toolSettings", collectionName: "config", id: "tools" },
], "backup must include profile, preferences/dashboard config, and global tool defaults");
console.log("PASS export manifest includes all current and compatibility data families");
