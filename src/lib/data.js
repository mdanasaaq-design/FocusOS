import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  setDoc,
  getDoc,
  getDocs,
  getDocsFromServer,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
  where, limit, runTransaction, documentId, or, and,
} from "firebase/firestore";
import { db } from "./firebase";
import { subscribeById } from "../data/livePages.js";
import { daysBetweenDateKeys, shiftDateKey } from "./dates.js";

// Every piece of data lives under users/{uid}/... so the Firestore
// security rules (see firestore.rules) can lock each user to their own tree.

const userPath = (uid, ...segments) => ["users", uid, ...segments];

// ---------- Generic collection subscription ----------
export function subscribeCollection(uid, collectionName, cb, orderField, onError) {
  const ref = collection(db, ...userPath(uid, collectionName));
  if (!orderField) return subscribeById(ref, cb, onError);
  const q = query(ref, orderBy(orderField));
  return onSnapshot(q, (snap) => {
    const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    cb(items);
  }, onError);
}

// ---------- Subjects (Academics) ----------
export const addSubject = (uid, data) =>
  addDoc(collection(db, ...userPath(uid, "subjects")), {
    ...data,
    createdAt: serverTimestamp(),
  });

export const updateSubject = (uid, subjectId, data) =>
  updateDoc(doc(db, ...userPath(uid, "subjects", subjectId)), data);

export const deleteSubject = (uid, subjectId) =>
  deleteDoc(doc(db, ...userPath(uid, "subjects", subjectId)));

// ---------- Tasks ----------
export const addTask = (uid, data) =>
  addDoc(collection(db, ...userPath(uid, "tasks")), {
    ...data,
    completed: false,
    createdAt: serverTimestamp(),
  });

export const toggleTask = (uid, taskId, completed) =>
  updateDoc(doc(db, ...userPath(uid, "tasks", taskId)), {
    completed,
    completedAt: completed ? new Date().toISOString() : null,
  });

export const deleteTask = (uid, taskId) =>
  deleteDoc(doc(db, ...userPath(uid, "tasks", taskId)));

// ---------- Habits ----------
// Habit definitions: users/{uid}/meta/habitList -> { habits: [{id,name}] }
export async function getHabitList(uid) {
  const ref = doc(db, ...userPath(uid, "meta", "habitList"));
  const snap = await getDoc(ref);
  return snap.exists() ? snap.data().habits || [] : [];
}

export function subscribeHabitList(uid, cb, onError) {
  const ref = doc(db, ...userPath(uid, "meta", "habitList"));
  return onSnapshot(ref, (snap) => {
    cb(snap.exists() ? snap.data().habits || [] : []);
  }, onError);
}

export const setHabitList = (uid, habits) =>
  setDoc(doc(db, ...userPath(uid, "meta", "habitList")), { habits });

// Daily habit log: users/{uid}/habitLogs/{YYYY-MM-DD} -> { [habitId]: true }
export const setHabitLog = (uid, dateKey, habitId, value) =>
  setDoc(
    doc(db, ...userPath(uid, "habitLogs", dateKey)),
    { [habitId]: value },
    { merge: true }
  );

export function subscribeHabitLogs(uid, cb) {
  const ref = collection(db, ...userPath(uid, "habitLogs"));
  return subscribeById(ref, rows => cb(Object.fromEntries(rows)), undefined,
    row => [row.id, row.data()]);
}

// Keep the chart window live. Extend only for habits whose uninterrupted
// streak reaches the oldest day, including yesterday when today is pending.
export function subscribeStreakHistory(uid, today, cb, onError) {
  const ref = collection(db, ...userPath(uid, "habitLogs"));
  function listen(end, newer, continuing) {
    const start = shiftDateKey(end, -29);
    const window = query(ref, where(documentId(), ">=", start), where(documentId(), "<=", end));
    let stopOlder;
    const stop = onSnapshot(window, (snap) => {
      stopOlder?.();
      const logs = { ...newer };
      snap.docs.forEach((entry) => { logs[entry.id] = entry.data(); });
      let ids = continuing ?? Object.keys(logs[shiftDateKey(today, -1)] || {});
      for (let i = continuing ? 0 : 1; i < 30 && ids.length; i++) {
        const day = logs[shiftDateKey(end, -i)];
        ids = ids.filter((id) => day?.[id]);
      }
      if (ids.length) stopOlder = listen(shiftDateKey(start, -1), logs, ids);
      else cb(logs);
    }, onError);
    return () => { stop(); stopOlder?.(); };
  }
  return listen(today, {}, null);
}

// A repeating reminder can start before the visible calendar. Keep those
// anchors while excluding unrelated one-offs outside the six-week grid.
export function subscribeCalendarReminders(uid, first, last, cb, onError) {
  const distance = daysBetweenDateKeys(first, last);
  if (distance === null || distance < 0 || distance >= 42) throw new Error("Invalid calendar window.");
  const ref = collection(db, ...userPath(uid, "reminders"));
  const visible = or(
    and(where("date", ">=", first), where("date", "<=", last)),
    where("repeat", "in", ["daily", "weekly", "monthly", "yearly"])
  );
  return onSnapshot(query(ref, visible), snap => {
    cb(snap.docs.map(row => ({ ...row.data(), id: row.id })).filter(row => row.date <= last));
  }, onError);
}

export function subscribeUpcomingReminders(uid, today, cb, onError) {
  const ref = collection(db, ...userPath(uid, "reminders"));
  const upcoming = or(where("date", ">=", today), where("repeat", "in", ["daily", "weekly", "monthly", "yearly"]));
  return onSnapshot(query(ref, upcoming), (snap) => {
    cb(snap.docs.map((entry) => ({ ...entry.data(), id: entry.id })));
  }, onError);
}

// ---------- Deadlines ----------
export const addDeadline = (uid, data) =>
  addDoc(collection(db, ...userPath(uid, "deadlines")), data);

export const deleteDeadline = (uid, deadlineId) =>
  deleteDoc(doc(db, ...userPath(uid, "deadlines", deadlineId)));

// ---------- Study / Work (generic — replaces the fixed Academics module) ----------
// users/{uid}/studyPrograms/{id}   -> { name }
// users/{uid}/studySubjects/{id}   -> { programId, name }
// users/{uid}/studyContents/{id}   -> { subjectId, type, title, notes, url,
//                                       instructor, hasDuration,
//                                       totalSeconds, completedSeconds, done }
export const addStudyProgram = (uid, data) =>
  addDoc(collection(db, ...userPath(uid, "studyPrograms")), {
    ...data,
    createdAt: serverTimestamp(),
  });
export const updateStudyProgram = (uid, id, data) =>
  updateDoc(doc(db, ...userPath(uid, "studyPrograms", id)), data);
export const deleteStudyProgram = (uid, id) =>
  deleteDoc(doc(db, ...userPath(uid, "studyPrograms", id)));

export const addStudySubject = (uid, data) =>
  addDoc(collection(db, ...userPath(uid, "studySubjects")), {
    ...data,
    createdAt: serverTimestamp(),
  });
export const updateStudySubject = (uid, id, data) =>
  updateDoc(doc(db, ...userPath(uid, "studySubjects", id)), data);
export const deleteStudySubject = (uid, id) =>
  deleteDoc(doc(db, ...userPath(uid, "studySubjects", id)));

export const addStudyContent = (uid, data) =>
  addDoc(collection(db, ...userPath(uid, "studyContents")), {
    ...data,
    createdAt: serverTimestamp(),
  });
export const updateStudyContent = (uid, id, data) =>
  updateDoc(doc(db, ...userPath(uid, "studyContents", id)), data);
export const deleteStudyContent = (uid, id) =>
  deleteDoc(doc(db, ...userPath(uid, "studyContents", id)));

// ============================================================================
// DISABLED — do not call this function, and do not re-add a call to it
// anywhere in the app's startup/login flow.
//
// Removed from App.jsx's Gate on [architecture foundation pass] because it
// ran automatically and unconditionally on every login with no user
// consent, and because it wrote hardcoded institutional labels ("B.Tech",
// "(Backlog)", "(Sem 5)") into new Firestore documents — both directly
// against the approved FocusOS architecture (see CLAUDE.md).
//
// It is also schema-incompatible with the target Study/Work model: it
// writes into the old fixed studyPrograms/studySubjects/studyContents
// collections, which are being replaced by the generic users/{uid}/nodes
// hierarchy (see CLAUDE.md "Generic node system").
//
// Kept here, unused, only as a reference for whoever eventually builds the
// real import feature. That feature must be: explicit (a button the user
// clicks), opt-in (never runs on its own), non-destructive (never touches
// `subjects`), and must not hardcode any institutional name — the user
// names the imported root themselves at import time.
//
// The original `subjects` collection is never modified or deleted by this
// function — it only ever reads from `subjects`.
// ============================================================================
export async function migrateAcademicsToStudy_DISABLED_DO_NOT_CALL(uid) {
  const flagRef = doc(db, ...userPath(uid, "meta", "studyMigrated"));
  const flagSnap = await getDoc(flagRef);
  if (flagSnap.exists()) return;

  const subjectsSnap = await getDocs(collection(db, ...userPath(uid, "subjects")));
  if (subjectsSnap.empty) {
    await setDoc(flagRef, { migratedAt: new Date().toISOString(), skipped: true });
    return;
  }

  const programRef = await addDoc(collection(db, ...userPath(uid, "studyPrograms")), {
    name: "B.Tech",
    createdAt: serverTimestamp(),
  });

  for (const subjectDoc of subjectsSnap.docs) {
    const s = subjectDoc.data();
    const tag = s.type === "backlog" ? "(Backlog)" : s.type === "sem5" ? "(Sem 5)" : "";
    const subjectRef = await addDoc(collection(db, ...userPath(uid, "studySubjects")), {
      programId: programRef.id,
      name: [s.name, tag].filter(Boolean).join(" "),
      createdAt: serverTimestamp(),
    });
    for (const unit of s.units || []) {
      await addDoc(collection(db, ...userPath(uid, "studyContents")), {
        subjectId: subjectRef.id,
        type: "notes",
        title: unit.name,
        notes: unit.notes || "",
        hasDuration: false,
        done: !!unit.done,
        createdAt: serverTimestamp(),
      });
    }
  }

  await setDoc(flagRef, { migratedAt: new Date().toISOString(), skipped: false });
}

// ---------- Pomodoro ----------
// users/{uid}/pomodoroSessions/{id} -> { date, durationMinutes, label,
//                                         studyContentId, completedAt }
export function createPomodoroSessionId(uid) {
  if (!uid) throw new Error("uid is required.");
  return doc(collection(db, ...userPath(uid, "pomodoroSessions"))).id;
}

export async function addPomodoroSession(uid, data) {
  if (!uid) throw new Error("uid is required.");
  const { sessionId, ...sessionData } = data || {};
  const sessions = collection(db, ...userPath(uid, "pomodoroSessions"));
  if (!sessionId) {
    return addDoc(sessions, { ...sessionData, createdAt: serverTimestamp() });
  }
  const sessionRef = doc(sessions, sessionId);
  const existing = await getDoc(sessionRef);
  const record = { ...sessionData, updatedAt: serverTimestamp() };
  if (!existing.exists()) record.createdAt = serverTimestamp();
  return setDoc(sessionRef, record, { merge: true });
}

export function subscribePomodoroSessions(uid, cb) {
  return subscribeCollection(uid, "pomodoroSessions", cb);
}

// ---------- Exercise ----------
// users/{uid}/exerciseLogs/{id} -> { date, name, durationMinutes, sets,
//                                     reps, createdAt }
export const addExerciseLog = (uid, data) =>
  addDoc(collection(db, ...userPath(uid, "exerciseLogs")), {
    ...data,
    createdAt: serverTimestamp(),
  });
export const updateExerciseLog = (uid, id, data) =>
  updateDoc(doc(db, ...userPath(uid, "exerciseLogs", id)), data);
export const deleteExerciseLog = (uid, id) =>
  deleteDoc(doc(db, ...userPath(uid, "exerciseLogs", id)));

// Weight history: users/{uid}/weightLogs/{YYYY-MM-DD} -> { weightKg }
// Height is a single slow-changing value, stored on profile instead
// (see setProfile heightCm field) — weight changes often enough during
// a gain/loss goal to warrant real per-day history.
export const setWeightLog = (uid, dateKey, weightKg) =>
  setDoc(doc(db, ...userPath(uid, "weightLogs", dateKey)), { weightKg }, { merge: true });

export function subscribeWeightLogs(uid, cb) {
  const ref = collection(db, ...userPath(uid, "weightLogs"));
  return subscribeById(ref, rows => cb(Object.fromEntries(rows)), undefined,
    row => [row.id, row.data().weightKg]);
}

// ---------- Namaz (5 daily prayers) ----------
// users/{uid}/prayerLogs/{YYYY-MM-DD} -> { fajr, dhuhr, asr, maghrib, isha: bool }
export const PRAYERS = ["fajr", "dhuhr", "asr", "maghrib", "isha"];

export const setPrayerLog = (uid, dateKey, prayer, value) =>
  setDoc(
    doc(db, ...userPath(uid, "prayerLogs", dateKey)),
    { [prayer]: value },
    { merge: true }
  );

export function subscribePrayerLogs(uid, cb) {
  const ref = collection(db, ...userPath(uid, "prayerLogs"));
  return subscribeById(ref, rows => cb(Object.fromEntries(rows)), undefined,
    row => [row.id, row.data()]);
}

// ---------- Timetables ----------
// users/{uid}/timetables/{id} -> { name, description, active, entries:[{id,from,to,task}] }
export const addTimetable = (uid, data) =>
  addDoc(collection(db, ...userPath(uid, "timetables")), {
    ...data,
    active: false,
    createdAt: serverTimestamp(),
  });

export async function updateTimetable(uid, id, data) {
  if (Object.hasOwn(data, "active")) throw new Error("Use timetable activation to change the active schedule.");
  return updateDoc(doc(db, ...userPath(uid, "timetables", id)), data);
}

export async function deleteTimetable(uid, id) {
  const pointer = doc(db, ...userPath(uid, "meta", "activeTimetable"));
  const target = doc(db, ...userPath(uid, "timetables", id));
  await runTransaction(db, async tx => {
    if ((await tx.get(pointer)).data()?.timetableId === id) tx.delete(pointer);
    tx.delete(target);
  });
}

// Atomically activates one timetable and deactivates all others, so the
// "only one active at a time" rule can never be violated by a partial write.
export async function setActiveTimetable(uid, timetableId) {
  const ref = collection(db, ...userPath(uid, "timetables"));
  // Discover legacy active flags once per activation. The shared pointer
  // serializes concurrent activations even when both read the same flags.
  const active = await getDocsFromServer(query(ref, where("active", "==", true), limit(101)));
  if (active.size > 100) throw new Error("Too many active timetables. Review them before switching.");
  const pointer = doc(db, ...userPath(uid, "meta", "activeTimetable"));
  const target = doc(ref, timetableId);
  await runTransaction(db, async (tx) => {
    const previous = (await tx.get(pointer)).data()?.timetableId;
    if (!(await tx.get(target)).exists()) throw new Error("The selected timetable no longer exists. Refresh and try again.");
    const ids = new Set(active.docs.map((entry) => entry.id));
    if (previous) ids.add(previous);
    ids.delete(timetableId);
    const others = await Promise.all([...ids].map((id) => tx.get(doc(ref, id))));
    for (const entry of others) {
      if (entry.data()?.active) tx.update(entry.ref, { active: false });
    }
    tx.update(target, { active: true });
    tx.set(pointer, { timetableId }, { merge: true });
  });
}

// Completion is date-based history, never stored on the timetable itself —
// a reused timetable gets a fresh checkbox every day while history persists.
// users/{uid}/timetableCompletions/{YYYY-MM-DD} -> { "<timetableId>:<entryId>": true }
export const setTimetableCompletion = (uid, dateKey, entryKey, value) =>
  setDoc(
    doc(db, ...userPath(uid, "timetableCompletions", dateKey)),
    { [entryKey]: value },
    { merge: true }
  );

export function subscribeTimetableCompletions(uid, cb, onError, from, through = from) {
  const ref = collection(db, ...userPath(uid, "timetableCompletions"));
  const distance = daysBetweenDateKeys(from, through);
  if (distance === null || distance < 0 || distance >= 30) {
    throw new Error("Select a valid timetable range of up to 30 days.");
  }
  if (from === through) {
    return onSnapshot(doc(ref, from), (snap) => cb(snap.exists() ? { [from]: snap.data() } : {}), onError);
  }
  const window = query(ref, where(documentId(), ">=", from), where(documentId(), "<=", through));
  return onSnapshot(window, (snap) => cb(Object.fromEntries(snap.docs.map((d) => [d.id, d.data()]))), onError);
}

export function subscribeDashboardRows(uid, name, from, through, cb, onError) {
  const ref = collection(db, ...userPath(uid, name));
  const filters = name === "timetables" ? [where("active", "==", true)] : [where("date", ">=", from)];
  if (through) filters.push(where("date", "<=", through));
  return onSnapshot(query(ref, ...filters), (snap) => {
    cb(snap.docs.map((d) => ({ ...d.data(), id: d.id })));
  }, onError);
}

// ---------- Reminders ----------
// users/{uid}/reminders/{id} -> { title, description, date, time, type, repeat }
export async function addReminder(uid, data, id) {
  const reminders = collection(db, ...userPath(uid, "reminders"));
  const ref = id ? doc(reminders, id) : doc(reminders);
  await runTransaction(db, async (tx) => {
    if (!(await tx.get(ref)).exists()) tx.set(ref, { ...data, createdAt: serverTimestamp() });
  });
  return ref;
}

export const updateReminder = (uid, reminderId, data) =>
  updateDoc(doc(db, ...userPath(uid, "reminders", reminderId)), data);

export const deleteReminder = (uid, reminderId) =>
  deleteDoc(doc(db, ...userPath(uid, "reminders", reminderId)));

// ---------- Profile ----------
// users/{uid}/profile/main -> { name, hijriAdjustmentDays, sidebarCollapsed? }
export async function getProfile(uid) {
  const ref = doc(db, ...userPath(uid, "profile", "main"));
  const snap = await getDoc(ref);
  return snap.exists() ? snap.data() : null;
}

export function subscribeProfile(uid, cb, onError) {
  const ref = doc(db, ...userPath(uid, "profile", "main"));
  return onSnapshot(
    ref,
    (snap) => cb(snap.exists() ? snap.data() : null),
    (error) => onError?.(error),
  );
}
export const setProfile = (uid, data) =>
  setDoc(doc(db, ...userPath(uid, "profile", "main")), data, { merge: true });
// ---------- User configuration ----------
// users/{uid}/config/main -> site-wide FocusOS preferences
export async function getConfig(uid) {
  const ref = doc(db, ...userPath(uid, "config", "main"));
  const snap = await getDoc(ref);
  return snap.exists() ? snap.data() : null;
}

export function subscribeConfig(uid, cb, onError) {
  const ref = doc(db, ...userPath(uid, "config", "main"));
  return onSnapshot(ref, (snap) => cb(snap.exists() ? snap.data() : null), onError);
}

export const setConfig = (uid, data) =>
  setDoc(doc(db, ...userPath(uid, "config", "main")), data, { merge: true });
