import { test, expect } from "@playwright/test";

const EMAIL = "e2e@focusos.test";
const PASSWORD = "FocusOS-e2e-2026!";

async function login(page) {
  await page.goto("/");
  const signIn = page.getByRole("button", { name: "Sign in" });
  await expect(signIn).toBeVisible({ timeout: 15000 });
  await page.locator('input[type="email"]').fill(EMAIL);
  await page.locator('input[type="password"]').fill(PASSWORD);
  await signIn.click();
  await expect(page.locator("#main-content")).toBeVisible({ timeout: 15000 });
}

async function submitTaskForm(page, form = null) {
  const taskForm = form || page.locator("form").filter({ has: page.getByPlaceholder("Task name") }).first();
  const priority = taskForm.locator("select").first();
  if (await priority.inputValue() === "") await priority.selectOption("normal");
  await taskForm.getByRole("button", { name: "Add task", exact: true }).click();
}

async function seedLegacyStudySources() {
  const authResponse = await fetch("http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=demo-api-key", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: EMAIL, password: PASSWORD, returnSecureToken: true }),
  });
  if (!authResponse.ok) throw new Error("Unable to authenticate the disposable Study migration fixture.");
  const { localId, idToken } = await authResponse.json();
  const suffix = Date.now();
  const ids = {
    program: "e2e-program-" + suffix,
    subject: "e2e-subject-" + suffix,
    module: "e2e-module-" + suffix,
    lesson: "e2e-lesson-" + suffix,
    topic: "e2e-topic-" + suffix,
  };
  const names = {
    program: "E2E Imported Program " + suffix,
    subject: "E2E Imported Subject " + suffix,
    module: "E2E Imported Module " + suffix,
    lesson: "E2E Imported Lesson " + suffix,
    topic: "E2E Imported Topic " + suffix,
  };
  const write = async (collectionName, id, fields) => {
    const response = await fetch("http://127.0.0.1:8080/v1/projects/demo-focusos/databases/(default)/documents/users/" + localId + "/" + collectionName + "/" + id, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + idToken },
      body: JSON.stringify({ fields }),
    });
    if (!response.ok) throw new Error("Unable to seed legacy Study source " + collectionName + "/" + id + ": " + await response.text());
  };
  const string = (value) => ({ stringValue: value });
  await write("studyPrograms", ids.program, { title: string(names.program) });
  await write("subjects", ids.subject, { name: string(names.subject), programId: string(ids.program) });
  await write("studySubjects", ids.module, { name: string(names.module), subjectId: string(ids.subject) });
  await write("studyContents", ids.lesson, { name: string(names.lesson), studySubjectId: string(ids.module) });
  await write("study", ids.topic, { name: string(names.topic), parentId: string(ids.lesson) });
  return { localId, idToken, ids, names };
}

async function readLegacyStudySource(localId, idToken, collectionName, id) {
  const response = await fetch("http://127.0.0.1:8080/v1/projects/demo-focusos/databases/(default)/documents/users/" + localId + "/" + collectionName + "/" + id, {
    headers: { Authorization: "Bearer " + idToken },
  });
  if (!response.ok) throw new Error("Unable to verify retained legacy Study source " + collectionName + "/" + id);
  return response.json();
}

function legacyStudyNodeId(collectionName, sourceId) {
  const segments = ["study-node", collectionName, sourceId].map((part) => {
    const encoded = encodeURIComponent(String(part));
    return encoded.length + "_" + encoded;
  });
  return "legacy_import_" + segments.join("_");
}


test.describe("FocusOS core regression", () => {
  test("protected routes require authentication and survive logout/re-login", async ({ page }) => {
    await page.goto("/settings/configuration");

    const signIn = page.getByRole("button", { name: "Sign in", exact: true });
    await expect(signIn).toBeVisible({ timeout: 15000 });
    await expect(page.locator('input[type="email"]')).toBeVisible();

    await page.locator('input[type="email"]').fill(EMAIL);
    await page.locator('input[type="password"]').fill(PASSWORD);
    await signIn.click();
    await expect(page.getByRole("link", { name: "Pages", exact: true })).toBeVisible({ timeout: 15000 });
    await expect(page).toHaveURL(/settings\/configuration$/);
    await expect(page.getByRole("heading", { name: "Settings", exact: true })).toBeVisible();

    await page.getByRole("button", { name: "Sign out" }).click();
    await expect(page.getByRole("button", { name: "Sign in", exact: true })).toBeVisible({ timeout: 15000 });
    await expect(page.locator('input[type="password"]')).toBeVisible();

    await page.locator('input[type="email"]').fill(EMAIL);
    await page.locator('input[type="password"]').fill(PASSWORD);
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await expect(page.getByRole("link", { name: "Pages", exact: true })).toBeVisible({ timeout: 15000 });
    await expect(page).toHaveURL(/settings\/configuration$/);
    await expect(page.getByRole("heading", { name: "Settings", exact: true })).toBeVisible();
  });

  test("network failures show a recoverable sign-in error", async ({ page }) => {
    await page.route("**/identitytoolkit.googleapis.com/**", (route) => route.abort("failed"));
    await page.goto("/");
    await page.locator('input[type="email"]').fill(EMAIL);
    await page.locator('input[type="password"]').fill(PASSWORD);
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await expect(page.getByRole("alert")).toContainText("Unable to connect. Check your internet connection and try again.");
  });

  test("invalid credentials show a recoverable sign-in error", async ({ page }) => {
    await page.goto("/");
    await page.locator('input[type="email"]').fill(EMAIL);
    await page.locator('input[type="password"]').fill("incorrect-password");
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await expect(page.getByRole("alert")).toContainText(/Email or password is incorrect|Sign-in failed/);
  });

  test("new account completes profile setup and restores a remembered session", async ({ page }) => {
    const email = "profile-setup-" + Date.now() + "@focusos.test";
    const password = "FocusOS-profile-test-2026!";
    await page.goto("/");
    await page.getByRole("button", { name: "Create account", exact: true }).click();
    await page.locator('input[type="email"]').fill(email);
    await page.locator('input[type="password"]').fill(password);
    await page.getByRole("button", { name: "Create account", exact: true }).click();

    await expect(page.getByRole("heading", { name: "Let's make FocusOS yours" })).toBeVisible({ timeout: 15000 });
    await page.getByRole("button", { name: "Continue", exact: true }).click();
    await page.getByPlaceholder("What should FocusOS call you?").fill("Profile Test");
    await page.getByRole("button", { name: "Continue", exact: true }).click();
    await page.getByRole("button", { name: "Continue", exact: true }).click();
    await page.getByRole("button", { name: "Continue", exact: true }).click();
    await page.getByRole("button", { name: "Continue", exact: true }).click();
    await page.getByRole("button", { name: "Enter FocusOS", exact: true }).click();
    await expect(page.getByRole("link", { name: "Pages", exact: true })).toBeVisible({ timeout: 15000 });

    await page.reload();
    await expect(page.getByRole("link", { name: "Pages", exact: true })).toBeVisible({ timeout: 15000 });
    await expect(page.getByRole("button", { name: "Sign in", exact: true })).toHaveCount(0);

    // Persist a deliberately invalid refresh token using the public Auth API.
    await page.evaluate(async () => {
      const testAuth = window.__FOCUSOS_E2E_AUTH__;
      if (!testAuth?.expireRefreshToken) throw new Error("Expired-session test helper was not available.");
      await testAuth.expireRefreshToken();
    });
    // Reload to exercise AuthProvider's restored-session validation path.
    await page.reload();
    await expect(page.getByRole("button", { name: "Sign in", exact: true })).toBeVisible({ timeout: 15000 });
    await page.reload();
    await expect(page.getByRole("button", { name: "Sign in", exact: true })).toBeVisible({ timeout: 15000 });
    await page.locator('input[type="email"]').fill(EMAIL);
    await page.locator('input[type="password"]').fill(PASSWORD);
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await expect(page.getByRole("link", { name: "Pages", exact: true })).toBeVisible({ timeout: 15000 });

    await page.getByRole("button", { name: "Sign out" }).click();
    await expect(page.getByRole("button", { name: "Sign in", exact: true })).toBeVisible({ timeout: 15000 });
    await page.locator('input[type="email"]').fill(email);
    await page.locator('input[type="password"]').fill(password);
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await expect(page.getByRole("link", { name: "Pages", exact: true })).toBeVisible({ timeout: 15000 });
  });

  test("dashboard renders the greeting, live clock, and primary navigation", async ({ page }) => {
    await login(page);

    await expect(page.getByText("Assalamualaikum warahmatullahi wabarakatuhu", { exact: true })).toBeVisible();
    await expect(page.locator("#main-content header").getByRole("heading")).toBeVisible();
    await expect(page.locator("#main-content header").getByText(/FOCUSOS/i)).toHaveCount(0);

    // The live clock sits in the Dashboard header, separate from the configurable widget grid.
    await expect(page.locator("#main-content header").getByText(/^\d{2}:\d{2}:\d{2}$/).first()).toBeVisible();

    await expect(page.getByRole("button", { name: /customize dashboard/i })).toHaveCount(0);
    await expect(page.getByRole("link", { name: "Calendar", exact: true })).toBeVisible();
  });

  test("Tool launcher opens registered standalone tools and rejects unknown keys", async ({ page }) => {
    await login(page);
    await page.goto("/tools");
    await expect(page.getByRole("heading", { name: "Tools", exact: true })).toBeVisible();
    await page.getByRole("link", { name: /Tasks.*Open tool/ }).click();
    await expect(page).toHaveURL(/\/tools\/tasks$/);
    await expect(page.getByPlaceholder("Task name")).toBeVisible({ timeout: 15000 });
    await page.goto("/tools/not-a-registered-tool");
    await expect(page.getByRole("heading", { name: "Tool not found", exact: true })).toBeVisible();
    await expect(page.getByRole("link", { name: "Back to Tools", exact: true })).toBeVisible();
  });

  test("Task creation requires priority and preserves an optional time estimate", async ({ page }) => {
    await login(page);
    await page.goto("/tools/tasks");
    const taskName = "E2E Estimated Task " + Date.now();
    const taskForm = page.locator("form").filter({ has: page.getByPlaceholder("Task name") }).first();
    await taskForm.getByPlaceholder("Task name").fill(taskName);
    await taskForm.getByRole("button", { name: "Add task", exact: true }).click();
    await expect(page.getByTestId("task-record").filter({ hasText: taskName })).toHaveCount(0);

    await taskForm.locator("select").first().selectOption("high");
    await taskForm.getByLabel("Estimate (minutes)").fill("30");
    await taskForm.getByRole("button", { name: "Add task", exact: true }).click();
    const record = page.getByTestId("task-record").filter({ hasText: taskName });
    await expect(record).toBeVisible({ timeout: 15000 });
    await expect(record).toContainText("30 min");
  });

  test("Task completion and reopening persist across reloads", async ({ page }) => {
    await login(page);
    await page.goto("/tools");
    const taskDefaults = page.locator(".card").filter({ has: page.getByRole("heading", { name: "Tasks", exact: true }) });
    await taskDefaults.getByLabel("Task status").selectOption("all");
    await taskDefaults.getByRole("button", { name: "Save defaults" }).click();
    await expect(page.getByRole("status")).toContainText("Global defaults saved.");

    await page.goto("/tools/tasks");
    const taskName = "E2E Completion " + Date.now();
    const taskForm = page.locator("form").filter({ has: page.getByPlaceholder("Task name") }).first();
    await taskForm.getByPlaceholder("Task name").fill(taskName);
    await taskForm.locator("select").first().selectOption("normal");
    await taskForm.getByRole("button", { name: "Add task", exact: true }).click();
    const record = page.getByTestId("task-record").filter({ hasText: taskName });
    await expect(record).toBeVisible({ timeout: 15000 });

    await record.getByRole("button", { name: `Complete task: ${taskName}` }).click();
    await expect(record.getByRole("img", { name: `Completed task: ${taskName}` })).toBeVisible({ timeout: 15000 });
    await page.reload();
    const persistedCompleted = page.getByTestId("task-record").filter({ hasText: taskName });
    await expect(persistedCompleted.getByRole("img", { name: `Completed task: ${taskName}` })).toBeVisible({ timeout: 15000 });

    await persistedCompleted.getByRole("button", { name: `Reopen task: ${taskName}` }).click();
    await expect(persistedCompleted.getByRole("button", { name: `Complete task: ${taskName}` })).toBeVisible({ timeout: 15000 });
    await page.reload();
    await expect(page.getByTestId("task-record").filter({ hasText: taskName }).getByRole("button", { name: `Complete task: ${taskName}` })).toBeVisible({ timeout: 15000 });

    await page.goto("/tools");
    const refreshedDefaults = page.locator(".card").filter({ has: page.getByRole("heading", { name: "Tasks", exact: true }) });
    await refreshedDefaults.getByLabel("Task status").selectOption("open");
    await refreshedDefaults.getByRole("button", { name: "Save defaults" }).click();
    await expect(page.getByRole("status")).toContainText("Global defaults saved.");
  });

  test("Timetable creation, conflict validation, activation and completion persist", async ({ page }) => {
    await login(page);
    await page.goto("/timetables");

    const timetableName = "E2E Timetable " + Date.now();
    await page.getByRole("button", { name: "New Timetable" }).click();
    await page.getByPlaceholder("Timetable name (e.g. College Day)").fill(timetableName);
    await page.getByPlaceholder("Task").first().fill("Morning study");

    // A second default row overlaps the first; saving must remain blocked until corrected.
    await page.getByRole("button", { name: "Add row" }).click();
    await expect(page.getByText(/Schedule Conflict/)).toBeVisible();
    await expect(page.getByRole("button", { name: "Save timetable" })).toBeDisabled();
    await page.getByRole("button", { name: "Remove row" }).last().click();
    await expect(page.getByText(/Schedule Conflict/)).toHaveCount(0);
    await page.getByRole("button", { name: "Save timetable" }).click();

    const timetableCard = page.getByTestId("timetable-card").filter({ hasText: timetableName });
    await expect(timetableCard).toBeVisible({ timeout: 15000 });
    await timetableCard.getByRole("button", { name: "Set Active" }).click();
    const activePanel = page.getByTestId("active-timetable-panel");
    await expect(activePanel).toContainText(timetableName);
    const completion = activePanel.getByRole("checkbox", { name: "Complete timetable entry: Morning study" });
    await completion.click();
    await expect(completion).toBeChecked();

    await page.reload();
    const persistedPanel = page.getByTestId("active-timetable-panel");
    await expect(persistedPanel).toContainText(timetableName);
    await expect(persistedPanel.getByRole("checkbox", { name: "Complete timetable entry: Morning study" })).toBeChecked();

    const persistedCard = page.getByTestId("timetable-card").filter({ hasText: timetableName });
    await persistedCard.getByRole("button", { name: "Edit" }).click();
    const renamed = timetableName + " Updated";
    await page.getByPlaceholder("Timetable name (e.g. College Day)").fill(renamed);
    await page.getByRole("button", { name: "Save timetable" }).click();
    await expect(page.getByTestId("active-timetable-panel")).toContainText(renamed);
    await expect(page.getByTestId("active-timetable-panel").getByRole("checkbox", { name: "Complete timetable entry: Morning study" })).toBeChecked();

    // Switching to another timetable must leave exactly one active schedule.
    const firstCard = page.getByTestId("timetable-card").filter({ hasText: renamed });
    const secondName = "E2E Timetable Secondary " + Date.now();
    await page.getByRole("button", { name: "New Timetable" }).click();
    await page.getByPlaceholder("Timetable name (e.g. College Day)").fill(secondName);
    await page.getByPlaceholder("Task").first().fill("Evening study");
    await page.getByRole("button", { name: "Save timetable" }).click();

    const secondCard = page.getByTestId("timetable-card").filter({ hasText: secondName });
    await expect(secondCard).toBeVisible({ timeout: 15000 });
    await secondCard.getByRole("button", { name: "Set Active" }).click();
    await expect(page.getByTestId("active-timetable-panel")).toContainText(secondName);
    await expect(page.getByText("Active", { exact: true })).toHaveCount(1);
    await expect(firstCard.getByText("Active", { exact: true })).toHaveCount(0);

    await secondCard.getByRole("button", { name: "Edit" }).click();
    page.once("dialog", (dialog) => dialog.dismiss());
    await page.getByRole("button", { name: "Delete timetable" }).click();
    await expect(secondCard).toBeVisible();
    page.once("dialog", (dialog) => dialog.accept());
    await page.getByRole("button", { name: "Delete timetable" }).click();
    await expect(secondCard).toHaveCount(0, { timeout: 15000 });
    await expect(page.getByTestId("active-timetable-panel")).toHaveCount(0);
  });

  test("JSON backup restore adds missing records and skips existing documents", async ({ page }) => {
    await login(page);
    await page.goto("/settings");
    await expect(page.getByText(/Version 3 is the complete current JSON backup format/)).toBeVisible();

    const pageId = "backup-restore-page-" + Date.now();
    const collectionNames = [
      "pages", "activity", "nodes", "capabilities", "reminders", "timetables",
      "timetableCompletions", "deadlines", "habits", "habitLogs", "pomodoroSessions",
      "exerciseLogs", "tasks", "weightLogs", "prayerLogs", "subjects", "studyPrograms",
      "studySubjects", "studyContents", "meta", "migrations",
    ];
    const backup = Object.fromEntries(collectionNames.map((name) => [name, []]));
    Object.assign(backup, { version: 3, exportedAt: new Date().toISOString(), profile: null, config: null, toolSettings: null });
    backup.pages = [{ id: pageId, name: "Restored from JSON backup", parentId: null, order: 0, config: {} }];
    const backupFile = {
      name: "focusos-restore-test.json",
      mimeType: "application/json",
      buffer: Buffer.from(JSON.stringify(backup)),
    };
    await page.getByLabel("Select FocusOS JSON backup").setInputFiles(backupFile);
    await expect(page.getByText(/1 record detected in version 3 backup/)).toBeVisible();

    page.once("dialog", (dialog) => dialog.accept());
    await page.getByRole("button", { name: "Restore missing records" }).click();
    await expect(page.getByText("Backup restore complete: 1 added, 0 existing records skipped.")).toBeVisible();
    await page.locator('a[href="/pages"]').first().click();
    await expect(page.getByText("Restored from JSON backup", { exact: true })).toBeVisible();

    await page.goto("/settings");
    await page.getByLabel("Select FocusOS JSON backup").setInputFiles(backupFile);
    await expect(page.getByText(/1 record detected in version 3 backup/)).toBeVisible();
    page.once("dialog", (dialog) => dialog.accept());
    await page.getByRole("button", { name: "Restore missing records" }).click();
    await expect(page.getByText("Backup restore complete: 0 added, 1 existing records skipped.")).toBeVisible();

    const legacyBackup = {
      version: 2,
      exportedAt: new Date().toISOString(),
      profile: null,
      config: null,
      pages: [],
      activity: [],
      nodes: [],
      capabilities: [],
      reminders: [],
      timetables: [],
      timetableCompletions: [],
      deadlines: [],
      habits: [],
      habitLogs: [],
      pomodoroSessions: [],
      exerciseLogs: [],
    };
    const legacyFile = {
      name: "focusos-legacy-v2-restore-test.json",
      mimeType: "application/json",
      buffer: Buffer.from(JSON.stringify(legacyBackup)),
    };
    await page.getByLabel("Select FocusOS JSON backup").setInputFiles(legacyFile);
    await expect(page.getByText(/Legacy version 2 backups do not contain all compatibility collections or global Tool defaults/)).toBeVisible();
  });

  test("Calendar shows selected-day deadlines and events panel", async ({ page }) => {
    await login(page);
    await page.locator('a[href="/calendar"]').first().click();
    await expect(page.getByText("Selected day", { exact: true })).toBeVisible();
    await expect(page.getByText("Deadlines", { exact: true })).toBeVisible();
    await expect(page.getByText("Events", { exact: true })).toBeVisible();
  });

  test("Calendar expands recurring events on each matching day", async ({ page }) => {
    await login(page);
    await page.locator('a[href="/calendar"]').first().click();
    const timeZone = await page.locator("html").getAttribute("data-time-zone");
    const dates = await page.evaluate((zone) => {
      const anchor = new Date();
      anchor.setDate(anchor.getDate() + 2);
      const next = new Date(anchor);
      next.setDate(next.getDate() + 1);
      const format = (date) => new Intl.DateTimeFormat("en-CA", {
        timeZone: zone || undefined, year: "numeric", month: "2-digit", day: "2-digit",
      }).format(date);
      return { anchor: format(anchor), next: format(next) };
    }, timeZone);

    const eventName = "E2E Daily Reminder " + Date.now();
    await page.getByRole("button", { name: "Event", exact: true }).click();
    const dialog = page.getByRole("dialog");
    await dialog.getByPlaceholder("Event name").fill(eventName);
    await dialog.locator('input[type="date"]').fill(dates.anchor);
    await dialog.getByLabel("Repeat").selectOption("daily");
    await dialog.getByRole("button", { name: "Save event", exact: true }).click();

    const nextDay = page.locator(`[data-date-key="${dates.next}"]`);
    await expect(nextDay).toContainText(eventName, { timeout: 15000 });
    await nextDay.getByTestId("calendar-day-number").click();
    await expect(page.locator("aside").getByRole("button").filter({ hasText: eventName })).toBeVisible({ timeout: 15000 });
  });

  test("Pages can be created, configured with a Tool View, and opened", async ({ page }) => {
    await login(page);

    const pageName = "E2E Project " + Date.now();
    await page.locator('a[href="/pages"]').first().click();

    await page.getByPlaceholder("New Page name...").fill(pageName);
    await page.getByRole("button", { name: "Create Page" }).click();
    await expect(page.getByRole("heading", { name: `Page: ${pageName}` })).toBeVisible({ timeout: 15000 });
    await page.getByRole("link", { name: "Open Page" }).click();
    await expect(page.getByText("This Page is empty. Configure fields or capabilities in Pages.", { exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Page information", exact: true })).toHaveCount(0);
    await expect(page.getByRole("link", { name: "Focus Sessions", exact: true })).toHaveCount(0);
    await expect(page.getByPlaceholder("Task name")).toHaveCount(0);
    await expect(page.getByPlaceholder("New item")).toHaveCount(0);
    await page.getByRole("link", { name: "Configure", exact: true }).click();
    await expect(page.getByRole("heading", { name: `Page: ${pageName}` })).toBeVisible({ timeout: 15000 });

    const childPageName = "E2E Child Page " + Date.now();
    await page.getByPlaceholder(/New Page inside/).fill(childPageName);
    await page.getByRole("button", { name: "Add child" }).click();
    await expect(page.getByRole("heading", { name: `Child Page: ${childPageName}` })).toBeVisible({ timeout: 15000 });
    await page.locator("label").filter({ hasText: /^Primary navigation/ }).getByRole("checkbox").check();
    await page.getByRole("button", { name: "Save Page" }).click();
    await expect(page.getByRole("button", { name: /Saved/ })).toBeVisible({ timeout: 15000 });
    await page.getByRole("button", { name: new RegExp(pageName) }).first().click();
    await page.getByLabel("Collapse child Pages by default").check();

    await page.getByRole("button", { name: "Add custom field" }).click();
    await page.getByLabel("Field name").fill("Reference code");
    await page.getByLabel("Required field").check();
    await page.getByLabel("Focus Sessions").check();
    await page.getByLabel("Show child content").check();
    await page.getByLabel("Pin to Dashboard").check();
    await page.getByLabel("Sidebar order").fill("4");
    await page.getByLabel("Dashboard order").fill("4");

    await page.getByRole("combobox", { name: "Tool to add" }).selectOption("tasks");
    await page.getByRole("button", { name: "Add tool view" }).click();
    await page.getByRole("button", { name: "Save Page" }).click();
    await expect(page.getByRole("button", { name: /Saved/ })).toBeVisible({ timeout: 15000 });

    const secondPageName = "E2E Ordered Page " + Date.now();
    await page.getByPlaceholder("New Page name...").fill(secondPageName);
    await page.getByRole("button", { name: "Create Page" }).click();
    await expect(page.getByRole("heading", { name: `Page: ${secondPageName}` })).toBeVisible({ timeout: 15000 });
    await page.locator("label").filter({ hasText: /^Primary navigation/ }).getByRole("checkbox").check();
    await page.getByLabel("Pin to Dashboard").check();
    await page.getByLabel("Sidebar order").fill("1");
    await page.getByLabel("Dashboard order").fill("1");
    await page.getByRole("button", { name: "Save Page" }).click();
    await expect(page.getByRole("button", { name: /Saved/ })).toBeVisible({ timeout: 15000 });

    await page.reload();
    await expect(page.getByRole("link", { name: pageName, exact: true })).toBeVisible({ timeout: 15000 });
    await expect(page.getByRole("button", { name: "Expand page", exact: true })).toBeVisible();
    await expect(page.getByRole("link", { name: childPageName, exact: true })).toHaveCount(0);
    await page.getByRole("button", { name: "Expand page", exact: true }).click();
    await expect(page.getByRole("link", { name: childPageName, exact: true })).toBeVisible();
    const sidebarPageOrder = await page.locator("aside nav a").evaluateAll((links) => links.map((link) => link.textContent.trim()));
    expect(sidebarPageOrder.indexOf(secondPageName)).toBeGreaterThan(-1);
    expect(sidebarPageOrder.indexOf(secondPageName)).toBeLessThan(sidebarPageOrder.indexOf(pageName));
    await page.getByRole("link", { name: "Dashboard", exact: true }).click();
    await expect(page.getByRole("link", { name: pageName, exact: true })).toBeVisible({ timeout: 15000 });
    const dashboardPagesCard = page.locator(".card").filter({ has: page.getByRole("heading", { name: "Pages", exact: true }) });
    await expect(dashboardPagesCard.getByRole("link")).toHaveCount(2, { timeout: 15000 });
    const dashboardPageNames = await dashboardPagesCard.getByRole("link").evaluateAll((links) => links.map((link) => link.querySelectorAll("span")[1]?.textContent?.trim()));
    expect(dashboardPageNames.indexOf(secondPageName)).toBeGreaterThan(-1);
    expect(dashboardPageNames.indexOf(secondPageName)).toBeLessThan(dashboardPageNames.indexOf(pageName));
    await page.locator('a[href="/pages"]').first().click();
    await page.getByRole("button", { name: new RegExp(pageName) }).first().click();
    await expect(page.getByLabel("Sidebar order")).toHaveValue("4");
    await expect(page.getByLabel("Pin to Dashboard")).toBeChecked();
    await expect(page.getByLabel("Dashboard order")).toHaveValue("4");
    await expect(page.getByLabel("Collapse child Pages by default")).toBeChecked();

    await page.getByLabel("Pin to Dashboard").uncheck();
    await expect(page.locator("label").filter({ hasText: /^Primary navigation/ }).getByRole("checkbox")).not.toBeChecked();
    await page.getByRole("button", { name: "Save Page" }).click();
    await expect(page.getByRole("button", { name: /Saved/ })).toBeVisible({ timeout: 15000 });
    await expect(page.getByRole("link", { name: pageName, exact: true })).toHaveCount(0);

    await page.getByLabel("Pin to Dashboard").check();
    await expect(page.locator("label").filter({ hasText: /^Primary navigation/ }).getByRole("checkbox")).toBeChecked();
    await page.getByRole("button", { name: "Save Page" }).click();
    await expect(page.getByRole("button", { name: /Saved/ })).toBeVisible({ timeout: 15000 });
    await expect(page.getByRole("link", { name: pageName, exact: true })).toBeVisible({ timeout: 15000 });

    await page.getByRole("link", { name: "Open Page" }).click();
    await expect(page.getByRole("heading", { name: pageName, exact: true })).toBeVisible();
    const pageId = new URL(page.url()).pathname.split("/").filter(Boolean).at(-1);
    await expect(page.getByRole("link", { name: "Focus Sessions", exact: true })).toBeVisible();

    const field = page.getByLabel(/Reference code/);
    await expect(field).toBeVisible();
    await page.getByRole("button", { name: "Save", exact: true }).click();
    await expect(page.getByRole("alert").filter({ hasText: "Complete the required Page fields before saving." })).toBeVisible();
    await field.fill("FOCUS-001");
    await page.getByRole("button", { name: "Save", exact: true }).click();
    await expect(page.getByRole("status").filter({ hasText: "Page information saved." })).toBeVisible({ timeout: 15000 });
    await page.reload();
    await expect(page.getByLabel(/Reference code/)).toHaveValue("FOCUS-001", { timeout: 15000 });

    const itemName = "E2E Page Node " + Date.now();
    const itemForm = page.locator("form").filter({ has: page.getByPlaceholder("New item") });
    await itemForm.getByPlaceholder("New item").fill(itemName);
    await itemForm.locator('button[type="submit"]').click();
    await expect(page.getByRole("link", { name: new RegExp(itemName) })).toBeVisible({ timeout: 15000 });

    // Configured Tool Views render inside the Page overview; they are not legacy capability routes.
    await expect(page.getByPlaceholder("Task name")).toBeVisible();
    await expect(page).toHaveURL(/\/page\/[^/]+$/);

    await page.getByRole("button", { name: "Sign out" }).click();
    await expect(page.getByRole("button", { name: "Sign in", exact: true })).toBeVisible({ timeout: 15000 });
    await login(page);
    await page.goto(`/page/${pageId}`);
    await expect(page.getByLabel(/Reference code/)).toHaveValue("FOCUS-001", { timeout: 15000 });
    await expect(page.getByRole("link", { name: new RegExp(itemName) })).toBeVisible({ timeout: 15000 });
    await expect(page.getByPlaceholder("Task name")).toBeVisible({ timeout: 15000 });
  });

  test("Trash restores Page subtrees and permanent deletion preserves underlying records", async ({ page }) => {
    await login(page);

    const stamp = Date.now();
    const rootName = "E2E Trash Root " + stamp;
    const childName = "E2E Trash Child " + stamp;
    const taskName = "E2E Preserved Task " + stamp;

    await page.locator('a[href="/pages"]').first().click();
    await page.getByPlaceholder("New Page name...").fill(rootName);
    await page.getByRole("button", { name: "Create Page" }).click();
    await expect(page.getByRole("heading", { name: `Page: ${rootName}` })).toBeVisible({ timeout: 15000 });
    await page.getByPlaceholder(/New Page inside/).fill(childName);
    await page.getByRole("button", { name: "Add child" }).click();
    await expect(page.getByRole("heading", { name: `Child Page: ${childName}` })).toBeVisible({ timeout: 15000 });

    await page.getByRole("combobox", { name: "Tool to add" }).selectOption("tasks");
    await page.getByRole("button", { name: "Add tool view" }).click();
    await page.getByRole("button", { name: "Save Page" }).click();
    await expect(page.getByRole("button", { name: /Saved/ })).toBeVisible({ timeout: 15000 });
    await page.getByRole("link", { name: "Open Page" }).click();
    const taskForm = page.locator("form").filter({ has: page.getByPlaceholder("Task name") });
    await taskForm.getByPlaceholder("Task name").fill(taskName);
    await submitTaskForm(page, taskForm);
    await expect(page.getByTestId("task-record").filter({ hasText: taskName })).toBeVisible({ timeout: 15000 });

    await page.locator('a[href="/pages"]').first().click();
    await page.getByRole("button", { name: new RegExp(rootName) }).first().click();
    page.once("dialog", (dialog) => dialog.accept());
    await page.getByRole("button", { name: "Move to Trash", exact: true }).click();

    const trash = page.locator('section[aria-label="Trash"]');
    await expect(trash.getByText(rootName, { exact: true })).toBeVisible({ timeout: 15000 });
    await trash.getByRole("button", { name: "Restore", exact: true }).click();
    await expect(page.getByRole("button", { name: new RegExp(rootName) }).first()).toBeVisible({ timeout: 15000 });
    await page.getByRole("button", { name: new RegExp(rootName) }).first().click();

    page.once("dialog", (dialog) => dialog.accept());
    await page.getByRole("button", { name: "Move to Trash", exact: true }).click();
    await expect(trash.getByText(rootName, { exact: true })).toBeVisible({ timeout: 15000 });
    page.once("dialog", (dialog) => dialog.accept());
    await trash.getByRole("button", { name: "Delete permanently", exact: true }).click();
    await expect(trash.getByText(rootName, { exact: true })).toHaveCount(0, { timeout: 15000 });

    await page.getByRole("link", { name: "Tools", exact: true }).click();
    await page.locator('a[href="/tools/tasks"]').click();
    await expect(page.getByTestId("task-record").filter({ hasText: taskName })).toBeVisible({ timeout: 15000 });
  });

  test("permanent Page deletion preserves all known legacy record collections and Node subcollections", async ({ page }) => {
    test.setTimeout(60000);
    await login(page);

    const stamp = Date.now();
    const deletedPageName = "E2E Lifecycle Delete " + stamp;
    const survivingPageName = "E2E Lifecycle Survivor " + stamp;

    async function createAndOpenPage(name) {
      await page.locator('a[href="/pages"]').first().click();
      await page.getByPlaceholder("New Page name...").fill(name);
      await page.getByRole("button", { name: "Create Page" }).click();
      await expect(page.getByRole("heading", { name: `Page: ${name}` })).toBeVisible({ timeout: 15000 });
      await page.getByRole("link", { name: "Open Page", exact: true }).click();
      await expect(page).toHaveURL(/\/page\/[^/]+$/);
      return new URL(page.url()).pathname.split("/").filter(Boolean).at(-1);
    }

    const deletedPageId = await createAndOpenPage(deletedPageName);
    const survivingPageId = await createAndOpenPage(survivingPageName);

    const authResponse = await fetch("http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=demo-api-key", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: EMAIL, password: PASSWORD, returnSecureToken: true }),
    });
    expect(authResponse.ok).toBeTruthy();
    const identity = await authResponse.json();
    const base = "http://127.0.0.1:8080/v1/projects/demo-focusos/databases/(default)/documents";
    const authHeaders = { Authorization: `Bearer ${identity.idToken}`, "Content-Type": "application/json" };
    const collections = [
      "nodes", "activity", "tasks", "reminders", "timetables",
      "timetableCompletions", "deadlines", "habits", "habitLogs",
      "pomodoroSessions", "exerciseLogs",
    ];
    const fields = {
      pageId: { stringValue: deletedPageId },
      pageIds: { arrayValue: { values: [deletedPageId, survivingPageId].map((value) => ({ stringValue: value })) } },
      marker: { stringValue: `preserve-${stamp}` },
    };

    async function putDocument(path, documentFields) {
      const response = await fetch(`${base}/users/${identity.localId}/${path}`, {
        method: "PATCH",
        headers: authHeaders,
        body: JSON.stringify({ fields: documentFields }),
      });
      expect(response.ok, `Firestore seed failed for ${path}: ${await response.text()}`).toBeTruthy();
    }

    async function getDocument(path) {
      const response = await fetch(`${base}/users/${identity.localId}/${path}`, { headers: authHeaders });
      expect(response.ok, `Firestore read failed for ${path}: ${response.status}`).toBeTruthy();
      return response.json();
    }

    const nodeId = `lifecycle-node-${stamp}`;
    for (const collectionName of collections) {
      const id = `lifecycle-${stamp}`;
      const extraFields = collectionName === "nodes"
        ? {
            ...fields,
            name: { stringValue: "Lifecycle preservation Node" },
            moduleKey: { stringValue: "core" },
            parentId: { nullValue: null },
            path: { arrayValue: { values: [] } },
            archived: { booleanValue: false },
          }
        : fields;
      await putDocument(`${collectionName}/${collectionName === "nodes" ? nodeId : id}`, extraFields);
    }
    await putDocument(`nodes/${nodeId}/activity/history-${stamp}`, {
      type: { stringValue: "created" },
      message: { stringValue: "Preserve Node history" },
    });
    await putDocument(`nodes/${nodeId}/values/2026-10-18`, {
      values: { mapValue: { fields: { score: { integerValue: "42" } } } },
    });

    await page.locator('a[href="/pages"]').first().click();
    await page.getByRole("button", { name: new RegExp(deletedPageName) }).first().click();
    page.once("dialog", (dialog) => dialog.accept());
    await page.getByRole("button", { name: "Move to Trash", exact: true }).click();
    const trash = page.locator('section[aria-label="Trash"]');
    await expect(trash.getByText(deletedPageName, { exact: true })).toBeVisible({ timeout: 15000 });
    page.once("dialog", (dialog) => dialog.accept());
    await trash.getByRole("button", { name: "Delete permanently", exact: true }).click();
    await expect(trash.getByText(deletedPageName, { exact: true })).toHaveCount(0, { timeout: 15000 });

    for (const collectionName of collections) {
      const id = collectionName === "nodes" ? nodeId : `lifecycle-${stamp}`;
      const record = await getDocument(`${collectionName}/${id}`);
      expect(record.fields.marker.stringValue).toBe(`preserve-${stamp}`);
      expect(record.fields.pageId.stringValue).toBe(survivingPageId);
      expect(record.fields.pageIds.arrayValue.values.map((item) => item.stringValue)).toEqual([survivingPageId]);
    }
    const nodeHistory = await getDocument(`nodes/${nodeId}/activity/history-${stamp}`);
    expect(nodeHistory.fields.message.stringValue).toBe("Preserve Node history");
    const nodeValue = await getDocument(`nodes/${nodeId}/values/2026-10-18`);
    expect(nodeValue.fields.values.mapValue.fields.score.integerValue).toBe("42");
    const survivingPage = await getDocument(`pages/${survivingPageId}`);
    expect(survivingPage.fields.name.stringValue).toBe(survivingPageName);
  });

  test("a task can be associated with multiple Pages and remains the same shared record", async ({ page }) => {
    await login(page);

    const stamp = Date.now();
    const firstPageName = "E2E Association First " + stamp;
    const secondPageName = "E2E Association Second " + stamp;
    const taskName = "E2E Shared Association Task " + stamp;
    const sentinelTaskName = "E2E First Page Only Task " + stamp;

    await page.locator('a[href="/pages"]').first().click();
    await page.getByPlaceholder("New Page name...").fill(firstPageName);
    await page.getByRole("button", { name: "Create Page" }).click();
    await expect(page.getByRole("heading", { name: `Page: ${firstPageName}` })).toBeVisible({ timeout: 15000 });
    await page.getByRole("combobox", { name: "Tool to add" }).selectOption("tasks");
    await page.getByRole("button", { name: "Add tool view" }).click();
    await page.getByRole("button", { name: "Save Page" }).click();
    await expect(page.getByRole("button", { name: /Saved/ })).toBeVisible({ timeout: 15000 });

    await page.getByPlaceholder("New Page name...").fill(secondPageName);
    await page.getByRole("button", { name: "Create Page" }).click();
    await expect(page.getByRole("heading", { name: `Page: ${secondPageName}` })).toBeVisible({ timeout: 15000 });
    await page.getByRole("combobox", { name: "Tool to add" }).selectOption("tasks");
    await page.getByRole("button", { name: "Add tool view" }).click();
    await page.getByRole("button", { name: "Save Page" }).click();
    await expect(page.getByRole("button", { name: /Saved/ })).toBeVisible({ timeout: 15000 });
    await expect(page.getByRole("link", { name: firstPageName, exact: true })).toHaveCount(0);
    await expect(page.getByRole("link", { name: secondPageName, exact: true })).toHaveCount(0);

    await page.getByRole("button", { name: new RegExp(firstPageName) }).first().click();
    await page.getByRole("link", { name: "Open Page", exact: true }).click();
    await expect(page.getByRole("heading", { name: firstPageName, exact: true })).toBeVisible();
    await page.locator("details").filter({ hasText: "Page associations" }).locator("summary").click();

    const taskForm = page.locator("form").filter({ has: page.getByPlaceholder("Task name") });
    await taskForm.getByPlaceholder("Task name").fill(sentinelTaskName);
    await submitTaskForm(page, taskForm);
    await expect(page.getByTestId("task-record").filter({ hasText: sentinelTaskName })).toBeVisible({ timeout: 15000 });

    await page.getByLabel(`Associate task with ${secondPageName}`).check();
    await taskForm.getByPlaceholder("Task name").fill(taskName);
    await submitTaskForm(page, taskForm);
    const firstRecord = page.getByTestId("task-record").filter({ hasText: taskName });
    await expect(firstRecord).toBeVisible({ timeout: 15000 });
    const recordId = await firstRecord.getAttribute("data-record-id");

    await page.locator('a[href="/pages"]').first().click();
    await page.getByRole("button", { name: new RegExp(secondPageName) }).first().click();
    await page.getByRole("link", { name: "Open Page", exact: true }).click();
    const secondRecord = page.getByTestId("task-record").filter({ hasText: taskName });
    await expect(secondRecord).toBeVisible({ timeout: 15000 });
    await expect(secondRecord).toHaveAttribute("data-record-id", recordId);

    await secondRecord.getByText("Page links (2)", { exact: true }).click();
    await page.getByLabel(`Associate ${taskName} with ${firstPageName}`).uncheck();
    await secondRecord.getByRole("button", { name: "Save links", exact: true }).click();
    await expect(secondRecord.getByRole("button", { name: "Saved", exact: true })).toBeVisible({ timeout: 15000 });
    await expect(secondRecord.getByText("Page links (1)", { exact: true })).toBeVisible({ timeout: 15000 });

    await page.locator('a[href="/pages"]').first().click();
    await page.getByRole("button", { name: new RegExp(firstPageName) }).first().click();
    await page.getByRole("link", { name: "Open Page", exact: true }).click();
    await expect(page.getByTestId("task-record").filter({ hasText: sentinelTaskName })).toBeVisible({ timeout: 15000 });
    await expect(page.getByTestId("task-record").filter({ hasText: taskName })).toHaveCount(0, { timeout: 15000 });

    await page.locator('a[href="/pages"]').first().click();
    await page.getByRole("button", { name: new RegExp(secondPageName) }).first().click();
    await page.getByRole("link", { name: "Open Page", exact: true }).click();
    await secondRecord.getByText("Page links (1)", { exact: true }).click();
    await page.getByLabel(`Associate ${taskName} with ${firstPageName}`).check();
    await secondRecord.getByRole("button", { name: "Save links", exact: true }).click();
    await expect(secondRecord.getByRole("button", { name: "Saved", exact: true })).toBeVisible({ timeout: 15000 });
    await expect(secondRecord.getByText("Page links (2)", { exact: true })).toBeVisible({ timeout: 15000 });
    await page.locator('a[href="/pages"]').first().click();
    await page.getByRole("button", { name: new RegExp(firstPageName) }).first().click();
    await page.getByRole("link", { name: "Open Page", exact: true }).click();
    await expect(page.getByTestId("task-record").filter({ hasText: taskName })).toBeVisible({ timeout: 15000 });

    await page.locator('a[href="/pages"]').first().click();
    await page.getByRole("button", { name: new RegExp(firstPageName) }).first().click();
    page.once("dialog", (dialog) => dialog.accept());
    await page.getByRole("button", { name: "Move to Trash", exact: true }).click();
    const trash = page.locator('section[aria-label="Trash"]');
    await expect(trash.getByText(firstPageName, { exact: true })).toBeVisible({ timeout: 15000 });
    page.once("dialog", (dialog) => dialog.accept());
    await trash.getByRole("button", { name: "Delete permanently", exact: true }).click();
    await expect(trash.getByText(firstPageName, { exact: true })).toHaveCount(0, { timeout: 15000 });

    await page.getByRole("button", { name: new RegExp(secondPageName) }).first().click();
    await page.getByRole("link", { name: "Open Page", exact: true }).click();
    const preservedRecord = page.getByTestId("task-record").filter({ hasText: taskName });
    await expect(preservedRecord).toBeVisible({ timeout: 15000 });
    await expect(preservedRecord.getByText("Page links (1)", { exact: true })).toBeVisible({ timeout: 15000 });
    await expect(preservedRecord).toHaveAttribute("data-record-id", recordId);
  });

  test("Page archive and restore preserve the Page and its child hierarchy", async ({ page }) => {
    await login(page);

    const rootName = "E2E Archive Root " + Date.now();
    const childName = "E2E Archive Child " + Date.now();
    await page.locator('a[href="/pages"]').first().click();
    await page.getByPlaceholder("New Page name...").fill(rootName);
    await page.getByRole("button", { name: "Create Page" }).click();
    await expect(page.getByRole("heading", { name: `Page: ${rootName}` })).toBeVisible({ timeout: 15000 });

    await page.getByPlaceholder(/New Page inside/).fill(childName);
    await page.getByRole("button", { name: "Add child" }).click();
    await expect(page.getByRole("heading", { name: `Child Page: ${childName}` })).toBeVisible({ timeout: 15000 });

    await page.getByRole("button", { name: new RegExp(rootName) }).first().click();
    await expect(page.getByRole("heading", { name: `Page: ${rootName}` })).toBeVisible();
    await page.getByRole("button", { name: "Archive Page", exact: true }).click();
    await expect(page.getByText("Archived Pages", { exact: true })).toBeVisible({ timeout: 15000 });
    const archived = page.locator("section").filter({ hasText: "Archived Pages" });
    await expect(archived.getByText(rootName, { exact: true })).toBeVisible();

    await archived.getByText(rootName, { exact: true }).locator("xpath=..").getByRole("button", { name: "Restore", exact: true }).click();
    await expect(page.getByRole("button", { name: new RegExp(rootName) }).first()).toBeVisible({ timeout: 15000 });
    await page.getByRole("button", { name: new RegExp(rootName) }).first().click();
    await expect(page.getByRole("heading", { name: `Page: ${rootName}` })).toBeVisible();
    await expect(page.getByRole("button", { name: new RegExp(childName) }).first()).toBeVisible();
  });

  test("restoring an archived Page preserves independently archived descendants", async ({ page }) => {
    await login(page);
    const rootName = "E2E Archive Parent " + Date.now();
    const childName = "E2E Independently Archived Child " + Date.now();

    await page.goto("/pages");
    await page.getByPlaceholder("New Page name...").fill(rootName);
    await page.getByRole("button", { name: "Create Page" }).click();
    await expect(page.getByRole("heading", { name: `Page: ${rootName}` })).toBeVisible({ timeout: 15000 });
    await page.getByPlaceholder(/New Page inside/).fill(childName);
    await page.getByRole("button", { name: "Add child" }).click();
    await expect(page.getByRole("heading", { name: `Child Page: ${childName}` })).toBeVisible({ timeout: 15000 });

    await page.getByRole("button", { name: new RegExp(childName) }).first().click();
    await page.getByRole("button", { name: "Archive Page", exact: true }).click();
    const archived = page.locator("section").filter({ hasText: "Archived Pages" });
    await expect(archived.getByText(childName, { exact: true })).toBeVisible({ timeout: 15000 });

    await page.getByRole("button", { name: new RegExp(rootName) }).first().click();
    await page.getByRole("button", { name: "Archive Page", exact: true }).click();
    await expect(archived.getByText(rootName, { exact: true })).toBeVisible({ timeout: 15000 });
    await expect(archived.getByText(childName, { exact: true })).toHaveCount(0);

    await archived.getByText(rootName, { exact: true }).locator("xpath=..").getByRole("button", { name: "Restore", exact: true }).click();
    await expect(page.getByRole("button", { name: new RegExp(rootName) }).first()).toBeVisible({ timeout: 15000 });
    await expect(archived.getByText(childName, { exact: true })).toBeVisible({ timeout: 15000 });

    await page.getByRole("button", { name: new RegExp(rootName) }).first().click();
    page.once("dialog", (dialog) => dialog.accept());
    await page.getByRole("button", { name: "Move to Trash", exact: true }).click();
    const trash = page.locator('section[aria-label="Trash"]');
    await expect(trash.getByText(rootName, { exact: true })).toBeVisible({ timeout: 15000 });
    await trash.getByText(rootName, { exact: true }).locator("xpath=..").getByRole("button", { name: "Restore", exact: true }).click();
    await expect(page.getByRole("button", { name: new RegExp(rootName) }).first()).toBeVisible({ timeout: 15000 });
    await expect(archived.getByText(childName, { exact: true })).toBeVisible({ timeout: 15000 });

    await archived.getByText(childName, { exact: true }).locator("xpath=..").getByRole("button", { name: "Restore", exact: true }).click();
    await expect(page.getByRole("button", { name: new RegExp(childName) }).first()).toBeVisible({ timeout: 15000 });
  });

  test("unarchiving a Page does not restore descendants already in Trash", async ({ page }) => {
    await login(page);
    const rootName = "E2E Archived Parent " + Date.now();
    const childName = "E2E Trashed Child " + Date.now();

    await page.goto("/pages");
    await page.getByPlaceholder("New Page name...").fill(rootName);
    await page.getByRole("button", { name: "Create Page" }).click();
    await expect(page.getByRole("heading", { name: `Page: ${rootName}` })).toBeVisible({ timeout: 15000 });
    await page.getByPlaceholder(/New Page inside/).fill(childName);
    await page.getByRole("button", { name: "Add child" }).click();
    await expect(page.getByRole("heading", { name: `Child Page: ${childName}` })).toBeVisible({ timeout: 15000 });

    page.once("dialog", (dialog) => dialog.accept());
    await page.getByRole("button", { name: "Move to Trash", exact: true }).click();
    const trash = page.locator('section[aria-label="Trash"]');
    await expect(trash.getByText(childName, { exact: true })).toBeVisible({ timeout: 15000 });

    await page.getByRole("button", { name: new RegExp(rootName) }).first().click();
    await page.getByRole("button", { name: "Archive Page", exact: true }).click();
    const archived = page.locator("section").filter({ hasText: "Archived Pages" });
    await expect(archived.getByText(rootName, { exact: true })).toBeVisible({ timeout: 15000 });
    await archived.getByText(rootName, { exact: true }).locator("xpath=..").getByRole("button", { name: "Restore", exact: true }).click();

    await expect(page.getByRole("button", { name: new RegExp(rootName) }).first()).toBeVisible({ timeout: 15000 });
    await expect(trash.getByText(childName, { exact: true })).toBeVisible({ timeout: 15000 });
    await expect(page.getByRole("button", { name: new RegExp(childName) })).toHaveCount(0);
  });

  test("moving a Page changes its parent without moving or deleting descendants", async ({ page }) => {
    await login(page);

    const rootName = "E2E Move Root " + Date.now();
    const childName = "E2E Move Child " + Date.now();
    const grandchildName = "E2E Move Grandchild " + Date.now();
    await page.locator('a[href="/pages"]').first().click();
    await page.getByPlaceholder("New Page name...").fill(rootName);
    await page.getByRole("button", { name: "Create Page" }).click();
    await expect(page.getByRole("heading", { name: `Page: ${rootName}` })).toBeVisible({ timeout: 15000 });

    await page.getByPlaceholder(/New Page inside/).fill(childName);
    await page.getByRole("button", { name: "Add child" }).click();
    await expect(page.getByRole("heading", { name: `Child Page: ${childName}` })).toBeVisible({ timeout: 15000 });

    await page.getByPlaceholder(/New Page inside/).fill(grandchildName);
    await page.getByRole("button", { name: "Add child" }).click();
    await expect(page.getByRole("heading", { name: `Child Page: ${grandchildName}` })).toBeVisible({ timeout: 15000 });

    await page.getByRole("button", { name: new RegExp(childName) }).first().click();
    await expect(page.getByRole("heading", { name: `Child Page: ${childName}` })).toBeVisible();
    await page.getByRole("combobox", { name: "Tool to add" }).selectOption("tasks");
    await page.getByRole("button", { name: "Add tool view" }).click();
    await page.getByRole("button", { name: "Save Page" }).click();
    await expect(page.getByRole("button", { name: /Saved/ })).toBeVisible({ timeout: 15000 });
    await page.getByRole("link", { name: "Open Page", exact: true }).click();

    const taskName = "E2E Task Preserved Across Page Move " + Date.now();
    const taskForm = page.locator("form").filter({ has: page.getByPlaceholder("Task name") });
    await taskForm.getByPlaceholder("Task name").fill(taskName);
    await submitTaskForm(page, taskForm);
    const taskRecord = page.getByTestId("task-record").filter({ hasText: taskName });
    await expect(taskRecord).toBeVisible({ timeout: 15000 });
    const taskRecordId = await taskRecord.getAttribute("data-record-id");

    await page.locator('a[href="/pages"]').first().click();
    await page.getByRole("button", { name: new RegExp(childName) }).first().click();
    await expect(page.getByRole("heading", { name: `Child Page: ${childName}` })).toBeVisible();
    await page.getByRole("combobox", { name: "New parent Page" }).selectOption("");
    await page.getByRole("button", { name: "Move Page", exact: true }).click();
    await expect(page.getByRole("heading", { name: `Page: ${childName}` })).toBeVisible({ timeout: 15000 });

    await page.getByRole("button", { name: new RegExp(grandchildName) }).first().waitFor({ state: "visible", timeout: 15000 });
    await page.getByRole("link", { name: "Open Page", exact: true }).click();
    const preservedTask = page.getByTestId("task-record").filter({ hasText: taskName });
    await expect(preservedTask).toBeVisible({ timeout: 15000 });
    await expect(preservedTask).toHaveAttribute("data-record-id", taskRecordId);
  });

  test("a Page view can display an unassociated standalone record without associating it", async ({ page }) => {
    await login(page);

    await page.getByRole("link", { name: "Tools", exact: true }).click();
    await page.locator('a[href="/tools/tasks"]').click();
    const taskName = "Unassociated Scope Task " + Date.now();
    await page.locator("label").filter({ hasText: /^Reminder/ }).locator("select").selectOption("daily");
    await page.getByPlaceholder("Task name").fill(taskName);
    await expect(page.getByLabel("Priority", { exact: true })).toBeVisible();
    await submitTaskForm(page);
    await expect(page.getByText(taskName, { exact: true })).toBeVisible({ timeout: 15000 });

    await page.locator('a[href="/pages"]').first().click();
    const pageName = "E2E Display Scope " + Date.now();
    await page.getByPlaceholder("New Page name...").fill(pageName);
    await page.getByRole("button", { name: "Create Page" }).click();
    await expect(page.getByRole("heading", { name: `Page: ${pageName}` })).toBeVisible({ timeout: 15000 });

    await page.getByRole("combobox", { name: "Tool to add" }).selectOption("tasks");
    await page.getByRole("button", { name: "Add tool view" }).click();
    await page.getByLabel("Record scope").nth(0).selectOption("all");
    await page.getByRole("button", { name: "Add tool view" }).click();

    await page.getByRole("button", { name: "Save Page" }).click();
    await expect(page.getByRole("button", { name: /Saved/ })).toBeVisible({ timeout: 15000 });
    await page.getByRole("link", { name: "Open Page" }).click();
    await expect(page.getByRole("heading", { name: pageName, exact: true })).toBeVisible();

    await expect(page.getByPlaceholder("Task name")).toHaveCount(2);
    const visibleTask = page.getByTestId("task-record").filter({ hasText: taskName });
    await expect(visibleTask).toHaveCount(1, { timeout: 15000 });
    const originalRecordId = await visibleTask.getAttribute("data-record-id");
    await page.getByRole("button", { name: `Complete task: ${taskName}` }).click();
    await expect.poll(async () => page.getByTestId("task-record").filter({ hasText: taskName }).getAttribute("data-record-id")).not.toBe(originalRecordId);
    await expect(page.getByTestId("task-record").filter({ hasText: taskName })).toHaveCount(1);
  });

  test("a Page can show two independent Tasks views over the same records", async ({ page }) => {
    await login(page);

    const pageName = "E2E Tool Views " + Date.now();
    await page.locator('a[href="/pages"]').first().click();
    await page.getByPlaceholder("New Page name...").fill(pageName);
    await page.getByRole("button", { name: "Create Page" }).click();
    await expect(page.getByRole("heading", { name: `Page: ${pageName}` })).toBeVisible({ timeout: 15000 });

    await page.getByRole("combobox", { name: "Tool to add" }).selectOption("tasks");
    await page.getByRole("button", { name: "Add tool view" }).click();
    await page.getByRole("combobox", { name: "Tool to add" }).selectOption("focus");
    await page.getByRole("button", { name: "Add tool view" }).click();
    await expect(page.getByText("Placement 1")).toBeVisible();
    await expect(page.getByText("Placement 2")).toBeVisible();
    await page.getByRole("button", { name: "Duplicate Tasks view" }).click();
    await expect(page.getByText("Placement 3")).toBeVisible();
    await page.getByRole("button", { name: "Move Focus Sessions view up" }).click();

    await page.getByRole("button", { name: "Save Page" }).click();
    await expect(page.getByRole("button", { name: /Saved/ })).toBeVisible({ timeout: 15000 });
    await page.getByRole("link", { name: "Open Page" }).click();
    await expect(page.getByRole("heading", { name: pageName, exact: true })).toBeVisible();

    await expect(page.getByPlaceholder("Task name")).toHaveCount(2);
    await expect(page.locator(".text-5xl")).toHaveCount(1);
    const taskName = "Shared View Task " + Date.now();
    await page.getByPlaceholder("Task name").nth(0).fill(taskName);
    await submitTaskForm(page, page.locator("form").filter({ has: page.getByPlaceholder("Task name") }).nth(0));
    const sharedRows = page.getByTestId("task-record").filter({ hasText: taskName });
    await expect(sharedRows).toHaveCount(2, { timeout: 15000 });
    const sharedRecordIds = await sharedRows.evaluateAll((rows) => rows.map((row) => row.getAttribute("data-record-id")));
    expect(new Set(sharedRecordIds).size).toBe(1, "both Task views must render the same persisted Activity record");
  });

  test("recurring Tasks create one deterministic next occurrence across retries", async ({ page }) => {
    await login(page);
    const pageName = "E2E Recurring Tasks " + Date.now();
    const taskName = "E2E Daily Task " + Date.now();
    await page.goto("/pages");
    await page.getByPlaceholder("New Page name...").fill(pageName);
    await page.getByRole("button", { name: "Create Page" }).click();
    await expect(page.getByRole("heading", { name: `Page: ${pageName}` })).toBeVisible({ timeout: 15000 });
    await page.getByRole("combobox", { name: "Tool to add" }).selectOption("tasks");
    await page.getByRole("button", { name: "Add tool view" }).click();
    await page.getByLabel("Task status").selectOption("all");
    await page.getByRole("button", { name: "Save Page" }).click();
    await expect(page.getByRole("button", { name: /Saved/ })).toBeVisible({ timeout: 15000 });
    await page.getByRole("link", { name: "Open Page" }).click();

    const taskForm = page.locator("form").filter({ has: page.getByPlaceholder("Task name") });
    await taskForm.getByPlaceholder("Task name").fill(taskName);
    await taskForm.getByLabel("Priority").selectOption("normal");
    await taskForm.getByLabel("Reminder").selectOption("daily");
    await submitTaskForm(page, taskForm);
    const taskRows = page.getByTestId("task-record").filter({ hasText: taskName });
    await expect(taskRows).toHaveCount(1, { timeout: 15000 });

    await taskRows.first().getByRole("button", { name: `Complete task: ${taskName}` }).click();
    await expect(taskRows).toHaveCount(2, { timeout: 15000 });
    await page.getByRole("button", { name: `Reopen task: ${taskName}` }).click();
    await taskRows.first().getByRole("button", { name: `Complete task: ${taskName}` }).click();
    await expect(taskRows).toHaveCount(2, { timeout: 15000 });
  });

  test("standalone Tasks opens without a Page and saves an unassociated task", async ({ page }) => {
    await login(page);

    await page.getByRole("link", { name: "Tools", exact: true }).click();
    await expect(page.getByRole("heading", { name: "Tools", exact: true })).toBeVisible();

    await page.locator('a[href="/tools/tasks"]').click();
    await expect(page).toHaveURL(/\/tools\/tasks$/);
    await expect(page.locator("header").getByRole("heading", { name: "Tasks", exact: true })).toBeVisible();
    await expect(page.getByText(/Standalone view · records are shared with Page views/)).toBeVisible();

    const taskName = "Standalone E2E Task " + Date.now();
    await page.getByPlaceholder("Task name").fill(taskName);
    await submitTaskForm(page);
    await expect(page.getByText(taskName, { exact: true })).toBeVisible({ timeout: 15000 });
  });

  test("Habits supports targets, idempotent check-ins, archive and shared Page views", async ({ page }) => {
    await login(page);
    await page.goto("/tools/habits");

    const originalName = "E2E Shared Habit " + Date.now();
    const editedName = originalName + " Updated";
    await page.getByPlaceholder("Habit name").fill(originalName);
    await page.getByLabel("Habit cadence").selectOption("weekly");
    await page.getByLabel("Habit target per period").fill("2");
    await page.getByRole("button", { name: "Add habit", exact: true }).click();
    await expect(page.getByText(originalName, { exact: true })).toBeVisible();
    await expect(page.getByText("0/2 this period", { exact: true })).toBeVisible();
    await expect(page.getByText(/No reminder/)).toBeVisible();

    await page.getByRole("button", { name: "Check in", exact: true }).click();
    await expect(page.getByText("1/2 this period", { exact: true })).toBeVisible();
    await expect(page.getByText("History (1 check-ins)", { exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: "Check in", exact: true })).toBeDisabled();

    await page.getByRole("button", { name: "Edit", exact: true }).click();
    await page.getByLabel("Edit habit name").fill(editedName);
    await page.getByLabel("Edit habit target").fill("3");
    await page.getByLabel("Edit habit reminder").fill("09:15");
    await page.getByRole("button", { name: "Save", exact: true }).click();
    await expect(page.getByText(editedName, { exact: true })).toBeVisible();
    await expect(page.getByText("1/3 this period", { exact: true })).toBeVisible();
    await expect(page.getByText(/09:15/)).toBeVisible();
    await expect(page.getByText("History (1 check-ins)", { exact: true })).toBeVisible();

    await page.getByRole("button", { name: "Archive", exact: true }).click();
    await expect(page.getByText(editedName, { exact: true })).toHaveCount(0);
    await page.getByLabel("Show archived").check();
    await expect(page.getByText(editedName, { exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Restore", exact: true }).click();
    await expect(page.getByText(editedName, { exact: true })).toBeVisible();

    const pageName = "E2E Habits Shared Page " + Date.now();
    await page.locator('a[href="/pages"]').first().click();
    await page.getByPlaceholder("New Page name...").fill(pageName);
    await page.getByRole("button", { name: "Create Page" }).click();
    await expect(page.getByRole("heading", { name: `Page: ${pageName}` })).toBeVisible({ timeout: 15000 });
    await page.getByRole("combobox", { name: "Tool to add" }).selectOption("habits");
    await page.getByRole("button", { name: "Add tool view" }).click();
    await page.getByLabel("Record scope").selectOption("all");
    await page.getByRole("button", { name: "Save Page" }).click();
    await expect(page.getByRole("button", { name: /Saved/ })).toBeVisible({ timeout: 15000 });
    await page.getByRole("link", { name: "Open Page" }).click();
    await expect(page.getByRole("heading", { name: pageName, exact: true })).toBeVisible();
    await expect(page.getByText(editedName, { exact: true })).toBeVisible();
    await expect(page.getByText("1/3 this period", { exact: true })).toBeVisible();

    await page.getByRole("button", { name: "Edit", exact: true }).click();
    await page.getByLabel("Edit habit name").fill(originalName + " Page Edit");
    await page.getByRole("button", { name: "Save", exact: true }).click();
    await expect(page.getByText(originalName + " Page Edit", { exact: true })).toBeVisible();

    await page.goto("/tools/habits");
    await expect(page.getByText(originalName + " Page Edit", { exact: true })).toBeVisible();
    await expect(page.getByText("1/3 this period", { exact: true })).toBeVisible();
  });

  test("standalone Pomodoro persists one session after completion and reload", async ({ page }) => {
    await login(page);
    await page.goto("/pomodoro");
    await expect(page.getByRole("heading", { name: "Pomodoro", exact: true })).toBeVisible();

    const readTodayMinutes = async () => {
      const text = await page.locator("header p").first().innerText();
      return Number(text.match(/Today:\s*(\d+)\s*min/)?.[1] || 0);
    };
    const before = await readTodayMinutes();

    await page.getByRole("button", { name: "Custom", exact: true }).click();
    await page.getByRole("spinbutton", { name: "Focus min" }).fill("1");
    await page.getByRole("spinbutton", { name: "Break min" }).fill("1");
    await expect(page.locator(".text-6xl")).toHaveText("01:00");

    await page.clock.install();
    await page.getByRole("button", { name: "Start", exact: true }).click();
    await page.clock.runFor(60_000);
    await expect(page.getByText("Break", { exact: true })).toBeVisible();
    await expect.poll(readTodayMinutes).toBe(before + 1);

    await page.reload();
    await expect.poll(readTodayMinutes).toBe(before + 1);
  });

  test("Page Focus view persists one completed session after reload", async ({ page }) => {
    await login(page);

    const pageName = "E2E Focus Timer " + Date.now();
    await page.locator('a[href="/pages"]').first().click();
    await page.getByPlaceholder("New Page name...").fill(pageName);
    await page.getByRole("button", { name: "Create Page" }).click();
    await expect(page.getByRole("heading", { name: `Page: ${pageName}` })).toBeVisible({ timeout: 15000 });

    await page.getByRole("combobox", { name: "Tool to add" }).selectOption("focus");
    await page.getByRole("button", { name: "Add tool view" }).click();
    await page.getByLabel("Focus minutes").fill("1");
    await page.getByLabel("Break minutes").fill("1");
    await page.getByRole("button", { name: "Save Page" }).click();
    await expect(page.getByRole("button", { name: /Saved/ })).toBeVisible({ timeout: 15000 });
    await page.getByRole("link", { name: "Open Page" }).click();
    await expect(page.getByRole("heading", { name: pageName, exact: true })).toBeVisible();
    await expect(page.getByText("0 sessions", { exact: true })).toBeVisible();
    await expect(page.locator(".text-5xl")).toHaveText("01:00");

    await page.clock.install();
    await page.getByRole("button", { name: "Start", exact: true }).click();
    await page.clock.runFor(60_000);
    await expect(page.locator(".text-5xl")).toHaveText("01:00");
    await expect(page.getByText("1 sessions", { exact: true })).toBeVisible();
    await expect(page.getByText("1 min recorded.", { exact: true })).toBeVisible();

    await page.reload();
    await expect(page.getByRole("heading", { name: pageName, exact: true })).toBeVisible();
    await expect(page.getByText("1 sessions", { exact: true })).toBeVisible();
    await expect(page.getByText("1 min recorded.", { exact: true })).toBeVisible();
  });

  test("global tool defaults persist and Page views override them independently", async ({ page }) => {
    await login(page);

    await page.getByRole("link", { name: "Tools", exact: true }).click();
    const defaults = page.locator('section[aria-label="Global tool defaults"]');
    const focusDefaults = defaults.locator(".card").filter({ hasText: "Focus Sessions" });
    await focusDefaults.getByLabel("Focus minutes").fill("40");
    await focusDefaults.getByLabel("Break minutes").fill("8");
    await focusDefaults.getByRole("button", { name: "Save defaults" }).click();
    await expect(page.getByRole("status").filter({ hasText: "Global defaults saved." })).toBeVisible({ timeout: 15000 });
    await expect(focusDefaults.getByLabel("Focus minutes")).toHaveValue("40");
    await expect(focusDefaults.getByLabel("Break minutes")).toHaveValue("8");

    await page.reload();
    await expect(defaults.getByLabel("Focus minutes")).toHaveValue("40");
    await page.getByRole("link", { name: /Focus Sessions/ }).click();
    await expect(page.getByLabel("Focus", { exact: true })).toHaveValue("40");
    await expect(page.getByLabel("Break", { exact: true })).toHaveValue("8");

    await page.locator('a[href="/pages"]').first().click();
    const pageName = "E2E Focus Override " + Date.now();
    await page.getByPlaceholder("New Page name...").fill(pageName);
    await page.getByRole("button", { name: "Create Page" }).click();
    await expect(page.getByRole("heading", { name: `Page: ${pageName}` })).toBeVisible({ timeout: 15000 });
    await page.getByRole("combobox", { name: "Tool to add" }).selectOption("focus");
    await page.getByRole("button", { name: "Add tool view" }).click();
    await page.getByLabel("Focus minutes").fill("50");
    await page.getByRole("button", { name: "Save Page" }).click();
    await expect(page.getByRole("button", { name: /Saved/ })).toBeVisible({ timeout: 15000 });
    await page.getByRole("link", { name: "Open Page" }).click();
    await expect(page.getByRole("heading", { name: pageName, exact: true })).toBeVisible();
    await expect(page.getByLabel("Focus", { exact: true })).toHaveValue("50");
    await expect(page.getByLabel("Break", { exact: true })).toHaveValue("8");
  });

  test("Tasks Page views apply local sorting, grouping, layout, and visible-field settings", async ({ page }) => {
    await login(page);

    const pageName = "E2E Configurable View " + Date.now();
    await page.locator('a[href="/pages"]').first().click();
    await page.getByPlaceholder("New Page name...").fill(pageName);
    await page.getByRole("button", { name: "Create Page" }).click();
    await expect(page.getByRole("heading", { name: `Page: ${pageName}` })).toBeVisible({ timeout: 15000 });

    await page.getByRole("combobox", { name: "Tool to add" }).selectOption("tasks");
    await page.getByRole("button", { name: "Add tool view" }).click();
    await page.getByLabel("Record scope").selectOption("all");
    await page.getByLabel("Sort tasks by").selectOption("title");
    await page.getByLabel("Sort direction").selectOption("asc");
    await page.getByLabel("Group tasks by").selectOption("priority");
    await page.getByLabel("Task layout").selectOption("compact");
    await page.locator("label").filter({ hasText: "Show due date" }).locator('input[type="checkbox"]').uncheck();

    await page.getByRole("button", { name: "Save Page" }).click();
    await expect(page.getByRole("button", { name: /Saved/ })).toBeVisible({ timeout: 15000 });
    await page.getByRole("link", { name: "Open Page" }).click();
    await expect(page.getByRole("heading", { name: pageName, exact: true })).toBeVisible();

    const taskForm = page.locator("form").filter({ has: page.getByPlaceholder("Task name") });
    await taskForm.getByPlaceholder("Task name").fill("Alpha configurable task");
    await taskForm.locator("select").nth(0).selectOption("high");
    await submitTaskForm(page, taskForm);
    await expect(page.getByTestId("task-record").filter({ hasText: "Alpha configurable task" })).toBeVisible({ timeout: 15000 });

    const records = page.getByTestId("task-record");
    await expect(records.first()).toContainText("Alpha configurable task");
    await expect(records.first().locator("span")).toHaveCount(2);
    await expect(page.getByText("high", { exact: true }).first()).toBeVisible();
  });

  test("Tasks can be edited, filtered, completed, and reopened without changing record identity", async ({ page }) => {
    await login(page);

    const stamp = Date.now();
    const pageName = "E2E Task Lifecycle " + stamp;
    const taskName = "E2E Task Original " + stamp;
    const editedName = "E2E Task Edited " + stamp;
    const dueDate = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

    await page.locator('a[href="/pages"]').first().click();
    await page.getByPlaceholder("New Page name...").fill(pageName);
    await page.getByRole("button", { name: "Create Page" }).click();
    await expect(page.getByRole("heading", { name: `Page: ${pageName}` })).toBeVisible({ timeout: 15000 });
    await page.getByRole("combobox", { name: "Tool to add" }).selectOption("tasks");
    await page.getByRole("button", { name: "Add tool view" }).click();
    await page.getByLabel("Priority filter").selectOption("all");
    await page.getByLabel("Group tasks by").selectOption("status");
    await page.getByRole("button", { name: "Save Page" }).click();
    await expect(page.getByRole("button", { name: /Saved/ })).toBeVisible({ timeout: 15000 });
    await page.getByRole("link", { name: "Open Page", exact: true }).click();

    const taskForm = page.locator("form").filter({ has: page.getByPlaceholder("Task name") });
    await taskForm.getByPlaceholder("Task name").fill(taskName);
    await taskForm.locator("select").nth(0).selectOption("high");
    await submitTaskForm(page, taskForm);
    const originalRecord = page.getByTestId("task-record").filter({ hasText: taskName });
    await expect(originalRecord).toBeVisible({ timeout: 15000 });
    const recordId = await originalRecord.getAttribute("data-record-id");

    await originalRecord.getByText("Edit task", { exact: true }).click();
    await originalRecord.getByLabel(`Task title for ${taskName}`).fill(editedName);
    await originalRecord.getByLabel(`Due date for ${taskName}`).fill(dueDate);
    await originalRecord.getByLabel(`Priority for ${taskName}`).selectOption("low");
    await originalRecord.getByRole("button", { name: "Save task", exact: true }).click();
    const editedRecord = page.getByTestId("task-record").filter({ hasText: editedName });
    await expect(editedRecord.getByRole("button", { name: "Saved", exact: true })).toBeVisible({ timeout: 15000 });
    await expect(editedRecord).toHaveAttribute("data-record-id", recordId);
    await expect(editedRecord.getByLabel(`Due date for ${editedName}`)).toHaveValue(dueDate);
    await expect(editedRecord.getByText("low", { exact: true })).toBeVisible();

    await page.getByRole("button", { name: `Complete task: ${editedName}` }).click();
    await expect(editedRecord).toHaveCount(0, { timeout: 15000 });

    await page.locator('a[href="/pages"]').first().click();
    await page.getByRole("button", { name: new RegExp(pageName) }).first().click();
    await page.getByLabel("Task status").selectOption("completed");
    await page.getByRole("button", { name: "Save Page" }).click();
    await expect(page.getByRole("button", { name: /Saved/ })).toBeVisible({ timeout: 15000 });
    await page.getByRole("link", { name: "Open Page", exact: true }).click();

    const completedRecord = page.getByTestId("task-record").filter({ hasText: editedName });
    await expect(completedRecord).toBeVisible({ timeout: 15000 });
    await expect(page.getByRole("img", { name: `Completed task: ${editedName}` })).toBeVisible();
    await expect(page.getByText("completed", { exact: true }).first()).toBeVisible();
    await page.getByRole("button", { name: `Reopen task: ${editedName}` }).click();
    await expect(completedRecord).toHaveCount(0, { timeout: 15000 });

    await page.locator('a[href="/pages"]').first().click();
    await page.getByRole("button", { name: new RegExp(pageName) }).first().click();
    await page.getByLabel("Task status").selectOption("open");
    await page.getByRole("button", { name: "Save Page" }).click();
    await expect(page.getByRole("button", { name: /Saved/ })).toBeVisible({ timeout: 15000 });
    await page.getByRole("link", { name: "Open Page", exact: true }).click();

    const reopenedRecord = page.getByTestId("task-record").filter({ hasText: editedName });
    await expect(reopenedRecord).toBeVisible({ timeout: 15000 });
    await expect(reopenedRecord).toHaveAttribute("data-record-id", recordId);
    await expect(page.getByRole("button", { name: `Complete task: ${editedName}` })).toBeVisible();
  });

  test("@phase3 personal time format persists after reload", async ({ page }) => {
    await login(page);
    await page.goto("/settings/configuration");
    await expect(page.getByRole("heading", { name: "Settings", exact: true })).toBeVisible();

    const timeFormat = page.locator("label").filter({ hasText: /^Time format/ }).getByRole("combobox");
    await timeFormat.selectOption("12h");
    await page.getByLabel("First day of week").selectOption("1");
    await page.getByRole("button", { name: "Save personal settings" }).click();
    await expect(page.getByText("Saved ✓")).toBeVisible({ timeout: 15000 });

    await page.reload();
    await expect(page.locator("label").filter({ hasText: /^Time format/ }).getByRole("combobox")).toHaveValue("12h");
    await expect(page.getByLabel("First day of week")).toHaveValue("1");

    await page.goto("/calendar");
    await expect(page.getByTestId("calendar-weekday-header").locator("div")).toHaveText(["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]);
    await expect(page.getByText(/AH$/).first()).toBeVisible();
  });

  test("Tasks can be searched and safely archived without losing other records", async ({ page }) => {
    await login(page);
    await page.goto("/tools/tasks");
    await expect(page.getByRole("heading", { name: "Tasks", exact: true })).toBeVisible({ timeout: 15000 });

    const taskName = "E2E Search Archive Task " + Date.now();
    const taskForm = page.locator("form").filter({ has: page.getByPlaceholder("Task name") }).first();
    await taskForm.getByPlaceholder("Task name").fill(taskName);
    await taskForm.getByLabel("Priority").selectOption("normal");
    await taskForm.getByRole("button", { name: "Add task", exact: true }).click();

    const task = page.getByTestId("task-record").filter({ hasText: taskName });
    await expect(task).toBeVisible({ timeout: 15000 });
    await page.getByLabel("Search tasks").fill("no matching task");
    await expect(task).toHaveCount(0);
    await page.getByLabel("Search tasks").fill(taskName);
    await expect(task).toBeVisible();

    page.once("dialog", (confirmation) => confirmation.accept());
    await page.getByRole("button", { name: "Archive task: " + taskName, exact: true }).click();
    await expect(task).toHaveCount(0);
    await page.reload();
    await expect(page.getByTestId("task-record").filter({ hasText: taskName })).toHaveCount(0);
    await page.getByLabel("Show archived").check();
    const archivedTask = page.getByTestId("task-record").filter({ hasText: taskName });
    await expect(archivedTask).toBeVisible();
    await archivedTask.getByRole("button", { name: "Restore task: " + taskName, exact: true }).click();
    await expect(archivedTask).toBeVisible();
  });

  test("Dashboard layouts and widgets create, configure, duplicate, remove and persist", async ({ page }) => {
    await login(page);
    await page.goto("/settings/configuration");
    const layouts = page.getByLabel("Dashboard layout");
    await expect(layouts).toBeVisible({ timeout: 15000 });
    const initialCount = await layouts.locator("option").count();

    await page.getByRole("button", { name: "New layout", exact: true }).click();
    await expect(layouts.locator("option")).toHaveCount(initialCount + 1);
    const newLayoutId = await layouts.inputValue();
    await page.getByPlaceholder("Dashboard").fill("E2E Dashboard Layout");
    await page.getByLabel("Add dashboard widget").selectOption("counter");

    const counter = page.getByRole("group", { name: "Dashboard widget Counter" });
    await expect(counter).toBeVisible();
    await counter.getByPlaceholder("Counter").fill("E2E Daily Counter");
    const widgetOrderBefore = await page.locator('[aria-label^="Dashboard widget "]').evaluateAll((elements) => elements.map((element) => element.getAttribute("aria-label")));
    await counter.getByRole("button", { name: "Move Counter up", exact: true }).click();
    const widgetOrderAfter = await page.locator('[aria-label^="Dashboard widget "]').evaluateAll((elements) => elements.map((element) => element.getAttribute("aria-label")));
    expect(widgetOrderAfter.indexOf("Dashboard widget Counter")).toBe(widgetOrderBefore.indexOf("Dashboard widget Counter") - 1);
    await counter.getByLabel("Collapsed").check();
    await counter.getByRole("button", { name: "Duplicate Counter", exact: true }).click();
    await expect(page.getByRole("group", { name: "Dashboard widget Counter" })).toHaveCount(2);
    await page.getByRole("group", { name: "Dashboard widget Counter" }).nth(1).getByRole("button", { name: "Remove Counter", exact: true }).click();
    await expect(page.getByRole("group", { name: "Dashboard widget Counter" })).toHaveCount(1);

    await page.getByRole("button", { name: "Save personal settings", exact: true }).click();
    await expect(page.getByText("Saved ✓", { exact: true })).toBeVisible({ timeout: 15000 });
    await page.reload();
    await expect(page.getByLabel("Dashboard layout")).toHaveValue(newLayoutId);
    await expect(page.getByPlaceholder("Dashboard")).toHaveValue("E2E Dashboard Layout");
    const persistedCounter = page.getByRole("group", { name: "Dashboard widget Counter" });
    await expect(persistedCounter.getByPlaceholder("Counter")).toHaveValue("E2E Daily Counter");
    await expect(persistedCounter.getByLabel("Collapsed")).toBeChecked();

    page.once("dialog", (confirmation) => confirmation.accept());
    await page.getByRole("button", { name: "Delete layout", exact: true }).click();
    await expect(page.getByLabel("Dashboard layout").locator("option")).toHaveCount(initialCount);
    await page.getByRole("button", { name: "Save personal settings", exact: true }).click();
    await expect(page.getByText("Saved ✓", { exact: true })).toBeVisible({ timeout: 15000 });
    await page.reload();
    await expect(page.getByLabel("Dashboard layout").locator("option")).toHaveCount(initialCount);
    await expect(page.getByLabel("Dashboard layout").locator("option")).not.toContainText("E2E Dashboard Layout");
  });

  test("Workouts support dated records, units, editing and persistence", async ({ page }) => {
    await login(page);
    await page.goto("/tools/workout");
    await expect(page.getByRole("heading", { name: "Workouts", exact: true })).toBeVisible({ timeout: 15000 });

    const exercise = "E2E Workout " + Date.now();
    const workoutDate = await page.getByLabel("Workout date").inputValue();
    await page.getByPlaceholder("Exercise").fill(exercise);
    await page.getByPlaceholder("Sets").fill("3");
    await page.getByPlaceholder("Reps").fill("8");
    await page.getByPlaceholder("Load").fill("40");
    await page.getByLabel("Load unit").selectOption("lb");
    await page.getByPlaceholder("Minutes").fill("30");
    await page.getByRole("button", { name: "Add workout", exact: true }).click();

    const workoutRows = page.getByRole("group", { name: "Workout " + exercise + " " + workoutDate });
    await expect(workoutRows).toHaveCount(1, { timeout: 15000 });
    await expect(workoutRows.first()).toContainText("3×8 · 40 lb · 30m");

    // A second intentional submission with the same values is a new record.
    await page.getByPlaceholder("Exercise").fill(exercise);
    await page.getByLabel("Workout date").fill(workoutDate);
    await page.getByPlaceholder("Sets").fill("3");
    await page.getByPlaceholder("Reps").fill("8");
    await page.getByPlaceholder("Load").fill("40");
    await page.getByLabel("Load unit").selectOption("lb");
    await page.getByPlaceholder("Minutes").fill("30");
    await page.getByRole("button", { name: "Add workout", exact: true }).click();
    await expect(workoutRows).toHaveCount(2, { timeout: 15000 });

    const workoutRow = workoutRows.first();
    await workoutRow.getByRole("button", { name: "Edit", exact: true }).click();
    await page.getByPlaceholder("Reps").fill("10");
    await page.getByLabel("Load unit").selectOption("kg");
    await page.getByRole("button", { name: "Save changes", exact: true }).click();
    await expect(workoutRow).toContainText("3×10 · 40 kg · 30m", { timeout: 15000 });
    await expect(page.getByRole("button", { name: "Add workout", exact: true })).toBeVisible({ timeout: 15000 });

    await page.reload();
    await expect(page.getByRole("group", { name: "Workout " + exercise + " " + workoutDate }).filter({ hasText: "3×10 · 40 kg · 30m" })).toHaveCount(1, { timeout: 15000 });
  });

  test("Measurements support dated values, units, Node/Goal associations, editing and persistence", async ({ page }) => {
    await login(page);

    const goalName = "E2E Measurement Goal " + Date.now();
    await page.goto("/tools/goals");
    await expect(page.getByRole("heading", { name: "Goals", exact: true })).toBeVisible({ timeout: 15000 });
    await page.getByPlaceholder("Goal").fill(goalName);
    await page.getByPlaceholder("Target").fill("10");
    await page.getByRole("button", { name: "Add goal", exact: true }).click();
    await expect(page.getByRole("group", { name: "Goal " + goalName })).toBeVisible({ timeout: 15000 });

    const nodeName = "E2E Measurement Node " + Date.now();
    await page.goto("/study");
    await page.getByPlaceholder("e.g. Neural Networks").fill(nodeName);
    await page.getByRole("button", { name: "Create", exact: true }).click();
    await expect(page.getByRole("heading", { name: nodeName, exact: true })).toBeVisible({ timeout: 15000 });

    await page.goto("/tools/measurements");
    await expect(page.getByRole("heading", { name: "Measurements", exact: true })).toBeVisible({ timeout: 15000 });
    const measurementName = "E2E Measurement " + Date.now();
    const measurementDate = await page.getByLabel("Measurement date").inputValue();
    await page.getByPlaceholder("Measurement name").fill(measurementName);
    await page.getByPlaceholder("Value").fill("70");
    await page.getByPlaceholder("Unit").fill("kg");
    const nodeSelect = page.getByLabel("Measurement Node", { exact: true });
    const goalSelect = page.getByLabel("Measurement Goal", { exact: true });
    await nodeSelect.selectOption({ label: nodeName });
    await goalSelect.selectOption({ label: goalName });
    const nodeId = await nodeSelect.inputValue();
    const goalId = await goalSelect.inputValue();
    await page.getByRole("button", { name: "Log measurement", exact: true }).click();

    const measurementRow = page.getByRole("group", { name: "Measurement " + measurementName + " " + measurementDate });
    await expect(measurementRow).toBeVisible({ timeout: 15000 });
    await expect(measurementRow).toContainText("70 kg");

    const previousDateObject = new Date(measurementDate + "T00:00:00.000Z");
    previousDateObject.setUTCDate(previousDateObject.getUTCDate() - 1);
    const previousDate = previousDateObject.toISOString().slice(0, 10);
    await page.getByPlaceholder("Measurement name").fill(measurementName);
    await page.getByPlaceholder("Value").fill("72");
    await page.getByPlaceholder("Unit").fill("kg");
    await page.getByLabel("Measurement date").fill(previousDate);
    await nodeSelect.selectOption({ label: nodeName });
    await goalSelect.selectOption({ label: goalName });
    await page.getByRole("button", { name: "Log measurement", exact: true }).click();
    await expect(measurementRow).toContainText("-2 kg since previous", { timeout: 15000 });

    await measurementRow.getByRole("button", { name: "Edit", exact: true }).click();
    await expect(nodeSelect).toHaveValue(nodeId);
    await expect(goalSelect).toHaveValue(goalId);
    await page.getByPlaceholder("Value").fill("69.5");
    await page.getByPlaceholder("Unit").fill("kg");
    await page.getByRole("button", { name: "Save changes", exact: true }).click();
    await expect(measurementRow).toContainText("69.5 kg", { timeout: 15000 });

    await page.reload();
    const persistedRow = page.getByRole("group", { name: "Measurement " + measurementName + " " + measurementDate });
    await expect(persistedRow).toContainText("69.5 kg", { timeout: 15000 });
    await persistedRow.getByRole("button", { name: "Edit", exact: true }).click();
    await expect(page.getByLabel("Measurement Node", { exact: true })).toHaveValue(nodeId);
    await expect(page.getByLabel("Measurement Goal", { exact: true })).toHaveValue(goalId);
  });

  test("Goals support target progress, date range, Node association, status, editing, archive and history persistence", async ({ page }) => {
    await login(page);
    const nodeName = "E2E Goal Node " + Date.now();
    await page.goto("/study");
    await page.getByPlaceholder("e.g. Neural Networks").fill(nodeName);
    await page.getByRole("button", { name: "Create", exact: true }).click();
    await expect(page.getByRole("heading", { name: nodeName, exact: true })).toBeVisible({ timeout: 15000 });

    await page.goto("/tools/goals");
    await expect(page.getByRole("heading", { name: "Goals", exact: true })).toBeVisible({ timeout: 15000 });

    const goalName = "E2E Goal " + Date.now();
    const updatedName = goalName + " updated";
    const startDate = await page.getByLabel("Goal start date").inputValue();
    const end = new Date(startDate + "T00:00:00.000Z");
    end.setUTCDate(end.getUTCDate() + 30);
    const targetDate = end.toISOString().slice(0, 10);
    const goalNode = page.getByLabel("Goal Node", { exact: true });
    await goalNode.selectOption({ label: nodeName });
    const nodeId = await goalNode.inputValue();
    await page.getByPlaceholder("Goal").fill(goalName);
    await page.getByPlaceholder("Target").fill("10");
    await page.getByPlaceholder("Unit").fill("pages");
    await page.getByLabel("Goal period").selectOption("monthly");
    await page.getByLabel("Goal target date").fill(targetDate);
    await page.getByRole("button", { name: "Add goal", exact: true }).click();

    const goalRow = page.getByRole("group", { name: "Goal " + goalName });
    await expect(goalRow).toBeVisible({ timeout: 15000 });
    const progressInput = goalRow.getByLabel("Progress for " + goalName);
    await progressInput.fill("5");
    await goalRow.getByRole("button", { name: "Log", exact: true }).click();
    await expect(goalRow).toContainText("5 / 10 pages", { timeout: 15000 });
    // A second intentional log with the same value is a distinct user action,
    // not a retry of the previous attempt.
    await progressInput.fill("5");
    await goalRow.getByRole("button", { name: "Log", exact: true }).click();
    await expect(goalRow).toContainText("10 / 10 pages", { timeout: 15000 });

    await goalRow.getByRole("button", { name: "Complete", exact: true }).click();
    await expect(goalRow).toContainText("Completed", { timeout: 15000 });
    await goalRow.getByRole("button", { name: "Reopen", exact: true }).click();
    await expect(goalRow).toContainText("Target reached", { timeout: 15000 });
    await expect(goalRow.getByRole("button", { name: "Complete", exact: true })).toBeVisible();

    await goalRow.getByRole("button", { name: "Edit", exact: true }).click();
    await page.getByPlaceholder("Goal").fill(updatedName);
    await page.getByPlaceholder("Target").fill("20");
    await expect(page.getByLabel("Goal start date")).toHaveValue(startDate);
    await expect(page.getByLabel("Goal target date")).toHaveValue(targetDate);
    await expect(goalNode).toHaveValue(nodeId);
    await page.getByRole("button", { name: "Save changes", exact: true }).click();
    const updatedGoalRow = page.getByRole("group", { name: "Goal " + updatedName });
    await expect(updatedGoalRow).toBeVisible({ timeout: 15000 });
    const history = page.getByRole("region", { name: "Goal progress history" });
    await expect(history.getByText(goalName, { exact: true })).toHaveCount(2, { timeout: 5000 });

    await page.reload();
    const persistedGoal = page.getByRole("group", { name: "Goal " + updatedName });
    await expect(persistedGoal).toBeVisible({ timeout: 15000 });
    await persistedGoal.getByRole("button", { name: "Edit", exact: true }).click();
    await expect(page.getByLabel("Goal start date")).toHaveValue(startDate);
    await expect(page.getByLabel("Goal target date")).toHaveValue(targetDate);
    await expect(page.getByLabel("Goal Node", { exact: true })).toHaveValue(nodeId);

    page.once("dialog", (confirmation) => confirmation.accept());
    await persistedGoal.getByRole("button", { name: "Archive", exact: true }).click();
    await expect(persistedGoal).toHaveCount(0);
    await page.reload();
    await expect(page.getByRole("region", { name: "Goal progress history" }).getByText(goalName, { exact: true })).toHaveCount(2, { timeout: 15000 });
    await expect(page.getByRole("group", { name: "Goal " + updatedName })).toHaveCount(0);
  });

  test("Page save failures remain visible and preserve the unsaved draft", async ({ page }) => {
    await login(page);
    await page.goto("/pages");
    const pageName = "E2E Save Error " + Date.now();
    await page.getByPlaceholder("New Page name...").fill(pageName);
    await page.getByRole("button", { name: "Create Page", exact: true }).click();
    await expect(page.getByRole("heading", { name: "Page: " + pageName, exact: true })).toBeVisible({ timeout: 15000 });

    const sidebarOrder = page.getByLabel("Sidebar order");
    const nextOrder = Number(await sidebarOrder.inputValue()) + 1;
    await sidebarOrder.fill(String(nextOrder));
    await page.evaluate(() => { window.__FOCUSOS_E2E_FAIL_NEXT_PAGE_SAVE__ = true; });
    await page.getByRole("button", { name: "Save Page", exact: true }).click();
    await expect(page.getByRole("alert")).toContainText("PERMISSION_DENIED", { timeout: 15000 });
    await expect(sidebarOrder).toHaveValue(String(nextOrder));
  });

  test("@phase3 language options match translations and RTL preferences persist", async ({ page }) => {
    await login(page);
    await page.goto("/settings/configuration");
    const language = page.getByLabel("Language");
    await expect(language).toBeVisible({ timeout: 15000 });
    const languageValues = await language.locator("option").evaluateAll((options) => options.map((option) => option.value));
    expect(languageValues).toEqual(["en", "ur", "hi", "ar", "te", "bn"]);
    const languageLabels = await language.locator("option").evaluateAll((options) => Object.fromEntries(options.map((option) => [option.value, option.textContent])));
    for (const code of ["ur", "hi", "ar", "te", "bn"]) expect(languageLabels[code]).toMatch(/partial|جزوی|आंशिक|جزئية|పాక్షిక|আংশিক/i);

    await language.selectOption("ur");
    await page.getByRole("button", { name: "Save personal settings", exact: true }).click();
    await expect.poll(() => page.evaluate(() => document.documentElement.dir)).toBe("rtl");
    await page.reload();
    await expect(page.getByLabel("Language")).toHaveValue("ur");
    await expect.poll(() => page.evaluate(() => document.documentElement.lang)).toBe("ur");

    await page.getByLabel("Language").selectOption("en");
    await page.getByLabel("Regional format").selectOption("en-US");
    await page.getByLabel("Time zone").selectOption("America/New_York");
    await page.getByRole("button", { name: "Save personal settings", exact: true }).click();
    await expect.poll(() => page.evaluate(() => document.documentElement.dir)).toBe("ltr");
    await expect.poll(() => page.evaluate(() => document.documentElement.dataset.timeZone)).toBe("America/New_York");
    await page.reload();
    await expect(page.getByLabel("Regional format")).toHaveValue("en-US");
    await expect(page.getByLabel("Time zone")).toHaveValue("America/New_York");
    await expect.poll(() => page.evaluate(() => document.documentElement.dataset.timeZone)).toBe("America/New_York");

    await page.getByLabel("Regional format").selectOption("en-IN");
    await page.getByLabel("Time zone").selectOption("Asia/Kolkata");
    await page.getByRole("button", { name: "Save personal settings", exact: true }).click();
    await expect.poll(() => page.evaluate(() => document.documentElement.dataset.timeZone)).toBe("Asia/Kolkata");
  });

  test("@phase3 keyboard focus is visible and reduced-motion preference is respected", async ({ page }) => {
    await login(page);
    await page.goto("/calendar");
    const pageFilter = page.getByLabel("Filter calendar by Page");
    await expect(pageFilter).toBeVisible({ timeout: 15000 });
    await pageFilter.focus();
    await page.keyboard.press("ArrowDown");
    const focusStyle = await pageFilter.evaluate((element) => {
      const style = getComputedStyle(element);
      return { outlineStyle: style.outlineStyle, outlineWidth: style.outlineWidth };
    });
    expect(focusStyle.outlineStyle).not.toBe("none");
    expect(Number.parseFloat(focusStyle.outlineWidth)).toBeGreaterThan(0);

    await page.emulateMedia({ reducedMotion: "reduce" });
    const animationDuration = await page.evaluate(() => {
      const probe = document.createElement("div");
      probe.className = "focusos-page-enter";
      document.body.append(probe);
      const duration = getComputedStyle(probe).animationDuration;
      probe.remove();
      return duration;
    });
    expect(Number.parseFloat(animationDuration)).toBeLessThanOrEqual(0.00001);
  });

  test("@phase3 core forms expose accessible names on primary work surfaces", async ({ page }) => {
    await login(page);
    const routes = [
      "/pages",
      "/tools",
      "/tools/tasks",
      "/tools/focus",
      "/tools/timeTracking",
      "/tools/habits",
      "/tools/goals",
      "/tools/workout",
      "/tools/measurements",
      "/study",
      "/timetables",
      "/pomodoro",
      "/exercise",
      "/habits",
      "/settings",
      "/settings/configuration",
      "/calendar",
    ];

    for (const route of routes) {
      await page.goto(route);
      if (route === "/calendar") {
        await page.getByRole("button", { name: "Event", exact: true }).click();
        await expect(page.getByRole("dialog")).toBeVisible({ timeout: 10000 });
      }
      if (route === "/timetables") {
        await page.getByRole("button", { name: "New Timetable", exact: true }).click();
      }
      if (route === "/pomodoro") {
        await page.getByRole("button", { name: "Custom", exact: true }).click();
      }
      await expect(page.getByRole("main")).toHaveCount(1);
      const unlabeled = await page.locator('input:visible:not([type="hidden"]), select:visible, textarea:visible').evaluateAll((elements) => elements
        .filter((element) => {
          const explicitName = element.getAttribute("aria-label")?.trim() || element.getAttribute("aria-labelledby")?.trim();
          const labelText = Array.from(element.labels || []).some((label) => label.textContent.trim());
          return !explicitName && !labelText;
        })
        .map((element) => ({
          tag: element.tagName.toLowerCase(),
          type: element.getAttribute("type"),
          placeholder: element.getAttribute("placeholder"),
        })));
      expect(unlabeled, `Unlabeled form controls on ${route}`).toEqual([]);

      const unnamedButtons = await page.locator("button:visible").evaluateAll((buttons) => buttons
        .filter((button) => {
          const explicitName = button.getAttribute("aria-label")?.trim() || button.getAttribute("aria-labelledby")?.trim() || button.getAttribute("title")?.trim();
          const textName = button.textContent.trim();
          return !explicitName && (!textName || /^[\p{P}\p{S}\s]+$/u.test(textName));
        })
        .map((button) => button.outerHTML.slice(0, 240)));
      expect(unnamedButtons, `Icon-only buttons without accessible names on ${route}`).toEqual([]);
    }
  });

  test("@phase3 primary work surfaces fit mobile, tablet and desktop viewports", async ({ page }) => {
    await login(page);
    const viewports = [
      { width: 320, height: 720 },
      { width: 375, height: 812 },
      { width: 768, height: 1024 },
      { width: 1280, height: 900 },
    ];
    const routes = ["/", "/pages", "/calendar", "/tools", "/settings", "/study", "/timetables"];
    for (const viewport of viewports) {
      await page.setViewportSize(viewport);
      for (const route of routes) {
        await page.goto(route);
        await expect(page.locator("#main-content")).toBeVisible({ timeout: 15000 });
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        expect(overflow, `Unexpected horizontal page overflow on ${route} at ${viewport.width}px`).toBeLessThanOrEqual(1);
      }
    }
  });

  test("standalone Timer records manual entries and retains values after reload", async ({ page }) => {
    await login(page);
    await page.goto("/tools/timeTracking");
    await expect(page.getByRole("heading", { name: "Timer", exact: true })).toBeVisible({ timeout: 15000 });
    await page.getByPlaceholder("Activity").fill("E2E manual time entry");
    await page.getByPlaceholder("Manual min").fill("15");
    await page.getByRole("button", { name: "Add manual", exact: true }).click();
    await expect(page.getByText("15 minutes recorded.", { exact: true })).toBeVisible({ timeout: 15000 });
    await page.reload();
    await expect(page.getByText("15 minutes recorded.", { exact: true })).toBeVisible({ timeout: 15000 });
  });

  test("Focus sessions retain Task/Node associations and persist exactly once", async ({ page }) => {
    await login(page);
    const nodeName = "E2E Focus Node " + Date.now();
    await page.goto("/study");
    await page.getByPlaceholder("e.g. Neural Networks").fill(nodeName);
    await page.getByRole("button", { name: "Create", exact: true }).click();
    await expect(page.getByRole("heading", { name: nodeName, exact: true })).toBeVisible({ timeout: 15000 });

    const taskName = "E2E Focus Task " + Date.now();
    await page.goto("/tools/tasks");
    await page.getByPlaceholder("Task name").fill(taskName);
    await submitTaskForm(page);
    await expect(page.getByText(taskName, { exact: true })).toBeVisible({ timeout: 15000 });

    await page.goto("/tools/focus");
    await expect(page.getByRole("heading", { name: "Focus Sessions", exact: true })).toBeVisible({ timeout: 15000 });

    const sessionCount = page.getByTestId("focus-session-count");
    await expect(sessionCount).toHaveAttribute("aria-busy", "false", { timeout: 15000 });
    const before = Number((await sessionCount.innerText()).split(" ")[0]);
    const taskSelect = page.getByRole("combobox", { name: "Focus Task", exact: true });
    const nodeSelect = page.getByRole("combobox", { name: "Focus Node", exact: true });
    await expect(taskSelect.locator("option").filter({ hasText: taskName })).toHaveCount(1, { timeout: 15000 });
    await expect(nodeSelect.locator("option").filter({ hasText: nodeName })).toHaveCount(1, { timeout: 15000 });
    await taskSelect.selectOption({ label: taskName });
    await nodeSelect.selectOption({ label: nodeName });
    const taskId = await taskSelect.inputValue();
    const nodeId = await nodeSelect.inputValue();
    await page.clock.install();
    await page.getByLabel("Focus", { exact: true }).fill("1");
    await page.getByLabel("Break", { exact: true }).fill("1");
    await expect(page.getByText("01:00", { exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Start", exact: true }).click();
    await page.clock.runFor(10000);
    await page.getByRole("button", { name: "Reset", exact: true }).click();
    await expect(page.getByText("01:00", { exact: true })).toBeVisible();
    await expect(sessionCount).toHaveText(`${before} sessions`);

    await page.getByRole("button", { name: "Start", exact: true }).click();
    await page.clock.runFor(20000);
    await page.getByRole("button", { name: "Pause", exact: true }).click();
    await expect(page.getByText("00:40", { exact: true })).toBeVisible();
    await page.clock.runFor(15000);
    await expect(page.getByText("00:40", { exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Start", exact: true }).click();
    await page.clock.runFor(41000);
    await expect(sessionCount).toHaveText(`${before + 1} sessions`, { timeout: 15000 });
    await expect(page.getByText("01:00", { exact: true })).toBeVisible();

    // Completing the break returns to focus without creating another session.
    await page.getByRole("button", { name: "Start", exact: true }).click();
    await page.clock.runFor(61000);
    await expect(page.getByLabel("Focus", { exact: true })).toBeVisible();
    await expect(sessionCount).toHaveText(`${before + 1} sessions`);

    await expect(page.getByRole("region", { name: "Focus session history" })).toContainText(taskName);
    await expect(page.getByRole("region", { name: "Focus session history" })).toContainText(nodeName);

    await page.reload();
    await expect(page.getByRole("heading", { name: "Focus Sessions", exact: true })).toBeVisible({ timeout: 15000 });
    await expect(page.getByText(`${before + 1} sessions`, { exact: true })).toBeVisible({ timeout: 15000 });
    await expect(page.getByRole("region", { name: "Focus session history" })).toContainText(taskName);
    await expect(page.getByRole("region", { name: "Focus session history" })).toContainText(nodeName);
    expect(taskId).toBeTruthy();
    expect(nodeId).toBeTruthy();
  });


  test("Calendar events support create, edit, recurrence, Node association and delete persistence", async ({ page }) => {
    await login(page);
    const linkedPageName = "E2E Calendar Page " + Date.now();
    await page.goto("/pages");
    await page.getByPlaceholder("New Page name...").fill(linkedPageName);
    await page.getByRole("button", { name: "Create Page", exact: true }).click();
    await expect(page.getByRole("heading", { name: `Page: ${linkedPageName}` })).toBeVisible({ timeout: 15000 });
    await page.goto("/study");
    const linkedNodeName = "E2E Calendar Node " + Date.now();
    await page.getByPlaceholder("e.g. Neural Networks").fill(linkedNodeName);
    await page.getByRole("button", { name: "Create", exact: true }).click();
    await expect(page.getByRole("heading", { name: linkedNodeName, exact: true })).toBeVisible({ timeout: 15000 });
    await page.goto("/calendar");
    await expect(page.getByRole("heading", { name: "Calendar", exact: true })).toBeVisible({ timeout: 15000 });

    const title = "E2E Calendar Event " + Date.now();
    const updatedTitle = title + " Updated";
    const eventTrigger = page.getByRole("button", { name: "Event", exact: true });
    await eventTrigger.focus();
    await eventTrigger.click();
    const eventDialog = page.getByRole("dialog");
    await expect(eventDialog).toBeVisible();
    await expect(page.getByPlaceholder("Event name")).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(eventDialog).toHaveCount(0);
    await expect(eventTrigger).toBeFocused();
    await eventTrigger.click();
    await expect(eventDialog).toBeVisible();
    await page.getByPlaceholder("Event name").fill(title);
    await page.getByLabel("Repeat").selectOption("weekly");
    const pageSelect = page.getByRole("combobox", { name: "Page", exact: true });
    await expect(pageSelect.locator("option").filter({ hasText: linkedPageName })).toHaveCount(1);
    await pageSelect.selectOption({ label: linkedPageName });
    const nodeSelect = page.getByRole("combobox", { name: "Node", exact: true });
    await expect(nodeSelect.locator("option").filter({ hasText: linkedNodeName })).toHaveCount(1);
    await nodeSelect.selectOption({ label: linkedNodeName });
    await page.getByRole("button", { name: "Save event", exact: true }).click();
    await expect(page.getByRole("button").filter({ hasText: title }).last()).toBeVisible({ timeout: 15000 });

    const generalTitle = "E2E General Event " + Date.now();
    await page.getByRole("button", { name: "Event", exact: true }).click();
    await page.getByPlaceholder("Event name").fill(generalTitle);
    await page.getByRole("button", { name: "Save event", exact: true }).click();
    await expect(page.getByRole("button").filter({ hasText: generalTitle }).last()).toBeVisible({ timeout: 15000 });

    const pageFilter = page.getByLabel("Filter calendar by Page", { exact: true });
    await pageFilter.selectOption({ label: linkedPageName });
    await expect(page.getByRole("button").filter({ hasText: title }).last()).toBeVisible();
    await expect(page.getByRole("button").filter({ hasText: generalTitle })).toHaveCount(0);
    await pageFilter.selectOption("all");
    await expect(page.getByRole("button").filter({ hasText: generalTitle }).last()).toBeVisible();

    const nodeFilter = page.getByLabel("Filter calendar by Node", { exact: true });
    await nodeFilter.selectOption({ label: linkedNodeName });
    await expect(page.getByRole("button").filter({ hasText: title }).last()).toBeVisible();
    await expect(page.getByRole("button").filter({ hasText: generalTitle })).toHaveCount(0);
    await pageFilter.selectOption({ label: linkedPageName });
    await expect(page.getByRole("button").filter({ hasText: title }).last()).toBeVisible();
    await pageFilter.selectOption("all");
    await expect(page.getByRole("button").filter({ hasText: title }).last()).toBeVisible();
    await nodeFilter.selectOption("all");
    await expect(page.getByRole("button").filter({ hasText: generalTitle }).last()).toBeVisible();

    await page.reload();
    const savedEvent = page.getByRole("button").filter({ hasText: title }).last();
    await expect(savedEvent).toBeVisible({ timeout: 15000 });
    await savedEvent.click();
    await expect(page.getByRole("heading", { name: "Edit event", exact: true })).toBeVisible();
    await expect(page.getByRole("combobox", { name: "Node", exact: true }).locator("option:checked")).toHaveText(linkedNodeName);
    await expect(page.getByRole("combobox", { name: "Page", exact: true }).locator("option:checked")).toHaveText(linkedPageName);
    await page.getByPlaceholder("Event name").fill(updatedTitle);
    await page.getByRole("button", { name: "Save event", exact: true }).click();
    await expect(page.getByRole("button").filter({ hasText: updatedTitle }).last()).toBeVisible({ timeout: 15000 });
    await page.getByRole("button").filter({ hasText: updatedTitle }).last().click();
    await expect(page.getByRole("heading", { name: "Edit event", exact: true })).toBeVisible();

    await expect(page.getByRole("button", { name: "Delete", exact: true })).toBeEnabled({ timeout: 15000 });
    page.once("dialog", (dialog) => dialog.accept());
    await page.getByRole("button", { name: "Delete", exact: true }).click();
    await expect(page.getByRole("button").filter({ hasText: updatedTitle })).toHaveCount(0);
  });


  test("user-created capabilities can be attached to Nodes and their values persist", async ({ page }) => {
    await login(page);
    const capabilityName = "E2E Custom Capability " + Date.now();
    const nodeName = "E2E Custom Capability Node " + Date.now();
    const fieldName = "Reference code";

    await page.goto("/settings/configuration");
    const capabilitySection = page.locator("section").filter({ has: page.getByRole("heading", { name: "Create your own capability", exact: true }) });
    await capabilitySection.getByPlaceholder("Capability name").fill(capabilityName);
    await capabilitySection.getByRole("button", { name: "Add custom field", exact: true }).click();
    await capabilitySection.getByLabel("Field name", { exact: true }).fill(fieldName);
    await capabilitySection.getByLabel("Required field", { exact: true }).check();
    await page.getByRole("button", { name: "Create capability", exact: true }).click();
    await expect(page.getByRole("button", { name: "Created ✓", exact: true })).toBeVisible({ timeout: 10000 });

    await page.goto("/study");
    await page.getByPlaceholder("e.g. Neural Networks").fill(nodeName);
    await page.getByRole("button", { name: "Create", exact: true }).click();
    await expect(page.getByRole("heading", { name: nodeName, exact: true })).toBeVisible({ timeout: 15000 });
    await page.getByRole("button", { name: new RegExp(nodeName) }).click();
    await page.getByRole("link", { name: "Open node", exact: true }).click();
    await page.getByRole("button", { name: /Identity/ }).click();
    await page.getByLabel(capabilityName, { exact: true }).check();
    await page.getByRole("button", { name: "Save identity", exact: true }).click();
    await expect(page.getByText(capabilityName, { exact: true }).first()).toBeVisible({ timeout: 15000 });

    const value = "FOCUS-" + Date.now();
    await expect(page.getByRole("textbox", { name: /Reference code/ })).toBeVisible();
    await page.getByRole("button", { name: "Save capability data", exact: true }).click();
    await expect(page.getByText(/Complete required capability fields/)).toBeVisible();
    await page.getByRole("textbox", { name: /Reference code/ }).fill(value);
    await page.getByRole("button", { name: "Save capability data", exact: true }).click();
    await expect(page.getByText("Capability data saved ✓", { exact: true })).toBeVisible({ timeout: 15000 });
    await page.reload();
    await expect(page.getByRole("heading", { name: nodeName, exact: true })).toBeVisible({ timeout: 15000 });
    await expect(page.getByRole("textbox", { name: /Reference code/ })).toHaveValue(value);
  });

  test("Study Nodes open in Node detail and retain hierarchy and capability configuration", async ({ page }) => {
    await login(page);
    await page.goto("/study");
    const parentName = "E2E Study Parent " + Date.now();
    const childName = "E2E Study Child " + Date.now();
    const updatedName = childName + " Updated";

    await page.getByPlaceholder("e.g. Neural Networks").fill(parentName);
    await page.getByRole("button", { name: "Create", exact: true }).click();
    await expect(page.getByRole("heading", { name: parentName, exact: true })).toBeVisible({ timeout: 15000 });

    await page.getByRole("combobox").first().selectOption({ label: parentName });
    await page.getByPlaceholder("e.g. Neural Networks").fill(childName);
    await page.getByRole("button", { name: "Create", exact: true }).click();
    await expect(page.getByRole("heading", { name: childName, exact: true })).toBeVisible({ timeout: 15000 });

    await page.getByRole("button", { name: new RegExp(childName) }).click();
    await page.evaluate(() => { window.__FOCUSOS_E2E_FAIL_NEXT_NODE_VALUE_READ__ = true; });
    await page.getByRole("link", { name: "Open node", exact: true }).click();
    await expect(page.getByRole("heading", { name: childName, exact: true })).toBeVisible({ timeout: 15000 });
    await expect(page.getByText("Simulated Node data read failure.", { exact: true })).toBeVisible({ timeout: 10000 });
    await page.getByRole("button", { name: "Retry Node data", exact: true }).click();
    await expect(page.getByText("This Node has no custom fields yet.", { exact: true })).toBeVisible({ timeout: 15000 });
    const nodeId = new URL(page.url()).pathname.split("/").pop();
    await page.goto(`/workspace/node/${nodeId}`);
    await expect(page).toHaveURL(new RegExp(`/pages/node/${nodeId}import { test, expect } from "@playwright/test";

const EMAIL = "e2e@focusos.test";
const PASSWORD = "FocusOS-e2e-2026!";

async function login(page) {
  await page.goto("/");
  const signIn = page.getByRole("button", { name: "Sign in" });
  await expect(signIn).toBeVisible({ timeout: 15000 });
  await page.locator('input[type="email"]').fill(EMAIL);
  await page.locator('input[type="password"]').fill(PASSWORD);
  await signIn.click();
  await expect(page.locator("#main-content")).toBeVisible({ timeout: 15000 });
}

async function submitTaskForm(page, form = null) {
  const taskForm = form || page.locator("form").filter({ has: page.getByPlaceholder("Task name") }).first();
  const priority = taskForm.locator("select").first();
  if (await priority.inputValue() === "") await priority.selectOption("normal");
  await taskForm.getByRole("button", { name: "Add task", exact: true }).click();
}

async function seedLegacyStudySources() {
  const authResponse = await fetch("http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=demo-api-key", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: EMAIL, password: PASSWORD, returnSecureToken: true }),
  });
  if (!authResponse.ok) throw new Error("Unable to authenticate the disposable Study migration fixture.");
  const { localId, idToken } = await authResponse.json();
  const suffix = Date.now();
  const ids = {
    program: "e2e-program-" + suffix,
    subject: "e2e-subject-" + suffix,
    module: "e2e-module-" + suffix,
    lesson: "e2e-lesson-" + suffix,
    topic: "e2e-topic-" + suffix,
  };
  const names = {
    program: "E2E Imported Program " + suffix,
    subject: "E2E Imported Subject " + suffix,
    module: "E2E Imported Module " + suffix,
    lesson: "E2E Imported Lesson " + suffix,
    topic: "E2E Imported Topic " + suffix,
  };
  const write = async (collectionName, id, fields) => {
    const response = await fetch("http://127.0.0.1:8080/v1/projects/demo-focusos/databases/(default)/documents/users/" + localId + "/" + collectionName + "/" + id, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + idToken },
      body: JSON.stringify({ fields }),
    });
    if (!response.ok) throw new Error("Unable to seed legacy Study source " + collectionName + "/" + id + ": " + await response.text());
  };
  const string = (value) => ({ stringValue: value });
  await write("studyPrograms", ids.program, { title: string(names.program) });
  await write("subjects", ids.subject, { name: string(names.subject), programId: string(ids.program) });
  await write("studySubjects", ids.module, { name: string(names.module), subjectId: string(ids.subject) });
  await write("studyContents", ids.lesson, { name: string(names.lesson), studySubjectId: string(ids.module) });
  await write("study", ids.topic, { name: string(names.topic), parentId: string(ids.lesson) });
  return { localId, idToken, ids, names };
}

async function readLegacyStudySource(localId, idToken, collectionName, id) {
  const response = await fetch("http://127.0.0.1:8080/v1/projects/demo-focusos/databases/(default)/documents/users/" + localId + "/" + collectionName + "/" + id, {
    headers: { Authorization: "Bearer " + idToken },
  });
  if (!response.ok) throw new Error("Unable to verify retained legacy Study source " + collectionName + "/" + id);
  return response.json();
}

function legacyStudyNodeId(collectionName, sourceId) {
  const segments = ["study-node", collectionName, sourceId].map((part) => {
    const encoded = encodeURIComponent(String(part));
    return encoded.length + "_" + encoded;
  });
  return "legacy_import_" + segments.join("_");
}


test.describe("FocusOS core regression", () => {
  test("protected routes require authentication and survive logout/re-login", async ({ page }) => {
    await page.goto("/settings/configuration");

    const signIn = page.getByRole("button", { name: "Sign in", exact: true });
    await expect(signIn).toBeVisible({ timeout: 15000 });
    await expect(page.locator('input[type="email"]')).toBeVisible();

    await page.locator('input[type="email"]').fill(EMAIL);
    await page.locator('input[type="password"]').fill(PASSWORD);
    await signIn.click();
    await expect(page.getByRole("link", { name: "Pages", exact: true })).toBeVisible({ timeout: 15000 });
    await expect(page).toHaveURL(/settings\/configuration$/);
    await expect(page.getByRole("heading", { name: "Settings", exact: true })).toBeVisible();

    await page.getByRole("button", { name: "Sign out" }).click();
    await expect(page.getByRole("button", { name: "Sign in", exact: true })).toBeVisible({ timeout: 15000 });
    await expect(page.locator('input[type="password"]')).toBeVisible();

    await page.locator('input[type="email"]').fill(EMAIL);
    await page.locator('input[type="password"]').fill(PASSWORD);
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await expect(page.getByRole("link", { name: "Pages", exact: true })).toBeVisible({ timeout: 15000 });
    await expect(page).toHaveURL(/settings\/configuration$/);
    await expect(page.getByRole("heading", { name: "Settings", exact: true })).toBeVisible();
  });

  test("network failures show a recoverable sign-in error", async ({ page }) => {
    await page.route("**/identitytoolkit.googleapis.com/**", (route) => route.abort("failed"));
    await page.goto("/");
    await page.locator('input[type="email"]').fill(EMAIL);
    await page.locator('input[type="password"]').fill(PASSWORD);
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await expect(page.getByRole("alert")).toContainText("Unable to connect. Check your internet connection and try again.");
  });

  test("invalid credentials show a recoverable sign-in error", async ({ page }) => {
    await page.goto("/");
    await page.locator('input[type="email"]').fill(EMAIL);
    await page.locator('input[type="password"]').fill("incorrect-password");
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await expect(page.getByRole("alert")).toContainText(/Email or password is incorrect|Sign-in failed/);
  });

  test("new account completes profile setup and restores a remembered session", async ({ page }) => {
    const email = "profile-setup-" + Date.now() + "@focusos.test";
    const password = "FocusOS-profile-test-2026!";
    await page.goto("/");
    await page.getByRole("button", { name: "Create account", exact: true }).click();
    await page.locator('input[type="email"]').fill(email);
    await page.locator('input[type="password"]').fill(password);
    await page.getByRole("button", { name: "Create account", exact: true }).click();

    await expect(page.getByRole("heading", { name: "Let's make FocusOS yours" })).toBeVisible({ timeout: 15000 });
    await page.getByRole("button", { name: "Continue", exact: true }).click();
    await page.getByPlaceholder("What should FocusOS call you?").fill("Profile Test");
    await page.getByRole("button", { name: "Continue", exact: true }).click();
    await page.getByRole("button", { name: "Continue", exact: true }).click();
    await page.getByRole("button", { name: "Continue", exact: true }).click();
    await page.getByRole("button", { name: "Continue", exact: true }).click();
    await page.getByRole("button", { name: "Enter FocusOS", exact: true }).click();
    await expect(page.getByRole("link", { name: "Pages", exact: true })).toBeVisible({ timeout: 15000 });

    await page.reload();
    await expect(page.getByRole("link", { name: "Pages", exact: true })).toBeVisible({ timeout: 15000 });
    await expect(page.getByRole("button", { name: "Sign in", exact: true })).toHaveCount(0);

    // Persist a deliberately invalid refresh token using the public Auth API.
    await page.evaluate(async () => {
      const testAuth = window.__FOCUSOS_E2E_AUTH__;
      if (!testAuth?.expireRefreshToken) throw new Error("Expired-session test helper was not available.");
      await testAuth.expireRefreshToken();
    });
    // Reload to exercise AuthProvider's restored-session validation path.
    await page.reload();
    await expect(page.getByRole("button", { name: "Sign in", exact: true })).toBeVisible({ timeout: 15000 });
    await page.reload();
    await expect(page.getByRole("button", { name: "Sign in", exact: true })).toBeVisible({ timeout: 15000 });
    await page.locator('input[type="email"]').fill(EMAIL);
    await page.locator('input[type="password"]').fill(PASSWORD);
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await expect(page.getByRole("link", { name: "Pages", exact: true })).toBeVisible({ timeout: 15000 });

    await page.getByRole("button", { name: "Sign out" }).click();
    await expect(page.getByRole("button", { name: "Sign in", exact: true })).toBeVisible({ timeout: 15000 });
    await page.locator('input[type="email"]').fill(email);
    await page.locator('input[type="password"]').fill(password);
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await expect(page.getByRole("link", { name: "Pages", exact: true })).toBeVisible({ timeout: 15000 });
  });

  test("dashboard renders the greeting, live clock, and primary navigation", async ({ page }) => {
    await login(page);

    await expect(page.getByText("Assalamualaikum warahmatullahi wabarakatuhu", { exact: true })).toBeVisible();
    await expect(page.locator("#main-content header").getByRole("heading")).toBeVisible();
    await expect(page.locator("#main-content header").getByText(/FOCUSOS/i)).toHaveCount(0);

    // The live clock sits in the Dashboard header, separate from the configurable widget grid.
    await expect(page.locator("#main-content header").getByText(/^\d{2}:\d{2}:\d{2}$/).first()).toBeVisible();

    await expect(page.getByRole("button", { name: /customize dashboard/i })).toHaveCount(0);
    await expect(page.getByRole("link", { name: "Calendar", exact: true })).toBeVisible();
  });

  test("Tool launcher opens registered standalone tools and rejects unknown keys", async ({ page }) => {
    await login(page);
    await page.goto("/tools");
    await expect(page.getByRole("heading", { name: "Tools", exact: true })).toBeVisible();
    await page.getByRole("link", { name: /Tasks.*Open tool/ }).click();
    await expect(page).toHaveURL(/\/tools\/tasks$/);
    await expect(page.getByPlaceholder("Task name")).toBeVisible({ timeout: 15000 });
    await page.goto("/tools/not-a-registered-tool");
    await expect(page.getByRole("heading", { name: "Tool not found", exact: true })).toBeVisible();
    await expect(page.getByRole("link", { name: "Back to Tools", exact: true })).toBeVisible();
  });

  test("Task creation requires priority and preserves an optional time estimate", async ({ page }) => {
    await login(page);
    await page.goto("/tools/tasks");
    const taskName = "E2E Estimated Task " + Date.now();
    const taskForm = page.locator("form").filter({ has: page.getByPlaceholder("Task name") }).first();
    await taskForm.getByPlaceholder("Task name").fill(taskName);
    await taskForm.getByRole("button", { name: "Add task", exact: true }).click();
    await expect(page.getByTestId("task-record").filter({ hasText: taskName })).toHaveCount(0);

    await taskForm.locator("select").first().selectOption("high");
    await taskForm.getByLabel("Estimate (minutes)").fill("30");
    await taskForm.getByRole("button", { name: "Add task", exact: true }).click();
    const record = page.getByTestId("task-record").filter({ hasText: taskName });
    await expect(record).toBeVisible({ timeout: 15000 });
    await expect(record).toContainText("30 min");
  });

  test("Task completion and reopening persist across reloads", async ({ page }) => {
    await login(page);
    await page.goto("/tools");
    const taskDefaults = page.locator(".card").filter({ has: page.getByRole("heading", { name: "Tasks", exact: true }) });
    await taskDefaults.getByLabel("Task status").selectOption("all");
    await taskDefaults.getByRole("button", { name: "Save defaults" }).click();
    await expect(page.getByRole("status")).toContainText("Global defaults saved.");

    await page.goto("/tools/tasks");
    const taskName = "E2E Completion " + Date.now();
    const taskForm = page.locator("form").filter({ has: page.getByPlaceholder("Task name") }).first();
    await taskForm.getByPlaceholder("Task name").fill(taskName);
    await taskForm.locator("select").first().selectOption("normal");
    await taskForm.getByRole("button", { name: "Add task", exact: true }).click();
    const record = page.getByTestId("task-record").filter({ hasText: taskName });
    await expect(record).toBeVisible({ timeout: 15000 });

    await record.getByRole("button", { name: `Complete task: ${taskName}` }).click();
    await expect(record.getByRole("img", { name: `Completed task: ${taskName}` })).toBeVisible({ timeout: 15000 });
    await page.reload();
    const persistedCompleted = page.getByTestId("task-record").filter({ hasText: taskName });
    await expect(persistedCompleted.getByRole("img", { name: `Completed task: ${taskName}` })).toBeVisible({ timeout: 15000 });

    await persistedCompleted.getByRole("button", { name: `Reopen task: ${taskName}` }).click();
    await expect(persistedCompleted.getByRole("button", { name: `Complete task: ${taskName}` })).toBeVisible({ timeout: 15000 });
    await page.reload();
    await expect(page.getByTestId("task-record").filter({ hasText: taskName }).getByRole("button", { name: `Complete task: ${taskName}` })).toBeVisible({ timeout: 15000 });

    await page.goto("/tools");
    const refreshedDefaults = page.locator(".card").filter({ has: page.getByRole("heading", { name: "Tasks", exact: true }) });
    await refreshedDefaults.getByLabel("Task status").selectOption("open");
    await refreshedDefaults.getByRole("button", { name: "Save defaults" }).click();
    await expect(page.getByRole("status")).toContainText("Global defaults saved.");
  });

  test("Timetable creation, conflict validation, activation and completion persist", async ({ page }) => {
    await login(page);
    await page.goto("/timetables");

    const timetableName = "E2E Timetable " + Date.now();
    await page.getByRole("button", { name: "New Timetable" }).click();
    await page.getByPlaceholder("Timetable name (e.g. College Day)").fill(timetableName);
    await page.getByPlaceholder("Task").first().fill("Morning study");

    // A second default row overlaps the first; saving must remain blocked until corrected.
    await page.getByRole("button", { name: "Add row" }).click();
    await expect(page.getByText(/Schedule Conflict/)).toBeVisible();
    await expect(page.getByRole("button", { name: "Save timetable" })).toBeDisabled();
    await page.getByRole("button", { name: "Remove row" }).last().click();
    await expect(page.getByText(/Schedule Conflict/)).toHaveCount(0);
    await page.getByRole("button", { name: "Save timetable" }).click();

    const timetableCard = page.getByTestId("timetable-card").filter({ hasText: timetableName });
    await expect(timetableCard).toBeVisible({ timeout: 15000 });
    await timetableCard.getByRole("button", { name: "Set Active" }).click();
    const activePanel = page.getByTestId("active-timetable-panel");
    await expect(activePanel).toContainText(timetableName);
    const completion = activePanel.getByRole("checkbox", { name: "Complete timetable entry: Morning study" });
    await completion.click();
    await expect(completion).toBeChecked();

    await page.reload();
    const persistedPanel = page.getByTestId("active-timetable-panel");
    await expect(persistedPanel).toContainText(timetableName);
    await expect(persistedPanel.getByRole("checkbox", { name: "Complete timetable entry: Morning study" })).toBeChecked();

    const persistedCard = page.getByTestId("timetable-card").filter({ hasText: timetableName });
    await persistedCard.getByRole("button", { name: "Edit" }).click();
    const renamed = timetableName + " Updated";
    await page.getByPlaceholder("Timetable name (e.g. College Day)").fill(renamed);
    await page.getByRole("button", { name: "Save timetable" }).click();
    await expect(page.getByTestId("active-timetable-panel")).toContainText(renamed);
    await expect(page.getByTestId("active-timetable-panel").getByRole("checkbox", { name: "Complete timetable entry: Morning study" })).toBeChecked();

    // Switching to another timetable must leave exactly one active schedule.
    const firstCard = page.getByTestId("timetable-card").filter({ hasText: renamed });
    const secondName = "E2E Timetable Secondary " + Date.now();
    await page.getByRole("button", { name: "New Timetable" }).click();
    await page.getByPlaceholder("Timetable name (e.g. College Day)").fill(secondName);
    await page.getByPlaceholder("Task").first().fill("Evening study");
    await page.getByRole("button", { name: "Save timetable" }).click();

    const secondCard = page.getByTestId("timetable-card").filter({ hasText: secondName });
    await expect(secondCard).toBeVisible({ timeout: 15000 });
    await secondCard.getByRole("button", { name: "Set Active" }).click();
    await expect(page.getByTestId("active-timetable-panel")).toContainText(secondName);
    await expect(page.getByText("Active", { exact: true })).toHaveCount(1);
    await expect(firstCard.getByText("Active", { exact: true })).toHaveCount(0);

    await secondCard.getByRole("button", { name: "Edit" }).click();
    page.once("dialog", (dialog) => dialog.dismiss());
    await page.getByRole("button", { name: "Delete timetable" }).click();
    await expect(secondCard).toBeVisible();
    page.once("dialog", (dialog) => dialog.accept());
    await page.getByRole("button", { name: "Delete timetable" }).click();
    await expect(secondCard).toHaveCount(0, { timeout: 15000 });
    await expect(page.getByTestId("active-timetable-panel")).toHaveCount(0);
  });

  test("JSON backup restore adds missing records and skips existing documents", async ({ page }) => {
    await login(page);
    await page.goto("/settings");
    await expect(page.getByText(/Version 3 is the complete current JSON backup format/)).toBeVisible();

    const pageId = "backup-restore-page-" + Date.now();
    const collectionNames = [
      "pages", "activity", "nodes", "capabilities", "reminders", "timetables",
      "timetableCompletions", "deadlines", "habits", "habitLogs", "pomodoroSessions",
      "exerciseLogs", "tasks", "weightLogs", "prayerLogs", "subjects", "studyPrograms",
      "studySubjects", "studyContents", "meta", "migrations",
    ];
    const backup = Object.fromEntries(collectionNames.map((name) => [name, []]));
    Object.assign(backup, { version: 3, exportedAt: new Date().toISOString(), profile: null, config: null, toolSettings: null });
    backup.pages = [{ id: pageId, name: "Restored from JSON backup", parentId: null, order: 0, config: {} }];
    const backupFile = {
      name: "focusos-restore-test.json",
      mimeType: "application/json",
      buffer: Buffer.from(JSON.stringify(backup)),
    };
    await page.getByLabel("Select FocusOS JSON backup").setInputFiles(backupFile);
    await expect(page.getByText(/1 record detected in version 3 backup/)).toBeVisible();

    page.once("dialog", (dialog) => dialog.accept());
    await page.getByRole("button", { name: "Restore missing records" }).click();
    await expect(page.getByText("Backup restore complete: 1 added, 0 existing records skipped.")).toBeVisible();
    await page.locator('a[href="/pages"]').first().click();
    await expect(page.getByText("Restored from JSON backup", { exact: true })).toBeVisible();

    await page.goto("/settings");
    await page.getByLabel("Select FocusOS JSON backup").setInputFiles(backupFile);
    await expect(page.getByText(/1 record detected in version 3 backup/)).toBeVisible();
    page.once("dialog", (dialog) => dialog.accept());
    await page.getByRole("button", { name: "Restore missing records" }).click();
    await expect(page.getByText("Backup restore complete: 0 added, 1 existing records skipped.")).toBeVisible();

    const legacyBackup = {
      version: 2,
      exportedAt: new Date().toISOString(),
      profile: null,
      config: null,
      pages: [],
      activity: [],
      nodes: [],
      capabilities: [],
      reminders: [],
      timetables: [],
      timetableCompletions: [],
      deadlines: [],
      habits: [],
      habitLogs: [],
      pomodoroSessions: [],
      exerciseLogs: [],
    };
    const legacyFile = {
      name: "focusos-legacy-v2-restore-test.json",
      mimeType: "application/json",
      buffer: Buffer.from(JSON.stringify(legacyBackup)),
    };
    await page.getByLabel("Select FocusOS JSON backup").setInputFiles(legacyFile);
    await expect(page.getByText(/Legacy version 2 backups do not contain all compatibility collections or global Tool defaults/)).toBeVisible();
  });

  test("Calendar shows selected-day deadlines and events panel", async ({ page }) => {
    await login(page);
    await page.locator('a[href="/calendar"]').first().click();
    await expect(page.getByText("Selected day", { exact: true })).toBeVisible();
    await expect(page.getByText("Deadlines", { exact: true })).toBeVisible();
    await expect(page.getByText("Events", { exact: true })).toBeVisible();
  });

  test("Calendar expands recurring events on each matching day", async ({ page }) => {
    await login(page);
    await page.locator('a[href="/calendar"]').first().click();
    const timeZone = await page.locator("html").getAttribute("data-time-zone");
    const dates = await page.evaluate((zone) => {
      const anchor = new Date();
      anchor.setDate(anchor.getDate() + 2);
      const next = new Date(anchor);
      next.setDate(next.getDate() + 1);
      const format = (date) => new Intl.DateTimeFormat("en-CA", {
        timeZone: zone || undefined, year: "numeric", month: "2-digit", day: "2-digit",
      }).format(date);
      return { anchor: format(anchor), next: format(next) };
    }, timeZone);

    const eventName = "E2E Daily Reminder " + Date.now();
    await page.getByRole("button", { name: "Event", exact: true }).click();
    const dialog = page.getByRole("dialog");
    await dialog.getByPlaceholder("Event name").fill(eventName);
    await dialog.locator('input[type="date"]').fill(dates.anchor);
    await dialog.getByLabel("Repeat").selectOption("daily");
    await dialog.getByRole("button", { name: "Save event", exact: true }).click();

    const nextDay = page.locator(`[data-date-key="${dates.next}"]`);
    await expect(nextDay).toContainText(eventName, { timeout: 15000 });
    await nextDay.getByTestId("calendar-day-number").click();
    await expect(page.locator("aside").getByRole("button").filter({ hasText: eventName })).toBeVisible({ timeout: 15000 });
  });

  test("Pages can be created, configured with a Tool View, and opened", async ({ page }) => {
    await login(page);

    const pageName = "E2E Project " + Date.now();
    await page.locator('a[href="/pages"]').first().click();

    await page.getByPlaceholder("New Page name...").fill(pageName);
    await page.getByRole("button", { name: "Create Page" }).click();
    await expect(page.getByRole("heading", { name: `Page: ${pageName}` })).toBeVisible({ timeout: 15000 });
    await page.getByRole("link", { name: "Open Page" }).click();
    await expect(page.getByText("This Page is empty. Configure fields or capabilities in Pages.", { exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Page information", exact: true })).toHaveCount(0);
    await expect(page.getByRole("link", { name: "Focus Sessions", exact: true })).toHaveCount(0);
    await expect(page.getByPlaceholder("Task name")).toHaveCount(0);
    await expect(page.getByPlaceholder("New item")).toHaveCount(0);
    await page.getByRole("link", { name: "Configure", exact: true }).click();
    await expect(page.getByRole("heading", { name: `Page: ${pageName}` })).toBeVisible({ timeout: 15000 });

    const childPageName = "E2E Child Page " + Date.now();
    await page.getByPlaceholder(/New Page inside/).fill(childPageName);
    await page.getByRole("button", { name: "Add child" }).click();
    await expect(page.getByRole("heading", { name: `Child Page: ${childPageName}` })).toBeVisible({ timeout: 15000 });
    await page.locator("label").filter({ hasText: /^Primary navigation/ }).getByRole("checkbox").check();
    await page.getByRole("button", { name: "Save Page" }).click();
    await expect(page.getByRole("button", { name: /Saved/ })).toBeVisible({ timeout: 15000 });
    await page.getByRole("button", { name: new RegExp(pageName) }).first().click();
    await page.getByLabel("Collapse child Pages by default").check();

    await page.getByRole("button", { name: "Add custom field" }).click();
    await page.getByLabel("Field name").fill("Reference code");
    await page.getByLabel("Required field").check();
    await page.getByLabel("Focus Sessions").check();
    await page.getByLabel("Show child content").check();
    await page.getByLabel("Pin to Dashboard").check();
    await page.getByLabel("Sidebar order").fill("4");
    await page.getByLabel("Dashboard order").fill("4");

    await page.getByRole("combobox", { name: "Tool to add" }).selectOption("tasks");
    await page.getByRole("button", { name: "Add tool view" }).click();
    await page.getByRole("button", { name: "Save Page" }).click();
    await expect(page.getByRole("button", { name: /Saved/ })).toBeVisible({ timeout: 15000 });

    const secondPageName = "E2E Ordered Page " + Date.now();
    await page.getByPlaceholder("New Page name...").fill(secondPageName);
    await page.getByRole("button", { name: "Create Page" }).click();
    await expect(page.getByRole("heading", { name: `Page: ${secondPageName}` })).toBeVisible({ timeout: 15000 });
    await page.locator("label").filter({ hasText: /^Primary navigation/ }).getByRole("checkbox").check();
    await page.getByLabel("Pin to Dashboard").check();
    await page.getByLabel("Sidebar order").fill("1");
    await page.getByLabel("Dashboard order").fill("1");
    await page.getByRole("button", { name: "Save Page" }).click();
    await expect(page.getByRole("button", { name: /Saved/ })).toBeVisible({ timeout: 15000 });

    await page.reload();
    await expect(page.getByRole("link", { name: pageName, exact: true })).toBeVisible({ timeout: 15000 });
    await expect(page.getByRole("button", { name: "Expand page", exact: true })).toBeVisible();
    await expect(page.getByRole("link", { name: childPageName, exact: true })).toHaveCount(0);
    await page.getByRole("button", { name: "Expand page", exact: true }).click();
    await expect(page.getByRole("link", { name: childPageName, exact: true })).toBeVisible();
    const sidebarPageOrder = await page.locator("aside nav a").evaluateAll((links) => links.map((link) => link.textContent.trim()));
    expect(sidebarPageOrder.indexOf(secondPageName)).toBeGreaterThan(-1);
    expect(sidebarPageOrder.indexOf(secondPageName)).toBeLessThan(sidebarPageOrder.indexOf(pageName));
    await page.getByRole("link", { name: "Dashboard", exact: true }).click();
    await expect(page.getByRole("link", { name: pageName, exact: true })).toBeVisible({ timeout: 15000 });
    const dashboardPagesCard = page.locator(".card").filter({ has: page.getByRole("heading", { name: "Pages", exact: true }) });
    await expect(dashboardPagesCard.getByRole("link")).toHaveCount(2, { timeout: 15000 });
    const dashboardPageNames = await dashboardPagesCard.getByRole("link").evaluateAll((links) => links.map((link) => link.querySelectorAll("span")[1]?.textContent?.trim()));
    expect(dashboardPageNames.indexOf(secondPageName)).toBeGreaterThan(-1);
    expect(dashboardPageNames.indexOf(secondPageName)).toBeLessThan(dashboardPageNames.indexOf(pageName));
    await page.locator('a[href="/pages"]').first().click();
    await page.getByRole("button", { name: new RegExp(pageName) }).first().click();
    await expect(page.getByLabel("Sidebar order")).toHaveValue("4");
    await expect(page.getByLabel("Pin to Dashboard")).toBeChecked();
    await expect(page.getByLabel("Dashboard order")).toHaveValue("4");
    await expect(page.getByLabel("Collapse child Pages by default")).toBeChecked();

    await page.getByLabel("Pin to Dashboard").uncheck();
    await expect(page.locator("label").filter({ hasText: /^Primary navigation/ }).getByRole("checkbox")).not.toBeChecked();
    await page.getByRole("button", { name: "Save Page" }).click();
    await expect(page.getByRole("button", { name: /Saved/ })).toBeVisible({ timeout: 15000 });
    await expect(page.getByRole("link", { name: pageName, exact: true })).toHaveCount(0);

    await page.getByLabel("Pin to Dashboard").check();
    await expect(page.locator("label").filter({ hasText: /^Primary navigation/ }).getByRole("checkbox")).toBeChecked();
    await page.getByRole("button", { name: "Save Page" }).click();
    await expect(page.getByRole("button", { name: /Saved/ })).toBeVisible({ timeout: 15000 });
    await expect(page.getByRole("link", { name: pageName, exact: true })).toBeVisible({ timeout: 15000 });

    await page.getByRole("link", { name: "Open Page" }).click();
    await expect(page.getByRole("heading", { name: pageName, exact: true })).toBeVisible();
    const pageId = new URL(page.url()).pathname.split("/").filter(Boolean).at(-1);
    await expect(page.getByRole("link", { name: "Focus Sessions", exact: true })).toBeVisible();

    const field = page.getByLabel(/Reference code/);
    await expect(field).toBeVisible();
    await page.getByRole("button", { name: "Save", exact: true }).click();
    await expect(page.getByRole("alert").filter({ hasText: "Complete the required Page fields before saving." })).toBeVisible();
    await field.fill("FOCUS-001");
    await page.getByRole("button", { name: "Save", exact: true }).click();
    await expect(page.getByRole("status").filter({ hasText: "Page information saved." })).toBeVisible({ timeout: 15000 });
    await page.reload();
    await expect(page.getByLabel(/Reference code/)).toHaveValue("FOCUS-001", { timeout: 15000 });

    const itemName = "E2E Page Node " + Date.now();
    const itemForm = page.locator("form").filter({ has: page.getByPlaceholder("New item") });
    await itemForm.getByPlaceholder("New item").fill(itemName);
    await itemForm.locator('button[type="submit"]').click();
    await expect(page.getByRole("link", { name: new RegExp(itemName) })).toBeVisible({ timeout: 15000 });

    // Configured Tool Views render inside the Page overview; they are not legacy capability routes.
    await expect(page.getByPlaceholder("Task name")).toBeVisible();
    await expect(page).toHaveURL(/\/page\/[^/]+$/);

    await page.getByRole("button", { name: "Sign out" }).click();
    await expect(page.getByRole("button", { name: "Sign in", exact: true })).toBeVisible({ timeout: 15000 });
    await login(page);
    await page.goto(`/page/${pageId}`);
    await expect(page.getByLabel(/Reference code/)).toHaveValue("FOCUS-001", { timeout: 15000 });
    await expect(page.getByRole("link", { name: new RegExp(itemName) })).toBeVisible({ timeout: 15000 });
    await expect(page.getByPlaceholder("Task name")).toBeVisible({ timeout: 15000 });
  });

  test("Trash restores Page subtrees and permanent deletion preserves underlying records", async ({ page }) => {
    await login(page);

    const stamp = Date.now();
    const rootName = "E2E Trash Root " + stamp;
    const childName = "E2E Trash Child " + stamp;
    const taskName = "E2E Preserved Task " + stamp;

    await page.locator('a[href="/pages"]').first().click();
    await page.getByPlaceholder("New Page name...").fill(rootName);
    await page.getByRole("button", { name: "Create Page" }).click();
    await expect(page.getByRole("heading", { name: `Page: ${rootName}` })).toBeVisible({ timeout: 15000 });
    await page.getByPlaceholder(/New Page inside/).fill(childName);
    await page.getByRole("button", { name: "Add child" }).click();
    await expect(page.getByRole("heading", { name: `Child Page: ${childName}` })).toBeVisible({ timeout: 15000 });

    await page.getByRole("combobox", { name: "Tool to add" }).selectOption("tasks");
    await page.getByRole("button", { name: "Add tool view" }).click();
    await page.getByRole("button", { name: "Save Page" }).click();
    await expect(page.getByRole("button", { name: /Saved/ })).toBeVisible({ timeout: 15000 });
    await page.getByRole("link", { name: "Open Page" }).click();
    const taskForm = page.locator("form").filter({ has: page.getByPlaceholder("Task name") });
    await taskForm.getByPlaceholder("Task name").fill(taskName);
    await submitTaskForm(page, taskForm);
    await expect(page.getByTestId("task-record").filter({ hasText: taskName })).toBeVisible({ timeout: 15000 });

    await page.locator('a[href="/pages"]').first().click();
    await page.getByRole("button", { name: new RegExp(rootName) }).first().click();
    page.once("dialog", (dialog) => dialog.accept());
    await page.getByRole("button", { name: "Move to Trash", exact: true }).click();

    const trash = page.locator('section[aria-label="Trash"]');
    await expect(trash.getByText(rootName, { exact: true })).toBeVisible({ timeout: 15000 });
    await trash.getByRole("button", { name: "Restore", exact: true }).click();
    await expect(page.getByRole("button", { name: new RegExp(rootName) }).first()).toBeVisible({ timeout: 15000 });
    await page.getByRole("button", { name: new RegExp(rootName) }).first().click();

    page.once("dialog", (dialog) => dialog.accept());
    await page.getByRole("button", { name: "Move to Trash", exact: true }).click();
    await expect(trash.getByText(rootName, { exact: true })).toBeVisible({ timeout: 15000 });
    page.once("dialog", (dialog) => dialog.accept());
    await trash.getByRole("button", { name: "Delete permanently", exact: true }).click();
    await expect(trash.getByText(rootName, { exact: true })).toHaveCount(0, { timeout: 15000 });

    await page.getByRole("link", { name: "Tools", exact: true }).click();
    await page.locator('a[href="/tools/tasks"]').click();
    await expect(page.getByTestId("task-record").filter({ hasText: taskName })).toBeVisible({ timeout: 15000 });
  });

  test("permanent Page deletion preserves all known legacy record collections and Node subcollections", async ({ page }) => {
    test.setTimeout(60000);
    await login(page);

    const stamp = Date.now();
    const deletedPageName = "E2E Lifecycle Delete " + stamp;
    const survivingPageName = "E2E Lifecycle Survivor " + stamp;

    async function createAndOpenPage(name) {
      await page.locator('a[href="/pages"]').first().click();
      await page.getByPlaceholder("New Page name...").fill(name);
      await page.getByRole("button", { name: "Create Page" }).click();
      await expect(page.getByRole("heading", { name: `Page: ${name}` })).toBeVisible({ timeout: 15000 });
      await page.getByRole("link", { name: "Open Page", exact: true }).click();
      await expect(page).toHaveURL(/\/page\/[^/]+$/);
      return new URL(page.url()).pathname.split("/").filter(Boolean).at(-1);
    }

    const deletedPageId = await createAndOpenPage(deletedPageName);
    const survivingPageId = await createAndOpenPage(survivingPageName);

    const authResponse = await fetch("http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=demo-api-key", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: EMAIL, password: PASSWORD, returnSecureToken: true }),
    });
    expect(authResponse.ok).toBeTruthy();
    const identity = await authResponse.json();
    const base = "http://127.0.0.1:8080/v1/projects/demo-focusos/databases/(default)/documents";
    const authHeaders = { Authorization: `Bearer ${identity.idToken}`, "Content-Type": "application/json" };
    const collections = [
      "nodes", "activity", "tasks", "reminders", "timetables",
      "timetableCompletions", "deadlines", "habits", "habitLogs",
      "pomodoroSessions", "exerciseLogs",
    ];
    const fields = {
      pageId: { stringValue: deletedPageId },
      pageIds: { arrayValue: { values: [deletedPageId, survivingPageId].map((value) => ({ stringValue: value })) } },
      marker: { stringValue: `preserve-${stamp}` },
    };

    async function putDocument(path, documentFields) {
      const response = await fetch(`${base}/users/${identity.localId}/${path}`, {
        method: "PATCH",
        headers: authHeaders,
        body: JSON.stringify({ fields: documentFields }),
      });
      expect(response.ok, `Firestore seed failed for ${path}: ${await response.text()}`).toBeTruthy();
    }

    async function getDocument(path) {
      const response = await fetch(`${base}/users/${identity.localId}/${path}`, { headers: authHeaders });
      expect(response.ok, `Firestore read failed for ${path}: ${response.status}`).toBeTruthy();
      return response.json();
    }

    const nodeId = `lifecycle-node-${stamp}`;
    for (const collectionName of collections) {
      const id = `lifecycle-${stamp}`;
      const extraFields = collectionName === "nodes"
        ? {
            ...fields,
            name: { stringValue: "Lifecycle preservation Node" },
            moduleKey: { stringValue: "core" },
            parentId: { nullValue: null },
            path: { arrayValue: { values: [] } },
            archived: { booleanValue: false },
          }
        : fields;
      await putDocument(`${collectionName}/${collectionName === "nodes" ? nodeId : id}`, extraFields);
    }
    await putDocument(`nodes/${nodeId}/activity/history-${stamp}`, {
      type: { stringValue: "created" },
      message: { stringValue: "Preserve Node history" },
    });
    await putDocument(`nodes/${nodeId}/values/2026-10-18`, {
      values: { mapValue: { fields: { score: { integerValue: "42" } } } },
    });

    await page.locator('a[href="/pages"]').first().click();
    await page.getByRole("button", { name: new RegExp(deletedPageName) }).first().click();
    page.once("dialog", (dialog) => dialog.accept());
    await page.getByRole("button", { name: "Move to Trash", exact: true }).click();
    const trash = page.locator('section[aria-label="Trash"]');
    await expect(trash.getByText(deletedPageName, { exact: true })).toBeVisible({ timeout: 15000 });
    page.once("dialog", (dialog) => dialog.accept());
    await trash.getByRole("button", { name: "Delete permanently", exact: true }).click();
    await expect(trash.getByText(deletedPageName, { exact: true })).toHaveCount(0, { timeout: 15000 });

    for (const collectionName of collections) {
      const id = collectionName === "nodes" ? nodeId : `lifecycle-${stamp}`;
      const record = await getDocument(`${collectionName}/${id}`);
      expect(record.fields.marker.stringValue).toBe(`preserve-${stamp}`);
      expect(record.fields.pageId.stringValue).toBe(survivingPageId);
      expect(record.fields.pageIds.arrayValue.values.map((item) => item.stringValue)).toEqual([survivingPageId]);
    }
    const nodeHistory = await getDocument(`nodes/${nodeId}/activity/history-${stamp}`);
    expect(nodeHistory.fields.message.stringValue).toBe("Preserve Node history");
    const nodeValue = await getDocument(`nodes/${nodeId}/values/2026-10-18`);
    expect(nodeValue.fields.values.mapValue.fields.score.integerValue).toBe("42");
    const survivingPage = await getDocument(`pages/${survivingPageId}`);
    expect(survivingPage.fields.name.stringValue).toBe(survivingPageName);
  });

  test("a task can be associated with multiple Pages and remains the same shared record", async ({ page }) => {
    await login(page);

    const stamp = Date.now();
    const firstPageName = "E2E Association First " + stamp;
    const secondPageName = "E2E Association Second " + stamp;
    const taskName = "E2E Shared Association Task " + stamp;
    const sentinelTaskName = "E2E First Page Only Task " + stamp;

    await page.locator('a[href="/pages"]').first().click();
    await page.getByPlaceholder("New Page name...").fill(firstPageName);
    await page.getByRole("button", { name: "Create Page" }).click();
    await expect(page.getByRole("heading", { name: `Page: ${firstPageName}` })).toBeVisible({ timeout: 15000 });
    await page.getByRole("combobox", { name: "Tool to add" }).selectOption("tasks");
    await page.getByRole("button", { name: "Add tool view" }).click();
    await page.getByRole("button", { name: "Save Page" }).click();
    await expect(page.getByRole("button", { name: /Saved/ })).toBeVisible({ timeout: 15000 });

    await page.getByPlaceholder("New Page name...").fill(secondPageName);
    await page.getByRole("button", { name: "Create Page" }).click();
    await expect(page.getByRole("heading", { name: `Page: ${secondPageName}` })).toBeVisible({ timeout: 15000 });
    await page.getByRole("combobox", { name: "Tool to add" }).selectOption("tasks");
    await page.getByRole("button", { name: "Add tool view" }).click();
    await page.getByRole("button", { name: "Save Page" }).click();
    await expect(page.getByRole("button", { name: /Saved/ })).toBeVisible({ timeout: 15000 });
    await expect(page.getByRole("link", { name: firstPageName, exact: true })).toHaveCount(0);
    await expect(page.getByRole("link", { name: secondPageName, exact: true })).toHaveCount(0);

    await page.getByRole("button", { name: new RegExp(firstPageName) }).first().click();
    await page.getByRole("link", { name: "Open Page", exact: true }).click();
    await expect(page.getByRole("heading", { name: firstPageName, exact: true })).toBeVisible();
    await page.locator("details").filter({ hasText: "Page associations" }).locator("summary").click();

    const taskForm = page.locator("form").filter({ has: page.getByPlaceholder("Task name") });
    await taskForm.getByPlaceholder("Task name").fill(sentinelTaskName);
    await submitTaskForm(page, taskForm);
    await expect(page.getByTestId("task-record").filter({ hasText: sentinelTaskName })).toBeVisible({ timeout: 15000 });

    await page.getByLabel(`Associate task with ${secondPageName}`).check();
    await taskForm.getByPlaceholder("Task name").fill(taskName);
    await submitTaskForm(page, taskForm);
    const firstRecord = page.getByTestId("task-record").filter({ hasText: taskName });
    await expect(firstRecord).toBeVisible({ timeout: 15000 });
    const recordId = await firstRecord.getAttribute("data-record-id");

    await page.locator('a[href="/pages"]').first().click();
    await page.getByRole("button", { name: new RegExp(secondPageName) }).first().click();
    await page.getByRole("link", { name: "Open Page", exact: true }).click();
    const secondRecord = page.getByTestId("task-record").filter({ hasText: taskName });
    await expect(secondRecord).toBeVisible({ timeout: 15000 });
    await expect(secondRecord).toHaveAttribute("data-record-id", recordId);

    await secondRecord.getByText("Page links (2)", { exact: true }).click();
    await page.getByLabel(`Associate ${taskName} with ${firstPageName}`).uncheck();
    await secondRecord.getByRole("button", { name: "Save links", exact: true }).click();
    await expect(secondRecord.getByRole("button", { name: "Saved", exact: true })).toBeVisible({ timeout: 15000 });
    await expect(secondRecord.getByText("Page links (1)", { exact: true })).toBeVisible({ timeout: 15000 });

    await page.locator('a[href="/pages"]').first().click();
    await page.getByRole("button", { name: new RegExp(firstPageName) }).first().click();
    await page.getByRole("link", { name: "Open Page", exact: true }).click();
    await expect(page.getByTestId("task-record").filter({ hasText: sentinelTaskName })).toBeVisible({ timeout: 15000 });
    await expect(page.getByTestId("task-record").filter({ hasText: taskName })).toHaveCount(0, { timeout: 15000 });

    await page.locator('a[href="/pages"]').first().click();
    await page.getByRole("button", { name: new RegExp(secondPageName) }).first().click();
    await page.getByRole("link", { name: "Open Page", exact: true }).click();
    await secondRecord.getByText("Page links (1)", { exact: true }).click();
    await page.getByLabel(`Associate ${taskName} with ${firstPageName}`).check();
    await secondRecord.getByRole("button", { name: "Save links", exact: true }).click();
    await expect(secondRecord.getByRole("button", { name: "Saved", exact: true })).toBeVisible({ timeout: 15000 });
    await expect(secondRecord.getByText("Page links (2)", { exact: true })).toBeVisible({ timeout: 15000 });
    await page.locator('a[href="/pages"]').first().click();
    await page.getByRole("button", { name: new RegExp(firstPageName) }).first().click();
    await page.getByRole("link", { name: "Open Page", exact: true }).click();
    await expect(page.getByTestId("task-record").filter({ hasText: taskName })).toBeVisible({ timeout: 15000 });

    await page.locator('a[href="/pages"]').first().click();
    await page.getByRole("button", { name: new RegExp(firstPageName) }).first().click();
    page.once("dialog", (dialog) => dialog.accept());
    await page.getByRole("button", { name: "Move to Trash", exact: true }).click();
    const trash = page.locator('section[aria-label="Trash"]');
    await expect(trash.getByText(firstPageName, { exact: true })).toBeVisible({ timeout: 15000 });
    page.once("dialog", (dialog) => dialog.accept());
    await trash.getByRole("button", { name: "Delete permanently", exact: true }).click();
    await expect(trash.getByText(firstPageName, { exact: true })).toHaveCount(0, { timeout: 15000 });

    await page.getByRole("button", { name: new RegExp(secondPageName) }).first().click();
    await page.getByRole("link", { name: "Open Page", exact: true }).click();
    const preservedRecord = page.getByTestId("task-record").filter({ hasText: taskName });
    await expect(preservedRecord).toBeVisible({ timeout: 15000 });
    await expect(preservedRecord.getByText("Page links (1)", { exact: true })).toBeVisible({ timeout: 15000 });
    await expect(preservedRecord).toHaveAttribute("data-record-id", recordId);
  });

  test("Page archive and restore preserve the Page and its child hierarchy", async ({ page }) => {
    await login(page);

    const rootName = "E2E Archive Root " + Date.now();
    const childName = "E2E Archive Child " + Date.now();
    await page.locator('a[href="/pages"]').first().click();
    await page.getByPlaceholder("New Page name...").fill(rootName);
    await page.getByRole("button", { name: "Create Page" }).click();
    await expect(page.getByRole("heading", { name: `Page: ${rootName}` })).toBeVisible({ timeout: 15000 });

    await page.getByPlaceholder(/New Page inside/).fill(childName);
    await page.getByRole("button", { name: "Add child" }).click();
    await expect(page.getByRole("heading", { name: `Child Page: ${childName}` })).toBeVisible({ timeout: 15000 });

    await page.getByRole("button", { name: new RegExp(rootName) }).first().click();
    await expect(page.getByRole("heading", { name: `Page: ${rootName}` })).toBeVisible();
    await page.getByRole("button", { name: "Archive Page", exact: true }).click();
    await expect(page.getByText("Archived Pages", { exact: true })).toBeVisible({ timeout: 15000 });
    const archived = page.locator("section").filter({ hasText: "Archived Pages" });
    await expect(archived.getByText(rootName, { exact: true })).toBeVisible();

    await archived.getByText(rootName, { exact: true }).locator("xpath=..").getByRole("button", { name: "Restore", exact: true }).click();
    await expect(page.getByRole("button", { name: new RegExp(rootName) }).first()).toBeVisible({ timeout: 15000 });
    await page.getByRole("button", { name: new RegExp(rootName) }).first().click();
    await expect(page.getByRole("heading", { name: `Page: ${rootName}` })).toBeVisible();
    await expect(page.getByRole("button", { name: new RegExp(childName) }).first()).toBeVisible();
  });

  test("restoring an archived Page preserves independently archived descendants", async ({ page }) => {
    await login(page);
    const rootName = "E2E Archive Parent " + Date.now();
    const childName = "E2E Independently Archived Child " + Date.now();

    await page.goto("/pages");
    await page.getByPlaceholder("New Page name...").fill(rootName);
    await page.getByRole("button", { name: "Create Page" }).click();
    await expect(page.getByRole("heading", { name: `Page: ${rootName}` })).toBeVisible({ timeout: 15000 });
    await page.getByPlaceholder(/New Page inside/).fill(childName);
    await page.getByRole("button", { name: "Add child" }).click();
    await expect(page.getByRole("heading", { name: `Child Page: ${childName}` })).toBeVisible({ timeout: 15000 });

    await page.getByRole("button", { name: new RegExp(childName) }).first().click();
    await page.getByRole("button", { name: "Archive Page", exact: true }).click();
    const archived = page.locator("section").filter({ hasText: "Archived Pages" });
    await expect(archived.getByText(childName, { exact: true })).toBeVisible({ timeout: 15000 });

    await page.getByRole("button", { name: new RegExp(rootName) }).first().click();
    await page.getByRole("button", { name: "Archive Page", exact: true }).click();
    await expect(archived.getByText(rootName, { exact: true })).toBeVisible({ timeout: 15000 });
    await expect(archived.getByText(childName, { exact: true })).toHaveCount(0);

    await archived.getByText(rootName, { exact: true }).locator("xpath=..").getByRole("button", { name: "Restore", exact: true }).click();
    await expect(page.getByRole("button", { name: new RegExp(rootName) }).first()).toBeVisible({ timeout: 15000 });
    await expect(archived.getByText(childName, { exact: true })).toBeVisible({ timeout: 15000 });

    await page.getByRole("button", { name: new RegExp(rootName) }).first().click();
    page.once("dialog", (dialog) => dialog.accept());
    await page.getByRole("button", { name: "Move to Trash", exact: true }).click();
    const trash = page.locator('section[aria-label="Trash"]');
    await expect(trash.getByText(rootName, { exact: true })).toBeVisible({ timeout: 15000 });
    await trash.getByText(rootName, { exact: true }).locator("xpath=..").getByRole("button", { name: "Restore", exact: true }).click();
    await expect(page.getByRole("button", { name: new RegExp(rootName) }).first()).toBeVisible({ timeout: 15000 });
    await expect(archived.getByText(childName, { exact: true })).toBeVisible({ timeout: 15000 });

    await archived.getByText(childName, { exact: true }).locator("xpath=..").getByRole("button", { name: "Restore", exact: true }).click();
    await expect(page.getByRole("button", { name: new RegExp(childName) }).first()).toBeVisible({ timeout: 15000 });
  });

  test("unarchiving a Page does not restore descendants already in Trash", async ({ page }) => {
    await login(page);
    const rootName = "E2E Archived Parent " + Date.now();
    const childName = "E2E Trashed Child " + Date.now();

    await page.goto("/pages");
    await page.getByPlaceholder("New Page name...").fill(rootName);
    await page.getByRole("button", { name: "Create Page" }).click();
    await expect(page.getByRole("heading", { name: `Page: ${rootName}` })).toBeVisible({ timeout: 15000 });
    await page.getByPlaceholder(/New Page inside/).fill(childName);
    await page.getByRole("button", { name: "Add child" }).click();
    await expect(page.getByRole("heading", { name: `Child Page: ${childName}` })).toBeVisible({ timeout: 15000 });

    page.once("dialog", (dialog) => dialog.accept());
    await page.getByRole("button", { name: "Move to Trash", exact: true }).click();
    const trash = page.locator('section[aria-label="Trash"]');
    await expect(trash.getByText(childName, { exact: true })).toBeVisible({ timeout: 15000 });

    await page.getByRole("button", { name: new RegExp(rootName) }).first().click();
    await page.getByRole("button", { name: "Archive Page", exact: true }).click();
    const archived = page.locator("section").filter({ hasText: "Archived Pages" });
    await expect(archived.getByText(rootName, { exact: true })).toBeVisible({ timeout: 15000 });
    await archived.getByText(rootName, { exact: true }).locator("xpath=..").getByRole("button", { name: "Restore", exact: true }).click();

    await expect(page.getByRole("button", { name: new RegExp(rootName) }).first()).toBeVisible({ timeout: 15000 });
    await expect(trash.getByText(childName, { exact: true })).toBeVisible({ timeout: 15000 });
    await expect(page.getByRole("button", { name: new RegExp(childName) })).toHaveCount(0);
  });

  test("moving a Page changes its parent without moving or deleting descendants", async ({ page }) => {
    await login(page);

    const rootName = "E2E Move Root " + Date.now();
    const childName = "E2E Move Child " + Date.now();
    const grandchildName = "E2E Move Grandchild " + Date.now();
    await page.locator('a[href="/pages"]').first().click();
    await page.getByPlaceholder("New Page name...").fill(rootName);
    await page.getByRole("button", { name: "Create Page" }).click();
    await expect(page.getByRole("heading", { name: `Page: ${rootName}` })).toBeVisible({ timeout: 15000 });

    await page.getByPlaceholder(/New Page inside/).fill(childName);
    await page.getByRole("button", { name: "Add child" }).click();
    await expect(page.getByRole("heading", { name: `Child Page: ${childName}` })).toBeVisible({ timeout: 15000 });

    await page.getByPlaceholder(/New Page inside/).fill(grandchildName);
    await page.getByRole("button", { name: "Add child" }).click();
    await expect(page.getByRole("heading", { name: `Child Page: ${grandchildName}` })).toBeVisible({ timeout: 15000 });

    await page.getByRole("button", { name: new RegExp(childName) }).first().click();
    await expect(page.getByRole("heading", { name: `Child Page: ${childName}` })).toBeVisible();
    await page.getByRole("combobox", { name: "Tool to add" }).selectOption("tasks");
    await page.getByRole("button", { name: "Add tool view" }).click();
    await page.getByRole("button", { name: "Save Page" }).click();
    await expect(page.getByRole("button", { name: /Saved/ })).toBeVisible({ timeout: 15000 });
    await page.getByRole("link", { name: "Open Page", exact: true }).click();

    const taskName = "E2E Task Preserved Across Page Move " + Date.now();
    const taskForm = page.locator("form").filter({ has: page.getByPlaceholder("Task name") });
    await taskForm.getByPlaceholder("Task name").fill(taskName);
    await submitTaskForm(page, taskForm);
    const taskRecord = page.getByTestId("task-record").filter({ hasText: taskName });
    await expect(taskRecord).toBeVisible({ timeout: 15000 });
    const taskRecordId = await taskRecord.getAttribute("data-record-id");

    await page.locator('a[href="/pages"]').first().click();
    await page.getByRole("button", { name: new RegExp(childName) }).first().click();
    await expect(page.getByRole("heading", { name: `Child Page: ${childName}` })).toBeVisible();
    await page.getByRole("combobox", { name: "New parent Page" }).selectOption("");
    await page.getByRole("button", { name: "Move Page", exact: true }).click();
    await expect(page.getByRole("heading", { name: `Page: ${childName}` })).toBeVisible({ timeout: 15000 });

    await page.getByRole("button", { name: new RegExp(grandchildName) }).first().waitFor({ state: "visible", timeout: 15000 });
    await page.getByRole("link", { name: "Open Page", exact: true }).click();
    const preservedTask = page.getByTestId("task-record").filter({ hasText: taskName });
    await expect(preservedTask).toBeVisible({ timeout: 15000 });
    await expect(preservedTask).toHaveAttribute("data-record-id", taskRecordId);
  });

  test("a Page view can display an unassociated standalone record without associating it", async ({ page }) => {
    await login(page);

    await page.getByRole("link", { name: "Tools", exact: true }).click();
    await page.locator('a[href="/tools/tasks"]').click();
    const taskName = "Unassociated Scope Task " + Date.now();
    await page.locator("label").filter({ hasText: /^Reminder/ }).locator("select").selectOption("daily");
    await page.getByPlaceholder("Task name").fill(taskName);
    await expect(page.getByLabel("Priority", { exact: true })).toBeVisible();
    await submitTaskForm(page);
    await expect(page.getByText(taskName, { exact: true })).toBeVisible({ timeout: 15000 });

    await page.locator('a[href="/pages"]').first().click();
    const pageName = "E2E Display Scope " + Date.now();
    await page.getByPlaceholder("New Page name...").fill(pageName);
    await page.getByRole("button", { name: "Create Page" }).click();
    await expect(page.getByRole("heading", { name: `Page: ${pageName}` })).toBeVisible({ timeout: 15000 });

    await page.getByRole("combobox", { name: "Tool to add" }).selectOption("tasks");
    await page.getByRole("button", { name: "Add tool view" }).click();
    await page.getByLabel("Record scope").nth(0).selectOption("all");
    await page.getByRole("button", { name: "Add tool view" }).click();

    await page.getByRole("button", { name: "Save Page" }).click();
    await expect(page.getByRole("button", { name: /Saved/ })).toBeVisible({ timeout: 15000 });
    await page.getByRole("link", { name: "Open Page" }).click();
    await expect(page.getByRole("heading", { name: pageName, exact: true })).toBeVisible();

    await expect(page.getByPlaceholder("Task name")).toHaveCount(2);
    const visibleTask = page.getByTestId("task-record").filter({ hasText: taskName });
    await expect(visibleTask).toHaveCount(1, { timeout: 15000 });
    const originalRecordId = await visibleTask.getAttribute("data-record-id");
    await page.getByRole("button", { name: `Complete task: ${taskName}` }).click();
    await expect.poll(async () => page.getByTestId("task-record").filter({ hasText: taskName }).getAttribute("data-record-id")).not.toBe(originalRecordId);
    await expect(page.getByTestId("task-record").filter({ hasText: taskName })).toHaveCount(1);
  });

  test("a Page can show two independent Tasks views over the same records", async ({ page }) => {
    await login(page);

    const pageName = "E2E Tool Views " + Date.now();
    await page.locator('a[href="/pages"]').first().click();
    await page.getByPlaceholder("New Page name...").fill(pageName);
    await page.getByRole("button", { name: "Create Page" }).click();
    await expect(page.getByRole("heading", { name: `Page: ${pageName}` })).toBeVisible({ timeout: 15000 });

    await page.getByRole("combobox", { name: "Tool to add" }).selectOption("tasks");
    await page.getByRole("button", { name: "Add tool view" }).click();
    await page.getByRole("combobox", { name: "Tool to add" }).selectOption("focus");
    await page.getByRole("button", { name: "Add tool view" }).click();
    await expect(page.getByText("Placement 1")).toBeVisible();
    await expect(page.getByText("Placement 2")).toBeVisible();
    await page.getByRole("button", { name: "Duplicate Tasks view" }).click();
    await expect(page.getByText("Placement 3")).toBeVisible();
    await page.getByRole("button", { name: "Move Focus Sessions view up" }).click();

    await page.getByRole("button", { name: "Save Page" }).click();
    await expect(page.getByRole("button", { name: /Saved/ })).toBeVisible({ timeout: 15000 });
    await page.getByRole("link", { name: "Open Page" }).click();
    await expect(page.getByRole("heading", { name: pageName, exact: true })).toBeVisible();

    await expect(page.getByPlaceholder("Task name")).toHaveCount(2);
    await expect(page.locator(".text-5xl")).toHaveCount(1);
    const taskName = "Shared View Task " + Date.now();
    await page.getByPlaceholder("Task name").nth(0).fill(taskName);
    await submitTaskForm(page, page.locator("form").filter({ has: page.getByPlaceholder("Task name") }).nth(0));
    const sharedRows = page.getByTestId("task-record").filter({ hasText: taskName });
    await expect(sharedRows).toHaveCount(2, { timeout: 15000 });
    const sharedRecordIds = await sharedRows.evaluateAll((rows) => rows.map((row) => row.getAttribute("data-record-id")));
    expect(new Set(sharedRecordIds).size).toBe(1, "both Task views must render the same persisted Activity record");
  });

  test("recurring Tasks create one deterministic next occurrence across retries", async ({ page }) => {
    await login(page);
    const pageName = "E2E Recurring Tasks " + Date.now();
    const taskName = "E2E Daily Task " + Date.now();
    await page.goto("/pages");
    await page.getByPlaceholder("New Page name...").fill(pageName);
    await page.getByRole("button", { name: "Create Page" }).click();
    await expect(page.getByRole("heading", { name: `Page: ${pageName}` })).toBeVisible({ timeout: 15000 });
    await page.getByRole("combobox", { name: "Tool to add" }).selectOption("tasks");
    await page.getByRole("button", { name: "Add tool view" }).click();
    await page.getByLabel("Task status").selectOption("all");
    await page.getByRole("button", { name: "Save Page" }).click();
    await expect(page.getByRole("button", { name: /Saved/ })).toBeVisible({ timeout: 15000 });
    await page.getByRole("link", { name: "Open Page" }).click();

    const taskForm = page.locator("form").filter({ has: page.getByPlaceholder("Task name") });
    await taskForm.getByPlaceholder("Task name").fill(taskName);
    await taskForm.getByLabel("Priority").selectOption("normal");
    await taskForm.getByLabel("Reminder").selectOption("daily");
    await submitTaskForm(page, taskForm);
    const taskRows = page.getByTestId("task-record").filter({ hasText: taskName });
    await expect(taskRows).toHaveCount(1, { timeout: 15000 });

    await taskRows.first().getByRole("button", { name: `Complete task: ${taskName}` }).click();
    await expect(taskRows).toHaveCount(2, { timeout: 15000 });
    await page.getByRole("button", { name: `Reopen task: ${taskName}` }).click();
    await taskRows.first().getByRole("button", { name: `Complete task: ${taskName}` }).click();
    await expect(taskRows).toHaveCount(2, { timeout: 15000 });
  });

  test("standalone Tasks opens without a Page and saves an unassociated task", async ({ page }) => {
    await login(page);

    await page.getByRole("link", { name: "Tools", exact: true }).click();
    await expect(page.getByRole("heading", { name: "Tools", exact: true })).toBeVisible();

    await page.locator('a[href="/tools/tasks"]').click();
    await expect(page).toHaveURL(/\/tools\/tasks$/);
    await expect(page.locator("header").getByRole("heading", { name: "Tasks", exact: true })).toBeVisible();
    await expect(page.getByText(/Standalone view · records are shared with Page views/)).toBeVisible();

    const taskName = "Standalone E2E Task " + Date.now();
    await page.getByPlaceholder("Task name").fill(taskName);
    await submitTaskForm(page);
    await expect(page.getByText(taskName, { exact: true })).toBeVisible({ timeout: 15000 });
  });

  test("Habits supports targets, idempotent check-ins, archive and shared Page views", async ({ page }) => {
    await login(page);
    await page.goto("/tools/habits");

    const originalName = "E2E Shared Habit " + Date.now();
    const editedName = originalName + " Updated";
    await page.getByPlaceholder("Habit name").fill(originalName);
    await page.getByLabel("Habit cadence").selectOption("weekly");
    await page.getByLabel("Habit target per period").fill("2");
    await page.getByRole("button", { name: "Add habit", exact: true }).click();
    await expect(page.getByText(originalName, { exact: true })).toBeVisible();
    await expect(page.getByText("0/2 this period", { exact: true })).toBeVisible();
    await expect(page.getByText(/No reminder/)).toBeVisible();

    await page.getByRole("button", { name: "Check in", exact: true }).click();
    await expect(page.getByText("1/2 this period", { exact: true })).toBeVisible();
    await expect(page.getByText("History (1 check-ins)", { exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: "Check in", exact: true })).toBeDisabled();

    await page.getByRole("button", { name: "Edit", exact: true }).click();
    await page.getByLabel("Edit habit name").fill(editedName);
    await page.getByLabel("Edit habit target").fill("3");
    await page.getByLabel("Edit habit reminder").fill("09:15");
    await page.getByRole("button", { name: "Save", exact: true }).click();
    await expect(page.getByText(editedName, { exact: true })).toBeVisible();
    await expect(page.getByText("1/3 this period", { exact: true })).toBeVisible();
    await expect(page.getByText(/09:15/)).toBeVisible();
    await expect(page.getByText("History (1 check-ins)", { exact: true })).toBeVisible();

    await page.getByRole("button", { name: "Archive", exact: true }).click();
    await expect(page.getByText(editedName, { exact: true })).toHaveCount(0);
    await page.getByLabel("Show archived").check();
    await expect(page.getByText(editedName, { exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Restore", exact: true }).click();
    await expect(page.getByText(editedName, { exact: true })).toBeVisible();

    const pageName = "E2E Habits Shared Page " + Date.now();
    await page.locator('a[href="/pages"]').first().click();
    await page.getByPlaceholder("New Page name...").fill(pageName);
    await page.getByRole("button", { name: "Create Page" }).click();
    await expect(page.getByRole("heading", { name: `Page: ${pageName}` })).toBeVisible({ timeout: 15000 });
    await page.getByRole("combobox", { name: "Tool to add" }).selectOption("habits");
    await page.getByRole("button", { name: "Add tool view" }).click();
    await page.getByLabel("Record scope").selectOption("all");
    await page.getByRole("button", { name: "Save Page" }).click();
    await expect(page.getByRole("button", { name: /Saved/ })).toBeVisible({ timeout: 15000 });
    await page.getByRole("link", { name: "Open Page" }).click();
    await expect(page.getByRole("heading", { name: pageName, exact: true })).toBeVisible();
    await expect(page.getByText(editedName, { exact: true })).toBeVisible();
    await expect(page.getByText("1/3 this period", { exact: true })).toBeVisible();

    await page.getByRole("button", { name: "Edit", exact: true }).click();
    await page.getByLabel("Edit habit name").fill(originalName + " Page Edit");
    await page.getByRole("button", { name: "Save", exact: true }).click();
    await expect(page.getByText(originalName + " Page Edit", { exact: true })).toBeVisible();

    await page.goto("/tools/habits");
    await expect(page.getByText(originalName + " Page Edit", { exact: true })).toBeVisible();
    await expect(page.getByText("1/3 this period", { exact: true })).toBeVisible();
  });

  test("standalone Pomodoro persists one session after completion and reload", async ({ page }) => {
    await login(page);
    await page.goto("/pomodoro");
    await expect(page.getByRole("heading", { name: "Pomodoro", exact: true })).toBeVisible();

    const readTodayMinutes = async () => {
      const text = await page.locator("header p").first().innerText();
      return Number(text.match(/Today:\s*(\d+)\s*min/)?.[1] || 0);
    };
    const before = await readTodayMinutes();

    await page.getByRole("button", { name: "Custom", exact: true }).click();
    await page.getByRole("spinbutton", { name: "Focus min" }).fill("1");
    await page.getByRole("spinbutton", { name: "Break min" }).fill("1");
    await expect(page.locator(".text-6xl")).toHaveText("01:00");

    await page.clock.install();
    await page.getByRole("button", { name: "Start", exact: true }).click();
    await page.clock.runFor(60_000);
    await expect(page.getByText("Break", { exact: true })).toBeVisible();
    await expect.poll(readTodayMinutes).toBe(before + 1);

    await page.reload();
    await expect.poll(readTodayMinutes).toBe(before + 1);
  });

  test("Page Focus view persists one completed session after reload", async ({ page }) => {
    await login(page);

    const pageName = "E2E Focus Timer " + Date.now();
    await page.locator('a[href="/pages"]').first().click();
    await page.getByPlaceholder("New Page name...").fill(pageName);
    await page.getByRole("button", { name: "Create Page" }).click();
    await expect(page.getByRole("heading", { name: `Page: ${pageName}` })).toBeVisible({ timeout: 15000 });

    await page.getByRole("combobox", { name: "Tool to add" }).selectOption("focus");
    await page.getByRole("button", { name: "Add tool view" }).click();
    await page.getByLabel("Focus minutes").fill("1");
    await page.getByLabel("Break minutes").fill("1");
    await page.getByRole("button", { name: "Save Page" }).click();
    await expect(page.getByRole("button", { name: /Saved/ })).toBeVisible({ timeout: 15000 });
    await page.getByRole("link", { name: "Open Page" }).click();
    await expect(page.getByRole("heading", { name: pageName, exact: true })).toBeVisible();
    await expect(page.getByText("0 sessions", { exact: true })).toBeVisible();
    await expect(page.locator(".text-5xl")).toHaveText("01:00");

    await page.clock.install();
    await page.getByRole("button", { name: "Start", exact: true }).click();
    await page.clock.runFor(60_000);
    await expect(page.locator(".text-5xl")).toHaveText("01:00");
    await expect(page.getByText("1 sessions", { exact: true })).toBeVisible();
    await expect(page.getByText("1 min recorded.", { exact: true })).toBeVisible();

    await page.reload();
    await expect(page.getByRole("heading", { name: pageName, exact: true })).toBeVisible();
    await expect(page.getByText("1 sessions", { exact: true })).toBeVisible();
    await expect(page.getByText("1 min recorded.", { exact: true })).toBeVisible();
  });

  test("global tool defaults persist and Page views override them independently", async ({ page }) => {
    await login(page);

    await page.getByRole("link", { name: "Tools", exact: true }).click();
    const defaults = page.locator('section[aria-label="Global tool defaults"]');
    const focusDefaults = defaults.locator(".card").filter({ hasText: "Focus Sessions" });
    await focusDefaults.getByLabel("Focus minutes").fill("40");
    await focusDefaults.getByLabel("Break minutes").fill("8");
    await focusDefaults.getByRole("button", { name: "Save defaults" }).click();
    await expect(page.getByRole("status").filter({ hasText: "Global defaults saved." })).toBeVisible({ timeout: 15000 });
    await expect(focusDefaults.getByLabel("Focus minutes")).toHaveValue("40");
    await expect(focusDefaults.getByLabel("Break minutes")).toHaveValue("8");

    await page.reload();
    await expect(defaults.getByLabel("Focus minutes")).toHaveValue("40");
    await page.getByRole("link", { name: /Focus Sessions/ }).click();
    await expect(page.getByLabel("Focus", { exact: true })).toHaveValue("40");
    await expect(page.getByLabel("Break", { exact: true })).toHaveValue("8");

    await page.locator('a[href="/pages"]').first().click();
    const pageName = "E2E Focus Override " + Date.now();
    await page.getByPlaceholder("New Page name...").fill(pageName);
    await page.getByRole("button", { name: "Create Page" }).click();
    await expect(page.getByRole("heading", { name: `Page: ${pageName}` })).toBeVisible({ timeout: 15000 });
    await page.getByRole("combobox", { name: "Tool to add" }).selectOption("focus");
    await page.getByRole("button", { name: "Add tool view" }).click();
    await page.getByLabel("Focus minutes").fill("50");
    await page.getByRole("button", { name: "Save Page" }).click();
    await expect(page.getByRole("button", { name: /Saved/ })).toBeVisible({ timeout: 15000 });
    await page.getByRole("link", { name: "Open Page" }).click();
    await expect(page.getByRole("heading", { name: pageName, exact: true })).toBeVisible();
    await expect(page.getByLabel("Focus", { exact: true })).toHaveValue("50");
    await expect(page.getByLabel("Break", { exact: true })).toHaveValue("8");
  });

  test("Tasks Page views apply local sorting, grouping, layout, and visible-field settings", async ({ page }) => {
    await login(page);

    const pageName = "E2E Configurable View " + Date.now();
    await page.locator('a[href="/pages"]').first().click();
    await page.getByPlaceholder("New Page name...").fill(pageName);
    await page.getByRole("button", { name: "Create Page" }).click();
    await expect(page.getByRole("heading", { name: `Page: ${pageName}` })).toBeVisible({ timeout: 15000 });

    await page.getByRole("combobox", { name: "Tool to add" }).selectOption("tasks");
    await page.getByRole("button", { name: "Add tool view" }).click();
    await page.getByLabel("Record scope").selectOption("all");
    await page.getByLabel("Sort tasks by").selectOption("title");
    await page.getByLabel("Sort direction").selectOption("asc");
    await page.getByLabel("Group tasks by").selectOption("priority");
    await page.getByLabel("Task layout").selectOption("compact");
    await page.locator("label").filter({ hasText: "Show due date" }).locator('input[type="checkbox"]').uncheck();

    await page.getByRole("button", { name: "Save Page" }).click();
    await expect(page.getByRole("button", { name: /Saved/ })).toBeVisible({ timeout: 15000 });
    await page.getByRole("link", { name: "Open Page" }).click();
    await expect(page.getByRole("heading", { name: pageName, exact: true })).toBeVisible();

    const taskForm = page.locator("form").filter({ has: page.getByPlaceholder("Task name") });
    await taskForm.getByPlaceholder("Task name").fill("Alpha configurable task");
    await taskForm.locator("select").nth(0).selectOption("high");
    await submitTaskForm(page, taskForm);
    await expect(page.getByTestId("task-record").filter({ hasText: "Alpha configurable task" })).toBeVisible({ timeout: 15000 });

    const records = page.getByTestId("task-record");
    await expect(records.first()).toContainText("Alpha configurable task");
    await expect(records.first().locator("span")).toHaveCount(2);
    await expect(page.getByText("high", { exact: true }).first()).toBeVisible();
  });

  test("Tasks can be edited, filtered, completed, and reopened without changing record identity", async ({ page }) => {
    await login(page);

    const stamp = Date.now();
    const pageName = "E2E Task Lifecycle " + stamp;
    const taskName = "E2E Task Original " + stamp;
    const editedName = "E2E Task Edited " + stamp;
    const dueDate = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

    await page.locator('a[href="/pages"]').first().click();
    await page.getByPlaceholder("New Page name...").fill(pageName);
    await page.getByRole("button", { name: "Create Page" }).click();
    await expect(page.getByRole("heading", { name: `Page: ${pageName}` })).toBeVisible({ timeout: 15000 });
    await page.getByRole("combobox", { name: "Tool to add" }).selectOption("tasks");
    await page.getByRole("button", { name: "Add tool view" }).click();
    await page.getByLabel("Priority filter").selectOption("all");
    await page.getByLabel("Group tasks by").selectOption("status");
    await page.getByRole("button", { name: "Save Page" }).click();
    await expect(page.getByRole("button", { name: /Saved/ })).toBeVisible({ timeout: 15000 });
    await page.getByRole("link", { name: "Open Page", exact: true }).click();

    const taskForm = page.locator("form").filter({ has: page.getByPlaceholder("Task name") });
    await taskForm.getByPlaceholder("Task name").fill(taskName);
    await taskForm.locator("select").nth(0).selectOption("high");
    await submitTaskForm(page, taskForm);
    const originalRecord = page.getByTestId("task-record").filter({ hasText: taskName });
    await expect(originalRecord).toBeVisible({ timeout: 15000 });
    const recordId = await originalRecord.getAttribute("data-record-id");

    await originalRecord.getByText("Edit task", { exact: true }).click();
    await originalRecord.getByLabel(`Task title for ${taskName}`).fill(editedName);
    await originalRecord.getByLabel(`Due date for ${taskName}`).fill(dueDate);
    await originalRecord.getByLabel(`Priority for ${taskName}`).selectOption("low");
    await originalRecord.getByRole("button", { name: "Save task", exact: true }).click();
    const editedRecord = page.getByTestId("task-record").filter({ hasText: editedName });
    await expect(editedRecord.getByRole("button", { name: "Saved", exact: true })).toBeVisible({ timeout: 15000 });
    await expect(editedRecord).toHaveAttribute("data-record-id", recordId);
    await expect(editedRecord.getByLabel(`Due date for ${editedName}`)).toHaveValue(dueDate);
    await expect(editedRecord.getByText("low", { exact: true })).toBeVisible();

    await page.getByRole("button", { name: `Complete task: ${editedName}` }).click();
    await expect(editedRecord).toHaveCount(0, { timeout: 15000 });

    await page.locator('a[href="/pages"]').first().click();
    await page.getByRole("button", { name: new RegExp(pageName) }).first().click();
    await page.getByLabel("Task status").selectOption("completed");
    await page.getByRole("button", { name: "Save Page" }).click();
    await expect(page.getByRole("button", { name: /Saved/ })).toBeVisible({ timeout: 15000 });
    await page.getByRole("link", { name: "Open Page", exact: true }).click();

    const completedRecord = page.getByTestId("task-record").filter({ hasText: editedName });
    await expect(completedRecord).toBeVisible({ timeout: 15000 });
    await expect(page.getByRole("img", { name: `Completed task: ${editedName}` })).toBeVisible();
    await expect(page.getByText("completed", { exact: true }).first()).toBeVisible();
    await page.getByRole("button", { name: `Reopen task: ${editedName}` }).click();
    await expect(completedRecord).toHaveCount(0, { timeout: 15000 });

    await page.locator('a[href="/pages"]').first().click();
    await page.getByRole("button", { name: new RegExp(pageName) }).first().click();
    await page.getByLabel("Task status").selectOption("open");
    await page.getByRole("button", { name: "Save Page" }).click();
    await expect(page.getByRole("button", { name: /Saved/ })).toBeVisible({ timeout: 15000 });
    await page.getByRole("link", { name: "Open Page", exact: true }).click();

    const reopenedRecord = page.getByTestId("task-record").filter({ hasText: editedName });
    await expect(reopenedRecord).toBeVisible({ timeout: 15000 });
    await expect(reopenedRecord).toHaveAttribute("data-record-id", recordId);
    await expect(page.getByRole("button", { name: `Complete task: ${editedName}` })).toBeVisible();
  });

  test("@phase3 personal time format persists after reload", async ({ page }) => {
    await login(page);
    await page.goto("/settings/configuration");
    await expect(page.getByRole("heading", { name: "Settings", exact: true })).toBeVisible();

    const timeFormat = page.locator("label").filter({ hasText: /^Time format/ }).getByRole("combobox");
    await timeFormat.selectOption("12h");
    await page.getByLabel("First day of week").selectOption("1");
    await page.getByRole("button", { name: "Save personal settings" }).click();
    await expect(page.getByText("Saved ✓")).toBeVisible({ timeout: 15000 });

    await page.reload();
    await expect(page.locator("label").filter({ hasText: /^Time format/ }).getByRole("combobox")).toHaveValue("12h");
    await expect(page.getByLabel("First day of week")).toHaveValue("1");

    await page.goto("/calendar");
    await expect(page.getByTestId("calendar-weekday-header").locator("div")).toHaveText(["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]);
    await expect(page.getByText(/AH$/).first()).toBeVisible();
  });

  test("Tasks can be searched and safely archived without losing other records", async ({ page }) => {
    await login(page);
    await page.goto("/tools/tasks");
    await expect(page.getByRole("heading", { name: "Tasks", exact: true })).toBeVisible({ timeout: 15000 });

    const taskName = "E2E Search Archive Task " + Date.now();
    const taskForm = page.locator("form").filter({ has: page.getByPlaceholder("Task name") }).first();
    await taskForm.getByPlaceholder("Task name").fill(taskName);
    await taskForm.getByLabel("Priority").selectOption("normal");
    await taskForm.getByRole("button", { name: "Add task", exact: true }).click();

    const task = page.getByTestId("task-record").filter({ hasText: taskName });
    await expect(task).toBeVisible({ timeout: 15000 });
    await page.getByLabel("Search tasks").fill("no matching task");
    await expect(task).toHaveCount(0);
    await page.getByLabel("Search tasks").fill(taskName);
    await expect(task).toBeVisible();

    page.once("dialog", (confirmation) => confirmation.accept());
    await page.getByRole("button", { name: "Archive task: " + taskName, exact: true }).click();
    await expect(task).toHaveCount(0);
    await page.reload();
    await expect(page.getByTestId("task-record").filter({ hasText: taskName })).toHaveCount(0);
    await page.getByLabel("Show archived").check();
    const archivedTask = page.getByTestId("task-record").filter({ hasText: taskName });
    await expect(archivedTask).toBeVisible();
    await archivedTask.getByRole("button", { name: "Restore task: " + taskName, exact: true }).click();
    await expect(archivedTask).toBeVisible();
  });

  test("Dashboard layouts and widgets create, configure, duplicate, remove and persist", async ({ page }) => {
    await login(page);
    await page.goto("/settings/configuration");
    const layouts = page.getByLabel("Dashboard layout");
    await expect(layouts).toBeVisible({ timeout: 15000 });
    const initialCount = await layouts.locator("option").count();

    await page.getByRole("button", { name: "New layout", exact: true }).click();
    await expect(layouts.locator("option")).toHaveCount(initialCount + 1);
    const newLayoutId = await layouts.inputValue();
    await page.getByPlaceholder("Dashboard").fill("E2E Dashboard Layout");
    await page.getByLabel("Add dashboard widget").selectOption("counter");

    const counter = page.getByRole("group", { name: "Dashboard widget Counter" });
    await expect(counter).toBeVisible();
    await counter.getByPlaceholder("Counter").fill("E2E Daily Counter");
    const widgetOrderBefore = await page.locator('[aria-label^="Dashboard widget "]').evaluateAll((elements) => elements.map((element) => element.getAttribute("aria-label")));
    await counter.getByRole("button", { name: "Move Counter up", exact: true }).click();
    const widgetOrderAfter = await page.locator('[aria-label^="Dashboard widget "]').evaluateAll((elements) => elements.map((element) => element.getAttribute("aria-label")));
    expect(widgetOrderAfter.indexOf("Dashboard widget Counter")).toBe(widgetOrderBefore.indexOf("Dashboard widget Counter") - 1);
    await counter.getByLabel("Collapsed").check();
    await counter.getByRole("button", { name: "Duplicate Counter", exact: true }).click();
    await expect(page.getByRole("group", { name: "Dashboard widget Counter" })).toHaveCount(2);
    await page.getByRole("group", { name: "Dashboard widget Counter" }).nth(1).getByRole("button", { name: "Remove Counter", exact: true }).click();
    await expect(page.getByRole("group", { name: "Dashboard widget Counter" })).toHaveCount(1);

    await page.getByRole("button", { name: "Save personal settings", exact: true }).click();
    await expect(page.getByText("Saved ✓", { exact: true })).toBeVisible({ timeout: 15000 });
    await page.reload();
    await expect(page.getByLabel("Dashboard layout")).toHaveValue(newLayoutId);
    await expect(page.getByPlaceholder("Dashboard")).toHaveValue("E2E Dashboard Layout");
    const persistedCounter = page.getByRole("group", { name: "Dashboard widget Counter" });
    await expect(persistedCounter.getByPlaceholder("Counter")).toHaveValue("E2E Daily Counter");
    await expect(persistedCounter.getByLabel("Collapsed")).toBeChecked();

    page.once("dialog", (confirmation) => confirmation.accept());
    await page.getByRole("button", { name: "Delete layout", exact: true }).click();
    await expect(page.getByLabel("Dashboard layout").locator("option")).toHaveCount(initialCount);
    await page.getByRole("button", { name: "Save personal settings", exact: true }).click();
    await expect(page.getByText("Saved ✓", { exact: true })).toBeVisible({ timeout: 15000 });
    await page.reload();
    await expect(page.getByLabel("Dashboard layout").locator("option")).toHaveCount(initialCount);
    await expect(page.getByLabel("Dashboard layout").locator("option")).not.toContainText("E2E Dashboard Layout");
  });

  test("Workouts support dated records, units, editing and persistence", async ({ page }) => {
    await login(page);
    await page.goto("/tools/workout");
    await expect(page.getByRole("heading", { name: "Workouts", exact: true })).toBeVisible({ timeout: 15000 });

    const exercise = "E2E Workout " + Date.now();
    const workoutDate = await page.getByLabel("Workout date").inputValue();
    await page.getByPlaceholder("Exercise").fill(exercise);
    await page.getByPlaceholder("Sets").fill("3");
    await page.getByPlaceholder("Reps").fill("8");
    await page.getByPlaceholder("Load").fill("40");
    await page.getByLabel("Load unit").selectOption("lb");
    await page.getByPlaceholder("Minutes").fill("30");
    await page.getByRole("button", { name: "Add workout", exact: true }).click();

    const workoutRows = page.getByRole("group", { name: "Workout " + exercise + " " + workoutDate });
    await expect(workoutRows).toHaveCount(1, { timeout: 15000 });
    await expect(workoutRows.first()).toContainText("3×8 · 40 lb · 30m");

    // A second intentional submission with the same values is a new record.
    await page.getByPlaceholder("Exercise").fill(exercise);
    await page.getByLabel("Workout date").fill(workoutDate);
    await page.getByPlaceholder("Sets").fill("3");
    await page.getByPlaceholder("Reps").fill("8");
    await page.getByPlaceholder("Load").fill("40");
    await page.getByLabel("Load unit").selectOption("lb");
    await page.getByPlaceholder("Minutes").fill("30");
    await page.getByRole("button", { name: "Add workout", exact: true }).click();
    await expect(workoutRows).toHaveCount(2, { timeout: 15000 });

    const workoutRow = workoutRows.first();
    await workoutRow.getByRole("button", { name: "Edit", exact: true }).click();
    await page.getByPlaceholder("Reps").fill("10");
    await page.getByLabel("Load unit").selectOption("kg");
    await page.getByRole("button", { name: "Save changes", exact: true }).click();
    await expect(workoutRow).toContainText("3×10 · 40 kg · 30m", { timeout: 15000 });
    await expect(page.getByRole("button", { name: "Add workout", exact: true })).toBeVisible({ timeout: 15000 });

    await page.reload();
    await expect(page.getByRole("group", { name: "Workout " + exercise + " " + workoutDate }).filter({ hasText: "3×10 · 40 kg · 30m" })).toHaveCount(1, { timeout: 15000 });
  });

  test("Measurements support dated values, units, Node/Goal associations, editing and persistence", async ({ page }) => {
    await login(page);

    const goalName = "E2E Measurement Goal " + Date.now();
    await page.goto("/tools/goals");
    await expect(page.getByRole("heading", { name: "Goals", exact: true })).toBeVisible({ timeout: 15000 });
    await page.getByPlaceholder("Goal").fill(goalName);
    await page.getByPlaceholder("Target").fill("10");
    await page.getByRole("button", { name: "Add goal", exact: true }).click();
    await expect(page.getByRole("group", { name: "Goal " + goalName })).toBeVisible({ timeout: 15000 });

    const nodeName = "E2E Measurement Node " + Date.now();
    await page.goto("/study");
    await page.getByPlaceholder("e.g. Neural Networks").fill(nodeName);
    await page.getByRole("button", { name: "Create", exact: true }).click();
    await expect(page.getByRole("heading", { name: nodeName, exact: true })).toBeVisible({ timeout: 15000 });

    await page.goto("/tools/measurements");
    await expect(page.getByRole("heading", { name: "Measurements", exact: true })).toBeVisible({ timeout: 15000 });
    const measurementName = "E2E Measurement " + Date.now();
    const measurementDate = await page.getByLabel("Measurement date").inputValue();
    await page.getByPlaceholder("Measurement name").fill(measurementName);
    await page.getByPlaceholder("Value").fill("70");
    await page.getByPlaceholder("Unit").fill("kg");
    const nodeSelect = page.getByLabel("Measurement Node", { exact: true });
    const goalSelect = page.getByLabel("Measurement Goal", { exact: true });
    await nodeSelect.selectOption({ label: nodeName });
    await goalSelect.selectOption({ label: goalName });
    const nodeId = await nodeSelect.inputValue();
    const goalId = await goalSelect.inputValue();
    await page.getByRole("button", { name: "Log measurement", exact: true }).click();

    const measurementRow = page.getByRole("group", { name: "Measurement " + measurementName + " " + measurementDate });
    await expect(measurementRow).toBeVisible({ timeout: 15000 });
    await expect(measurementRow).toContainText("70 kg");

    const previousDateObject = new Date(measurementDate + "T00:00:00.000Z");
    previousDateObject.setUTCDate(previousDateObject.getUTCDate() - 1);
    const previousDate = previousDateObject.toISOString().slice(0, 10);
    await page.getByPlaceholder("Measurement name").fill(measurementName);
    await page.getByPlaceholder("Value").fill("72");
    await page.getByPlaceholder("Unit").fill("kg");
    await page.getByLabel("Measurement date").fill(previousDate);
    await nodeSelect.selectOption({ label: nodeName });
    await goalSelect.selectOption({ label: goalName });
    await page.getByRole("button", { name: "Log measurement", exact: true }).click();
    await expect(measurementRow).toContainText("-2 kg since previous", { timeout: 15000 });

    await measurementRow.getByRole("button", { name: "Edit", exact: true }).click();
    await expect(nodeSelect).toHaveValue(nodeId);
    await expect(goalSelect).toHaveValue(goalId);
    await page.getByPlaceholder("Value").fill("69.5");
    await page.getByPlaceholder("Unit").fill("kg");
    await page.getByRole("button", { name: "Save changes", exact: true }).click();
    await expect(measurementRow).toContainText("69.5 kg", { timeout: 15000 });

    await page.reload();
    const persistedRow = page.getByRole("group", { name: "Measurement " + measurementName + " " + measurementDate });
    await expect(persistedRow).toContainText("69.5 kg", { timeout: 15000 });
    await persistedRow.getByRole("button", { name: "Edit", exact: true }).click();
    await expect(page.getByLabel("Measurement Node", { exact: true })).toHaveValue(nodeId);
    await expect(page.getByLabel("Measurement Goal", { exact: true })).toHaveValue(goalId);
  });

  test("Goals support target progress, date range, Node association, status, editing, archive and history persistence", async ({ page }) => {
    await login(page);
    const nodeName = "E2E Goal Node " + Date.now();
    await page.goto("/study");
    await page.getByPlaceholder("e.g. Neural Networks").fill(nodeName);
    await page.getByRole("button", { name: "Create", exact: true }).click();
    await expect(page.getByRole("heading", { name: nodeName, exact: true })).toBeVisible({ timeout: 15000 });

    await page.goto("/tools/goals");
    await expect(page.getByRole("heading", { name: "Goals", exact: true })).toBeVisible({ timeout: 15000 });

    const goalName = "E2E Goal " + Date.now();
    const updatedName = goalName + " updated";
    const startDate = await page.getByLabel("Goal start date").inputValue();
    const end = new Date(startDate + "T00:00:00.000Z");
    end.setUTCDate(end.getUTCDate() + 30);
    const targetDate = end.toISOString().slice(0, 10);
    const goalNode = page.getByLabel("Goal Node", { exact: true });
    await goalNode.selectOption({ label: nodeName });
    const nodeId = await goalNode.inputValue();
    await page.getByPlaceholder("Goal").fill(goalName);
    await page.getByPlaceholder("Target").fill("10");
    await page.getByPlaceholder("Unit").fill("pages");
    await page.getByLabel("Goal period").selectOption("monthly");
    await page.getByLabel("Goal target date").fill(targetDate);
    await page.getByRole("button", { name: "Add goal", exact: true }).click();

    const goalRow = page.getByRole("group", { name: "Goal " + goalName });
    await expect(goalRow).toBeVisible({ timeout: 15000 });
    const progressInput = goalRow.getByLabel("Progress for " + goalName);
    await progressInput.fill("5");
    await goalRow.getByRole("button", { name: "Log", exact: true }).click();
    await expect(goalRow).toContainText("5 / 10 pages", { timeout: 15000 });
    // A second intentional log with the same value is a distinct user action,
    // not a retry of the previous attempt.
    await progressInput.fill("5");
    await goalRow.getByRole("button", { name: "Log", exact: true }).click();
    await expect(goalRow).toContainText("10 / 10 pages", { timeout: 15000 });

    await goalRow.getByRole("button", { name: "Complete", exact: true }).click();
    await expect(goalRow).toContainText("Completed", { timeout: 15000 });
    await goalRow.getByRole("button", { name: "Reopen", exact: true }).click();
    await expect(goalRow).toContainText("Target reached", { timeout: 15000 });
    await expect(goalRow.getByRole("button", { name: "Complete", exact: true })).toBeVisible();

    await goalRow.getByRole("button", { name: "Edit", exact: true }).click();
    await page.getByPlaceholder("Goal").fill(updatedName);
    await page.getByPlaceholder("Target").fill("20");
    await expect(page.getByLabel("Goal start date")).toHaveValue(startDate);
    await expect(page.getByLabel("Goal target date")).toHaveValue(targetDate);
    await expect(goalNode).toHaveValue(nodeId);
    await page.getByRole("button", { name: "Save changes", exact: true }).click();
    const updatedGoalRow = page.getByRole("group", { name: "Goal " + updatedName });
    await expect(updatedGoalRow).toBeVisible({ timeout: 15000 });
    const history = page.getByRole("region", { name: "Goal progress history" });
    await expect(history.getByText(goalName, { exact: true })).toHaveCount(2, { timeout: 5000 });

    await page.reload();
    const persistedGoal = page.getByRole("group", { name: "Goal " + updatedName });
    await expect(persistedGoal).toBeVisible({ timeout: 15000 });
    await persistedGoal.getByRole("button", { name: "Edit", exact: true }).click();
    await expect(page.getByLabel("Goal start date")).toHaveValue(startDate);
    await expect(page.getByLabel("Goal target date")).toHaveValue(targetDate);
    await expect(page.getByLabel("Goal Node", { exact: true })).toHaveValue(nodeId);

    page.once("dialog", (confirmation) => confirmation.accept());
    await persistedGoal.getByRole("button", { name: "Archive", exact: true }).click();
    await expect(persistedGoal).toHaveCount(0);
    await page.reload();
    await expect(page.getByRole("region", { name: "Goal progress history" }).getByText(goalName, { exact: true })).toHaveCount(2, { timeout: 15000 });
    await expect(page.getByRole("group", { name: "Goal " + updatedName })).toHaveCount(0);
  });

  test("Page save failures remain visible and preserve the unsaved draft", async ({ page }) => {
    await login(page);
    await page.goto("/pages");
    const pageName = "E2E Save Error " + Date.now();
    await page.getByPlaceholder("New Page name...").fill(pageName);
    await page.getByRole("button", { name: "Create Page", exact: true }).click();
    await expect(page.getByRole("heading", { name: "Page: " + pageName, exact: true })).toBeVisible({ timeout: 15000 });

    const sidebarOrder = page.getByLabel("Sidebar order");
    const nextOrder = Number(await sidebarOrder.inputValue()) + 1;
    await sidebarOrder.fill(String(nextOrder));
    await page.evaluate(() => { window.__FOCUSOS_E2E_FAIL_NEXT_PAGE_SAVE__ = true; });
    await page.getByRole("button", { name: "Save Page", exact: true }).click();
    await expect(page.getByRole("alert")).toContainText("PERMISSION_DENIED", { timeout: 15000 });
    await expect(sidebarOrder).toHaveValue(String(nextOrder));
  });

  test("@phase3 language options match translations and RTL preferences persist", async ({ page }) => {
    await login(page);
    await page.goto("/settings/configuration");
    const language = page.getByLabel("Language");
    await expect(language).toBeVisible({ timeout: 15000 });
    const languageValues = await language.locator("option").evaluateAll((options) => options.map((option) => option.value));
    expect(languageValues).toEqual(["en", "ur", "hi", "ar", "te", "bn"]);
    const languageLabels = await language.locator("option").evaluateAll((options) => Object.fromEntries(options.map((option) => [option.value, option.textContent])));
    for (const code of ["ur", "hi", "ar", "te", "bn"]) expect(languageLabels[code]).toMatch(/partial|جزوی|आंशिक|جزئية|పాక్షిక|আংশিক/i);

    await language.selectOption("ur");
    await page.getByRole("button", { name: "Save personal settings", exact: true }).click();
    await expect.poll(() => page.evaluate(() => document.documentElement.dir)).toBe("rtl");
    await page.reload();
    await expect(page.getByLabel("Language")).toHaveValue("ur");
    await expect.poll(() => page.evaluate(() => document.documentElement.lang)).toBe("ur");

    await page.getByLabel("Language").selectOption("en");
    await page.getByLabel("Regional format").selectOption("en-US");
    await page.getByLabel("Time zone").selectOption("America/New_York");
    await page.getByRole("button", { name: "Save personal settings", exact: true }).click();
    await expect.poll(() => page.evaluate(() => document.documentElement.dir)).toBe("ltr");
    await expect.poll(() => page.evaluate(() => document.documentElement.dataset.timeZone)).toBe("America/New_York");
    await page.reload();
    await expect(page.getByLabel("Regional format")).toHaveValue("en-US");
    await expect(page.getByLabel("Time zone")).toHaveValue("America/New_York");
    await expect.poll(() => page.evaluate(() => document.documentElement.dataset.timeZone)).toBe("America/New_York");

    await page.getByLabel("Regional format").selectOption("en-IN");
    await page.getByLabel("Time zone").selectOption("Asia/Kolkata");
    await page.getByRole("button", { name: "Save personal settings", exact: true }).click();
    await expect.poll(() => page.evaluate(() => document.documentElement.dataset.timeZone)).toBe("Asia/Kolkata");
  });

  test("@phase3 keyboard focus is visible and reduced-motion preference is respected", async ({ page }) => {
    await login(page);
    await page.goto("/calendar");
    const pageFilter = page.getByLabel("Filter calendar by Page");
    await expect(pageFilter).toBeVisible({ timeout: 15000 });
    await pageFilter.focus();
    await page.keyboard.press("ArrowDown");
    const focusStyle = await pageFilter.evaluate((element) => {
      const style = getComputedStyle(element);
      return { outlineStyle: style.outlineStyle, outlineWidth: style.outlineWidth };
    });
    expect(focusStyle.outlineStyle).not.toBe("none");
    expect(Number.parseFloat(focusStyle.outlineWidth)).toBeGreaterThan(0);

    await page.emulateMedia({ reducedMotion: "reduce" });
    const animationDuration = await page.evaluate(() => {
      const probe = document.createElement("div");
      probe.className = "focusos-page-enter";
      document.body.append(probe);
      const duration = getComputedStyle(probe).animationDuration;
      probe.remove();
      return duration;
    });
    expect(Number.parseFloat(animationDuration)).toBeLessThanOrEqual(0.00001);
  });

  test("@phase3 core forms expose accessible names on primary work surfaces", async ({ page }) => {
    await login(page);
    const routes = [
      "/pages",
      "/tools",
      "/tools/tasks",
      "/tools/focus",
      "/tools/timeTracking",
      "/tools/habits",
      "/tools/goals",
      "/tools/workout",
      "/tools/measurements",
      "/study",
      "/timetables",
      "/pomodoro",
      "/exercise",
      "/habits",
      "/settings",
      "/settings/configuration",
      "/calendar",
    ];

    for (const route of routes) {
      await page.goto(route);
      if (route === "/calendar") {
        await page.getByRole("button", { name: "Event", exact: true }).click();
        await expect(page.getByRole("dialog")).toBeVisible({ timeout: 10000 });
      }
      if (route === "/timetables") {
        await page.getByRole("button", { name: "New Timetable", exact: true }).click();
      }
      if (route === "/pomodoro") {
        await page.getByRole("button", { name: "Custom", exact: true }).click();
      }
      await expect(page.getByRole("main")).toHaveCount(1);
      const unlabeled = await page.locator('input:visible:not([type="hidden"]), select:visible, textarea:visible').evaluateAll((elements) => elements
        .filter((element) => {
          const explicitName = element.getAttribute("aria-label")?.trim() || element.getAttribute("aria-labelledby")?.trim();
          const labelText = Array.from(element.labels || []).some((label) => label.textContent.trim());
          return !explicitName && !labelText;
        })
        .map((element) => ({
          tag: element.tagName.toLowerCase(),
          type: element.getAttribute("type"),
          placeholder: element.getAttribute("placeholder"),
        })));
      expect(unlabeled, `Unlabeled form controls on ${route}`).toEqual([]);

      const unnamedButtons = await page.locator("button:visible").evaluateAll((buttons) => buttons
        .filter((button) => {
          const explicitName = button.getAttribute("aria-label")?.trim() || button.getAttribute("aria-labelledby")?.trim() || button.getAttribute("title")?.trim();
          const textName = button.textContent.trim();
          return !explicitName && (!textName || /^[\p{P}\p{S}\s]+$/u.test(textName));
        })
        .map((button) => button.outerHTML.slice(0, 240)));
      expect(unnamedButtons, `Icon-only buttons without accessible names on ${route}`).toEqual([]);
    }
  });

  test("@phase3 primary work surfaces fit mobile, tablet and desktop viewports", async ({ page }) => {
    await login(page);
    const viewports = [
      { width: 320, height: 720 },
      { width: 375, height: 812 },
      { width: 768, height: 1024 },
      { width: 1280, height: 900 },
    ];
    const routes = ["/", "/pages", "/calendar", "/tools", "/settings", "/study", "/timetables"];
    for (const viewport of viewports) {
      await page.setViewportSize(viewport);
      for (const route of routes) {
        await page.goto(route);
        await expect(page.locator("#main-content")).toBeVisible({ timeout: 15000 });
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        expect(overflow, `Unexpected horizontal page overflow on ${route} at ${viewport.width}px`).toBeLessThanOrEqual(1);
      }
    }
  });

  test("standalone Timer records manual entries and retains values after reload", async ({ page }) => {
    await login(page);
    await page.goto("/tools/timeTracking");
    await expect(page.getByRole("heading", { name: "Timer", exact: true })).toBeVisible({ timeout: 15000 });
    await page.getByPlaceholder("Activity").fill("E2E manual time entry");
    await page.getByPlaceholder("Manual min").fill("15");
    await page.getByRole("button", { name: "Add manual", exact: true }).click();
    await expect(page.getByText("15 minutes recorded.", { exact: true })).toBeVisible({ timeout: 15000 });
    await page.reload();
    await expect(page.getByText("15 minutes recorded.", { exact: true })).toBeVisible({ timeout: 15000 });
  });

  test("Focus sessions retain Task/Node associations and persist exactly once", async ({ page }) => {
    await login(page);
    const nodeName = "E2E Focus Node " + Date.now();
    await page.goto("/study");
    await page.getByPlaceholder("e.g. Neural Networks").fill(nodeName);
    await page.getByRole("button", { name: "Create", exact: true }).click();
    await expect(page.getByRole("heading", { name: nodeName, exact: true })).toBeVisible({ timeout: 15000 });

    const taskName = "E2E Focus Task " + Date.now();
    await page.goto("/tools/tasks");
    await page.getByPlaceholder("Task name").fill(taskName);
    await submitTaskForm(page);
    await expect(page.getByText(taskName, { exact: true })).toBeVisible({ timeout: 15000 });

    await page.goto("/tools/focus");
    await expect(page.getByRole("heading", { name: "Focus Sessions", exact: true })).toBeVisible({ timeout: 15000 });

    const sessionCount = page.getByTestId("focus-session-count");
    await expect(sessionCount).toHaveAttribute("aria-busy", "false", { timeout: 15000 });
    const before = Number((await sessionCount.innerText()).split(" ")[0]);
    const taskSelect = page.getByRole("combobox", { name: "Focus Task", exact: true });
    const nodeSelect = page.getByRole("combobox", { name: "Focus Node", exact: true });
    await expect(taskSelect.locator("option").filter({ hasText: taskName })).toHaveCount(1, { timeout: 15000 });
    await expect(nodeSelect.locator("option").filter({ hasText: nodeName })).toHaveCount(1, { timeout: 15000 });
    await taskSelect.selectOption({ label: taskName });
    await nodeSelect.selectOption({ label: nodeName });
    const taskId = await taskSelect.inputValue();
    const nodeId = await nodeSelect.inputValue();
    await page.clock.install();
    await page.getByLabel("Focus", { exact: true }).fill("1");
    await page.getByLabel("Break", { exact: true }).fill("1");
    await expect(page.getByText("01:00", { exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Start", exact: true }).click();
    await page.clock.runFor(10000);
    await page.getByRole("button", { name: "Reset", exact: true }).click();
    await expect(page.getByText("01:00", { exact: true })).toBeVisible();
    await expect(sessionCount).toHaveText(`${before} sessions`);

    await page.getByRole("button", { name: "Start", exact: true }).click();
    await page.clock.runFor(20000);
    await page.getByRole("button", { name: "Pause", exact: true }).click();
    await expect(page.getByText("00:40", { exact: true })).toBeVisible();
    await page.clock.runFor(15000);
    await expect(page.getByText("00:40", { exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Start", exact: true }).click();
    await page.clock.runFor(41000);
    await expect(sessionCount).toHaveText(`${before + 1} sessions`, { timeout: 15000 });
    await expect(page.getByText("01:00", { exact: true })).toBeVisible();

    // Completing the break returns to focus without creating another session.
    await page.getByRole("button", { name: "Start", exact: true }).click();
    await page.clock.runFor(61000);
    await expect(page.getByLabel("Focus", { exact: true })).toBeVisible();
    await expect(sessionCount).toHaveText(`${before + 1} sessions`);

    await expect(page.getByRole("region", { name: "Focus session history" })).toContainText(taskName);
    await expect(page.getByRole("region", { name: "Focus session history" })).toContainText(nodeName);

    await page.reload();
    await expect(page.getByRole("heading", { name: "Focus Sessions", exact: true })).toBeVisible({ timeout: 15000 });
    await expect(page.getByText(`${before + 1} sessions`, { exact: true })).toBeVisible({ timeout: 15000 });
    await expect(page.getByRole("region", { name: "Focus session history" })).toContainText(taskName);
    await expect(page.getByRole("region", { name: "Focus session history" })).toContainText(nodeName);
    expect(taskId).toBeTruthy();
    expect(nodeId).toBeTruthy();
  });


  test("Calendar events support create, edit, recurrence, Node association and delete persistence", async ({ page }) => {
    await login(page);
    const linkedPageName = "E2E Calendar Page " + Date.now();
    await page.goto("/pages");
    await page.getByPlaceholder("New Page name...").fill(linkedPageName);
    await page.getByRole("button", { name: "Create Page", exact: true }).click();
    await expect(page.getByRole("heading", { name: `Page: ${linkedPageName}` })).toBeVisible({ timeout: 15000 });
    await page.goto("/study");
    const linkedNodeName = "E2E Calendar Node " + Date.now();
    await page.getByPlaceholder("e.g. Neural Networks").fill(linkedNodeName);
    await page.getByRole("button", { name: "Create", exact: true }).click();
    await expect(page.getByRole("heading", { name: linkedNodeName, exact: true })).toBeVisible({ timeout: 15000 });
    await page.goto("/calendar");
    await expect(page.getByRole("heading", { name: "Calendar", exact: true })).toBeVisible({ timeout: 15000 });

    const title = "E2E Calendar Event " + Date.now();
    const updatedTitle = title + " Updated";
    const eventTrigger = page.getByRole("button", { name: "Event", exact: true });
    await eventTrigger.focus();
    await eventTrigger.click();
    const eventDialog = page.getByRole("dialog");
    await expect(eventDialog).toBeVisible();
    await expect(page.getByPlaceholder("Event name")).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(eventDialog).toHaveCount(0);
    await expect(eventTrigger).toBeFocused();
    await eventTrigger.click();
    await expect(eventDialog).toBeVisible();
    await page.getByPlaceholder("Event name").fill(title);
    await page.getByLabel("Repeat").selectOption("weekly");
    const pageSelect = page.getByRole("combobox", { name: "Page", exact: true });
    await expect(pageSelect.locator("option").filter({ hasText: linkedPageName })).toHaveCount(1);
    await pageSelect.selectOption({ label: linkedPageName });
    const nodeSelect = page.getByRole("combobox", { name: "Node", exact: true });
    await expect(nodeSelect.locator("option").filter({ hasText: linkedNodeName })).toHaveCount(1);
    await nodeSelect.selectOption({ label: linkedNodeName });
    await page.getByRole("button", { name: "Save event", exact: true }).click();
    await expect(page.getByRole("button").filter({ hasText: title }).last()).toBeVisible({ timeout: 15000 });

    const generalTitle = "E2E General Event " + Date.now();
    await page.getByRole("button", { name: "Event", exact: true }).click();
    await page.getByPlaceholder("Event name").fill(generalTitle);
    await page.getByRole("button", { name: "Save event", exact: true }).click();
    await expect(page.getByRole("button").filter({ hasText: generalTitle }).last()).toBeVisible({ timeout: 15000 });

    const pageFilter = page.getByLabel("Filter calendar by Page", { exact: true });
    await pageFilter.selectOption({ label: linkedPageName });
    await expect(page.getByRole("button").filter({ hasText: title }).last()).toBeVisible();
    await expect(page.getByRole("button").filter({ hasText: generalTitle })).toHaveCount(0);
    await pageFilter.selectOption("all");
    await expect(page.getByRole("button").filter({ hasText: generalTitle }).last()).toBeVisible();

    const nodeFilter = page.getByLabel("Filter calendar by Node", { exact: true });
    await nodeFilter.selectOption({ label: linkedNodeName });
    await expect(page.getByRole("button").filter({ hasText: title }).last()).toBeVisible();
    await expect(page.getByRole("button").filter({ hasText: generalTitle })).toHaveCount(0);
    await pageFilter.selectOption({ label: linkedPageName });
    await expect(page.getByRole("button").filter({ hasText: title }).last()).toBeVisible();
    await pageFilter.selectOption("all");
    await expect(page.getByRole("button").filter({ hasText: title }).last()).toBeVisible();
    await nodeFilter.selectOption("all");
    await expect(page.getByRole("button").filter({ hasText: generalTitle }).last()).toBeVisible();

    await page.reload();
    const savedEvent = page.getByRole("button").filter({ hasText: title }).last();
    await expect(savedEvent).toBeVisible({ timeout: 15000 });
    await savedEvent.click();
    await expect(page.getByRole("heading", { name: "Edit event", exact: true })).toBeVisible();
    await expect(page.getByRole("combobox", { name: "Node", exact: true }).locator("option:checked")).toHaveText(linkedNodeName);
    await expect(page.getByRole("combobox", { name: "Page", exact: true }).locator("option:checked")).toHaveText(linkedPageName);
    await page.getByPlaceholder("Event name").fill(updatedTitle);
    await page.getByRole("button", { name: "Save event", exact: true }).click();
    await expect(page.getByRole("button").filter({ hasText: updatedTitle }).last()).toBeVisible({ timeout: 15000 });
    await page.getByRole("button").filter({ hasText: updatedTitle }).last().click();
    await expect(page.getByRole("heading", { name: "Edit event", exact: true })).toBeVisible();

    await expect(page.getByRole("button", { name: "Delete", exact: true })).toBeEnabled({ timeout: 15000 });
    page.once("dialog", (dialog) => dialog.accept());
    await page.getByRole("button", { name: "Delete", exact: true }).click();
    await expect(page.getByRole("button").filter({ hasText: updatedTitle })).toHaveCount(0);
  });


  test("user-created capabilities can be attached to Nodes and their values persist", async ({ page }) => {
    await login(page);
    const capabilityName = "E2E Custom Capability " + Date.now();
    const nodeName = "E2E Custom Capability Node " + Date.now();
    const fieldName = "Reference code";

    await page.goto("/settings/configuration");
    const capabilitySection = page.locator("section").filter({ has: page.getByRole("heading", { name: "Create your own capability", exact: true }) });
    await capabilitySection.getByPlaceholder("Capability name").fill(capabilityName);
    await capabilitySection.getByRole("button", { name: "Add custom field", exact: true }).click();
    await capabilitySection.getByLabel("Field name", { exact: true }).fill(fieldName);
    await capabilitySection.getByLabel("Required field", { exact: true }).check();
    await page.getByRole("button", { name: "Create capability", exact: true }).click();
    await expect(page.getByRole("button", { name: "Created ✓", exact: true })).toBeVisible({ timeout: 10000 });

    await page.goto("/study");
    await page.getByPlaceholder("e.g. Neural Networks").fill(nodeName);
    await page.getByRole("button", { name: "Create", exact: true }).click();
    await expect(page.getByRole("heading", { name: nodeName, exact: true })).toBeVisible({ timeout: 15000 });
    await page.getByRole("button", { name: new RegExp(nodeName) }).click();
    await page.getByRole("link", { name: "Open node", exact: true }).click();
    await page.getByRole("button", { name: /Identity/ }).click();
    await page.getByLabel(capabilityName, { exact: true }).check();
    await page.getByRole("button", { name: "Save identity", exact: true }).click();
    await expect(page.getByText(capabilityName, { exact: true }).first()).toBeVisible({ timeout: 15000 });

    const value = "FOCUS-" + Date.now();
    await expect(page.getByRole("textbox", { name: /Reference code/ })).toBeVisible();
    await page.getByRole("button", { name: "Save capability data", exact: true }).click();
    await expect(page.getByText(/Complete required capability fields/)).toBeVisible();
    await page.getByRole("textbox", { name: /Reference code/ }).fill(value);
    await page.getByRole("button", { name: "Save capability data", exact: true }).click();
    await expect(page.getByText("Capability data saved ✓", { exact: true })).toBeVisible({ timeout: 15000 });
    await page.reload();
    await expect(page.getByRole("heading", { name: nodeName, exact: true })).toBeVisible({ timeout: 15000 });
    await expect(page.getByRole("textbox", { name: /Reference code/ })).toHaveValue(value);
  });

  test("Study Nodes open in Node detail and retain hierarchy and capability configuration", async ({ page }) => {
    await login(page);
    await page.goto("/study");
    const parentName = "E2E Study Parent " + Date.now();
    const childName = "E2E Study Child " + Date.now();
    const updatedName = childName + " Updated";

    await page.getByPlaceholder("e.g. Neural Networks").fill(parentName);
    await page.getByRole("button", { name: "Create", exact: true }).click();
    await expect(page.getByRole("heading", { name: parentName, exact: true })).toBeVisible({ timeout: 15000 });

    await page.getByRole("combobox").first().selectOption({ label: parentName });
    await page.getByPlaceholder("e.g. Neural Networks").fill(childName);
    await page.getByRole("button", { name: "Create", exact: true }).click();
    await expect(page.getByRole("heading", { name: childName, exact: true })).toBeVisible({ timeout: 15000 });

));
    await expect(page.getByRole("heading", { name: childName, exact: true })).toBeVisible({ timeout: 15000 });

    await page.getByRole("button", { name: "Configure schema", exact: true }).click();
    await page.getByLabel("Progress tracking", { exact: true }).selectOption("count");
    await page.getByLabel("Progress target", { exact: true }).fill("10");
    await page.getByRole("button", { name: "Add custom field", exact: true }).click();
    await page.getByLabel("Field name", { exact: true }).last().fill("Study notes");
    await page.getByLabel("Required field", { exact: true }).last().check();
    await page.getByLabel("Show in navigation", { exact: true }).check();
    await page.getByLabel("Show on Dashboard", { exact: true }).check();
    await page.getByLabel("Collapse children by default", { exact: true }).check();
    await page.getByLabel("Node navigation order", { exact: true }).fill("3");
    await page.getByRole("button", { name: "Save Node schema", exact: true }).click();
    await expect(page.getByText("Node schema saved ✓", { exact: true })).toBeVisible({ timeout: 15000 });
    await expect(page.getByRole("textbox", { name: /Study notes/ })).toBeVisible();
    await page.getByRole("button", { name: "Save node data", exact: true }).click();
    await expect(page.getByText("Complete required fields: Study notes.", { exact: true })).toBeVisible();
    await page.getByRole("textbox", { name: /Study notes/ }).fill("Required value saved");
    await page.getByLabel("Node progress value", { exact: true }).fill("7");
    await page.getByRole("button", { name: "Save node data", exact: true }).click();
    await expect(page.getByText("Node data saved ✓", { exact: true })).toBeVisible({ timeout: 15000 });
    await expect(page.getByText("70% complete", { exact: true })).toHaveText("70% complete");
    await page.getByRole("button", { name: /Identity/ }).click();
    await page.getByLabel("Name", { exact: true }).fill(updatedName);
    await page.getByLabel("Description", { exact: true }).fill("Node detail persistence regression.");
    await page.getByLabel("Tasks", { exact: true }).check();
    await expect(page.getByTestId("node-capability-config-tasks")).toBeVisible({ timeout: 5000 });
    await page.getByRole("combobox", { name: "Default view", exact: true }).selectOption("board");
    await page.getByRole("button", { name: "Save identity", exact: true }).click();
    await expect(page.getByRole("heading", { name: updatedName, exact: true })).toBeVisible({ timeout: 15000 });
    await expect(page.getByText("Tasks", { exact: true }).first()).toBeVisible();
    await expect(page.getByRole("button", { name: "Save identity", exact: true })).toHaveCount(0);
    await page.reload();
    await expect(page.getByRole("heading", { name: updatedName, exact: true })).toBeVisible({ timeout: 15000 });
    await page.getByRole("button", { name: /Identity/ }).click();
    await expect(page.getByLabel("Name", { exact: true })).toBeVisible();
    await expect(page.getByRole("combobox", { name: "Default view", exact: true })).toHaveValue("board");
    await page.getByRole("button", { name: /Identity/ }).click();
    await expect(page.getByText(parentName, { exact: true }).first()).toBeVisible();
    await expect(page.getByRole("heading", { name: "Activity history", exact: true })).toBeVisible();
    await expect(page.getByText("Updated node settings.", { exact: true }).first()).toBeVisible();
    await page.getByRole("button", { name: "Configure schema", exact: true }).click();
    await expect(page.getByLabel("Progress tracking", { exact: true })).toHaveValue("count");
    await expect(page.getByLabel("Progress target", { exact: true })).toHaveValue("10");
    await expect(page.getByLabel("Field name", { exact: true }).last()).toHaveValue("Study notes");
    await expect(page.getByRole("textbox", { name: /Study notes/ })).toHaveValue("Required value saved");
    await expect(page.getByLabel("Node progress value", { exact: true })).toHaveValue("7");
    await expect(page.getByText("70% complete", { exact: true })).toHaveText("70% complete");
    await expect(page.getByLabel("Show in navigation", { exact: true })).toBeChecked();
    await expect(page.getByLabel("Show on Dashboard", { exact: true })).toBeChecked();
    await expect(page.getByLabel("Collapse children by default", { exact: true })).toBeChecked();
    await expect(page.getByLabel("Node navigation order", { exact: true })).toHaveValue("3");
    await page.getByRole("button", { name: /Identity/ }).click();
    await expect(page.getByRole("combobox", { name: "Default view", exact: true })).toBeVisible();
    await expect(page.getByRole("combobox", { name: "Default view", exact: true })).toHaveValue("board");

    await page.goto("/study");
    await expect(page.getByRole("button", { name: new RegExp(parentName) })).toContainText("70%", { timeout: 15000 });
    await expect(page.getByRole("button", { name: new RegExp(updatedName) })).toContainText("70%", { timeout: 15000 });
  });

  test("Study Nodes can be reparented and retain the new parent after reload", async ({ page }) => {
    await login(page);
    await page.goto("/study");
    const firstParent = "E2E Reparent Source " + Date.now();
    const secondParent = "E2E Reparent Target " + Date.now();
    const childName = "E2E Reparent Child " + Date.now();
    const grandchildName = "E2E Reparent Grandchild " + Date.now();

    await page.getByPlaceholder("e.g. Neural Networks").fill(firstParent);
    await page.getByRole("button", { name: "Create", exact: true }).click();
    await expect(page.getByRole("heading", { name: firstParent, exact: true })).toBeVisible({ timeout: 15000 });

    await page.getByPlaceholder("e.g. Neural Networks").fill(secondParent);
    await page.getByRole("button", { name: "Create", exact: true }).click();
    await expect(page.getByRole("heading", { name: secondParent, exact: true })).toBeVisible({ timeout: 15000 });

    await page.getByRole("combobox", { name: "Parent Node", exact: true }).selectOption({ label: firstParent });
    await page.getByPlaceholder("e.g. Neural Networks").fill(childName);
    await page.getByRole("button", { name: "Create", exact: true }).click();
    await expect(page.getByRole("heading", { name: childName, exact: true })).toBeVisible({ timeout: 15000 });

    await page.getByRole("combobox", { name: "Parent Node", exact: true }).selectOption({ label: childName });
    await page.getByPlaceholder("e.g. Neural Networks").fill(grandchildName);
    await page.getByRole("button", { name: "Create", exact: true }).click();
    await expect(page.getByRole("heading", { name: grandchildName, exact: true })).toBeVisible({ timeout: 15000 });
    await page.getByRole("button", { name: new RegExp(childName) }).click();

    const move = page.getByRole("combobox", { name: "Move Node to parent", exact: true });
    await move.selectOption({ label: secondParent });
    await expect(move.locator("option:checked")).toHaveText(secondParent, { timeout: 15000 });
    await page.getByRole("link", { name: "Open node", exact: true }).click();
    await expect(page.getByRole("heading", { name: "Node structure", exact: true })).toBeVisible();
    await expect(page.getByText(secondParent, { exact: true }).first()).toBeVisible();
    await expect(page.getByText(grandchildName, { exact: true })).toBeVisible();

    await page.reload();
    await expect(page.getByRole("heading", { name: childName, exact: true })).toBeVisible({ timeout: 15000 });
    await expect(page.getByText(secondParent, { exact: true }).first()).toBeVisible();
    await expect(page.getByText(grandchildName, { exact: true })).toBeVisible();

    await page.getByLabel("Move Node to parent", { exact: true }).selectOption({ label: firstParent });
    await page.getByRole("button", { name: "Move Node", exact: true }).click();
    await expect(page.getByText("Node moved successfully.", { exact: true })).toBeVisible({ timeout: 15000 });
    await page.reload();
    await expect(page.getByRole("heading", { name: childName, exact: true })).toBeVisible({ timeout: 15000 });
    await expect(page.getByText(firstParent, { exact: true }).first()).toBeVisible();
    await expect(page.getByText(grandchildName, { exact: true })).toBeVisible();

    await page.goto("/study");
    await page.getByRole("button", { name: new RegExp(grandchildName) }).click();
    const grandchildMove = page.getByRole("combobox", { name: "Move Node to parent", exact: true });
    await expect(grandchildMove.locator("option").filter({ hasText: firstParent })).toHaveCount(1);
    await grandchildMove.selectOption({ label: firstParent });
    await expect(grandchildMove.locator("option:checked")).toHaveText(firstParent, { timeout: 15000 });
    await page.getByRole("link", { name: "Open node", exact: true }).click();
    await expect(page.getByRole("heading", { name: grandchildName, exact: true })).toBeVisible({ timeout: 15000 });
    await expect(page.getByText(firstParent, { exact: true }).first()).toBeVisible();
  });

  test("Study/Work import is explicit, repeatable and preserves legacy source records", async ({ page }) => {
    await login(page);
    const fixture = await seedLegacyStudySources();

    await page.goto("/settings");
    await expect(page.getByText("Legacy data migration", { exact: true })).toBeVisible({ timeout: 15000 });
    const importButton = page.getByRole("button", { name: "Import Study / Work hierarchy", exact: true });
    await expect(importButton).toBeEnabled({ timeout: 15000 });
    await importButton.click();
    await expect(page.getByText("Imported 5 Study/Work Nodes.", { exact: true })).toBeVisible({ timeout: 30000 });

    await page.goto("/study");
    for (const name of Object.values(fixture.names)) {
      await expect(page.getByRole("button", { name: new RegExp(name) })).toBeVisible({ timeout: 15000 });
    }
    await page.reload();
    await expect(page.getByRole("button", { name: new RegExp(fixture.names.topic) })).toBeVisible({ timeout: 15000 });

    const collections = [
      ["studyPrograms", fixture.ids.program],
      ["subjects", fixture.ids.subject],
      ["studySubjects", fixture.ids.module],
      ["studyContents", fixture.ids.lesson],
      ["study", fixture.ids.topic],
    ];
    for (const [collectionName, id] of collections) {
      const source = await readLegacyStudySource(fixture.localId, fixture.idToken, collectionName, id);
      const sourceField = collectionName === "studyPrograms" ? "title" : "name";
      expect(source.fields[sourceField].stringValue).toBe(fixture.names[
        ({ studyPrograms: "program", subjects: "subject", studySubjects: "module", studyContents: "lesson", study: "topic" })[collectionName]
      ]);
    }

    const importedIds = {
      program: legacyStudyNodeId("studyPrograms", fixture.ids.program),
      subject: legacyStudyNodeId("subjects", fixture.ids.subject),
      module: legacyStudyNodeId("studySubjects", fixture.ids.module),
      lesson: legacyStudyNodeId("studyContents", fixture.ids.lesson),
      topic: legacyStudyNodeId("study", fixture.ids.topic),
    };
    const importedNodes = {};
    for (const [key, id] of Object.entries(importedIds)) {
      importedNodes[key] = await readLegacyStudySource(fixture.localId, fixture.idToken, "nodes", id);
    }
    expect(importedNodes.subject.fields.parentId.stringValue).toBe(importedIds.program);
    expect(importedNodes.module.fields.parentId.stringValue).toBe(importedIds.subject);
    expect(importedNodes.lesson.fields.parentId.stringValue).toBe(importedIds.module);
    expect(importedNodes.topic.fields.parentId.stringValue).toBe(importedIds.lesson);
    expect(importedNodes.topic.fields.path.arrayValue.values.map((value) => value.stringValue)).toEqual([
      importedIds.program, importedIds.subject, importedIds.module, importedIds.lesson,
    ]);

    await page.goto("/settings");
    await page.getByRole("button", { name: "Import Study / Work hierarchy", exact: true }).click();
    await expect(page.getByText("Study/Work data was already imported; no duplicate Nodes were created.", { exact: true })).toBeVisible({ timeout: 15000 });
    await page.goto("/study");
    await expect(page.getByRole("button", { name: new RegExp(fixture.names.topic) })).toHaveCount(1);
  });

  test("Study Node archive prevents active descendants from becoming hidden", async ({ page }) => {
    await login(page);
    await page.goto("/study");
    const parentName = "E2E Archive Parent " + Date.now();
    const childName = "E2E Archive Child " + Date.now();

    await page.getByPlaceholder("e.g. Neural Networks").fill(parentName);
    await page.getByRole("button", { name: "Create", exact: true }).click();
    await expect(page.getByRole("heading", { name: parentName, exact: true })).toBeVisible({ timeout: 15000 });
    await page.getByRole("combobox").first().selectOption({ label: parentName });
    await page.getByPlaceholder("e.g. Neural Networks").fill(childName);
    await page.getByRole("button", { name: "Create", exact: true }).click();
    await expect(page.getByRole("heading", { name: childName, exact: true })).toBeVisible({ timeout: 15000 });

    await page.getByRole("button", { name: new RegExp(parentName) }).click();
    await expect(page.getByRole("heading", { name: parentName, exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Archive selected Node", exact: true }).click();
    await expect(page.getByRole("alert")).toContainText("active descendant Node");
    await expect(page.getByRole("button", { name: new RegExp(parentName) })).toBeVisible();
    await expect(page.getByRole("button", { name: new RegExp(childName) })).toBeVisible();

    await page.getByRole("button", { name: new RegExp(childName) }).click();
    await expect(page.getByRole("heading", { name: childName, exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Archive selected Node", exact: true }).click();
    await expect(page.locator("section").filter({ has: page.getByRole("heading", { name: "Archived Nodes", exact: true }) }).getByText(childName, { exact: true })).toBeVisible();

    await page.getByRole("button", { name: new RegExp(parentName) }).click();
    await expect(page.getByRole("heading", { name: parentName, exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Archive selected Node", exact: true }).click();
    const archivedBeforeReload = page.locator("section").filter({ has: page.getByRole("heading", { name: "Archived Nodes", exact: true }) });
    await expect(archivedBeforeReload.getByText(parentName, { exact: true })).toBeVisible({ timeout: 15000 });
    await page.reload();
    const archived = page.locator("section").filter({ has: page.getByRole("heading", { name: "Archived Nodes", exact: true }) });
    await expect(archived.getByText(parentName, { exact: true })).toBeVisible({ timeout: 15000 });
    await expect(archived.getByText(childName, { exact: true })).toBeVisible({ timeout: 15000 });

    const parentArchiveRow = archived.getByText(parentName, { exact: true }).locator("xpath=../..");
    await parentArchiveRow.getByRole("button", { name: "Restore", exact: true }).click();
    await expect(page.getByRole("button", { name: new RegExp(parentName) })).toBeVisible({ timeout: 15000 });
    await expect(archived.getByText(childName, { exact: true })).toBeVisible();

    const childArchiveRow = archived.getByText(childName, { exact: true }).locator("xpath=../..");
    await childArchiveRow.getByRole("button", { name: "Restore", exact: true }).click();
    await expect(page.getByRole("button", { name: new RegExp(childName) })).toBeVisible({ timeout: 15000 });
  });

  test("archived Study Nodes remain discoverable and can be restored after reload", async ({ page }) => {
    await login(page);
    await page.goto("/study");
    const nodeName = "E2E Archived Node " + Date.now();
    await page.getByPlaceholder("e.g. Neural Networks").fill(nodeName);
    await page.getByRole("button", { name: "Create", exact: true }).click();
    await expect(page.getByRole("heading", { name: nodeName, exact: true })).toBeVisible({ timeout: 15000 });
    await page.getByRole("button", { name: new RegExp(nodeName) }).click();
    await page.getByRole("button", { name: "Archive selected Node", exact: true }).click();
    const archivedBeforeReload = page.locator("section").filter({ has: page.getByRole("heading", { name: "Archived Nodes", exact: true }) });
    await expect(archivedBeforeReload.getByText(nodeName, { exact: true })).toBeVisible({ timeout: 15000 });
    await page.reload();
    const archived = page.locator("section").filter({ has: page.getByRole("heading", { name: "Archived Nodes", exact: true }) });
    await expect(archived.getByText(nodeName, { exact: true })).toBeVisible({ timeout: 15000 });
    await archived.getByText(nodeName, { exact: true }).locator("xpath=../..").getByRole("button", { name: "Restore", exact: true }).click();
    await expect(page.getByRole("button", { name: new RegExp(nodeName) })).toBeVisible({ timeout: 15000 });
    await page.reload();
    await expect(page.getByRole("button", { name: new RegExp(nodeName) })).toBeVisible({ timeout: 15000 });
    await expect(page.getByRole("heading", { name: "Archived Nodes", exact: true })).toHaveCount(0);
  });


  test("@phase3 regional preferences persist and apply across Calendar and Dashboard", async ({ page }) => {
    await login(page);
    await page.goto("/settings");
    await expect(page.getByRole("heading", { name: "Language & Region", exact: true })).toBeVisible({ timeout: 15000 });

    const locale = page.getByRole("textbox", { name: "Locale", exact: true });
    const timeZone = page.getByRole("textbox", { name: "Time zone", exact: true });
    const timeFormat = page.getByRole("combobox", { name: "Time format", exact: true });
    const primaryCalendar = page.getByRole("combobox", { name: "Primary calendar", exact: true });
    const dateFormat = page.getByRole("combobox", { name: "Date format", exact: true });
    const weekStartsOn = page.getByRole("combobox", { name: "Week starts on", exact: true });
    const original = {
      locale: await locale.inputValue(),
      timeZone: await timeZone.inputValue(),
      timeFormat: await timeFormat.inputValue(),
      primaryCalendar: await primaryCalendar.inputValue(),
      dateFormat: await dateFormat.inputValue(),
      weekStartsOn: await weekStartsOn.inputValue(),
    };

    await locale.fill("en-GB");
    await timeZone.fill("Asia/Kolkata");
    await timeFormat.selectOption("12h");
    await primaryCalendar.selectOption("hijri");
    await dateFormat.selectOption("full");
    await weekStartsOn.selectOption("1");
    await page.getByRole("button", { name: "Save preferences", exact: true }).click();
    await expect(page.getByText("Preferences saved ✓", { exact: true })).toBeVisible({ timeout: 15000 });

    await page.reload();
    await expect(locale).toHaveValue("en-GB");
    await expect(timeZone).toHaveValue("Asia/Kolkata");
    await expect(timeFormat).toHaveValue("12h");
    await expect(primaryCalendar).toHaveValue("hijri");
    await expect(dateFormat).toHaveValue("full");
    await expect(weekStartsOn).toHaveValue("1");

    await page.goto("/calendar");
    await expect(page.getByTestId("calendar-weekday-header").locator("div")).toHaveText(["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]);
    await page.goto("/");
    await expect(page.locator("#main-content").getByText(/AM|PM/)).toBeVisible({ timeout: 15000 });

    await page.goto("/settings");
    await locale.fill(original.locale);
    await timeZone.fill(original.timeZone);
    await timeFormat.selectOption(original.timeFormat);
    await primaryCalendar.selectOption(original.primaryCalendar);
    await dateFormat.selectOption(original.dateFormat);
    await weekStartsOn.selectOption(original.weekStartsOn);
    await page.getByRole("button", { name: "Save preferences", exact: true }).click();
    await expect(page.getByText("Preferences saved ✓", { exact: true })).toBeVisible({ timeout: 15000 });
  });
  test("legacy Tasks module route opens the canonical standalone Tasks tool", async ({ page }) => {
    await login(page);
    await page.goto("/tasks");
    await expect(page).toHaveURL(/\\/tools\\/tasks$/);
    await expect(page.getByRole("heading", { name: "Tasks", exact: true })).toBeVisible({ timeout: 15000 });
  });


});
