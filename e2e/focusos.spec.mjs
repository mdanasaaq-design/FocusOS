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
  await expect(page.getByRole("link", { name: "Pages", exact: true })).toBeVisible({ timeout: 15000 });
}

async function submitTaskForm(page, form = null) {
  const taskForm = form || page.locator("form").filter({ has: page.getByPlaceholder("Task name") }).first();
  const priority = taskForm.locator("select").first();
  if (await priority.inputValue() === "") await priority.selectOption("normal");
  await taskForm.getByRole("button", { name: "Add task", exact: true }).click();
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
    await expect(page.getByRole("heading", { name: "Dashboard & personal settings", exact: true })).toBeVisible();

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
  });

  test("JSON backup restore adds missing records and skips existing documents", async ({ page }) => {
    await login(page);
    await page.goto("/settings");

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
    await page.getByRole("link", { name: "Pages", exact: true }).click();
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
    await page.getByRole("link", { name: "Calendar", exact: true }).click();
    await expect(page.getByText("Selected day", { exact: true })).toBeVisible();
    await expect(page.getByText("Deadlines", { exact: true })).toBeVisible();
    await expect(page.getByText("Events", { exact: true })).toBeVisible();
  });

  test("Calendar expands recurring events on each matching day", async ({ page }) => {
    await login(page);
    await page.getByRole("link", { name: "Calendar", exact: true }).click();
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
    await page.getByRole("link", { name: "Pages", exact: true }).click();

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
    await page.getByRole("link", { name: "Pages", exact: true }).click();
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

    await page.getByRole("link", { name: "Pages", exact: true }).click();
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

    await page.getByRole("link", { name: "Pages", exact: true }).click();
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
      await page.getByRole("link", { name: "Pages", exact: true }).click();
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

    await page.getByRole("link", { name: "Pages", exact: true }).click();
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

    await page.getByRole("link", { name: "Pages", exact: true }).click();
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

    await page.getByRole("link", { name: "Pages", exact: true }).click();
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

    await page.getByRole("link", { name: "Pages", exact: true }).click();
    await page.getByRole("button", { name: new RegExp(firstPageName) }).first().click();
    await page.getByRole("link", { name: "Open Page", exact: true }).click();
    await expect(page.getByTestId("task-record").filter({ hasText: sentinelTaskName })).toBeVisible({ timeout: 15000 });
    await expect(page.getByTestId("task-record").filter({ hasText: taskName })).toHaveCount(0, { timeout: 15000 });

    await page.getByRole("link", { name: "Pages", exact: true }).click();
    await page.getByRole("button", { name: new RegExp(secondPageName) }).first().click();
    await page.getByRole("link", { name: "Open Page", exact: true }).click();
    await secondRecord.getByText("Page links (1)", { exact: true }).click();
    await page.getByLabel(`Associate ${taskName} with ${firstPageName}`).check();
    await secondRecord.getByRole("button", { name: "Save links", exact: true }).click();
    await expect(secondRecord.getByRole("button", { name: "Saved", exact: true })).toBeVisible({ timeout: 15000 });
    await expect(secondRecord.getByText("Page links (2)", { exact: true })).toBeVisible({ timeout: 15000 });
    await page.getByRole("link", { name: "Pages", exact: true }).click();
    await page.getByRole("button", { name: new RegExp(firstPageName) }).first().click();
    await page.getByRole("link", { name: "Open Page", exact: true }).click();
    await expect(page.getByTestId("task-record").filter({ hasText: taskName })).toBeVisible({ timeout: 15000 });

    await page.getByRole("link", { name: "Pages", exact: true }).click();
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
    await page.getByRole("link", { name: "Pages", exact: true }).click();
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

    await archived.getByRole("button", { name: "Restore", exact: true }).click();
    await expect(page.getByRole("button", { name: new RegExp(rootName) }).first()).toBeVisible({ timeout: 15000 });
    await page.getByRole("button", { name: new RegExp(rootName) }).first().click();
    await expect(page.getByRole("heading", { name: `Page: ${rootName}` })).toBeVisible();
    await expect(page.getByRole("button", { name: new RegExp(childName) }).first()).toBeVisible();
  });

  test("moving a Page changes its parent without moving or deleting descendants", async ({ page }) => {
    await login(page);

    const rootName = "E2E Move Root " + Date.now();
    const childName = "E2E Move Child " + Date.now();
    const grandchildName = "E2E Move Grandchild " + Date.now();
    await page.getByRole("link", { name: "Pages", exact: true }).click();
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

    await page.getByRole("link", { name: "Pages", exact: true }).click();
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
    await submitTaskForm(page);
    await expect(page.getByText(taskName, { exact: true })).toBeVisible({ timeout: 15000 });

    await page.getByRole("link", { name: "Pages", exact: true }).click();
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
    await page.getByRole("link", { name: "Pages", exact: true }).click();
    await page.getByPlaceholder("New Page name...").fill(pageName);
    await page.getByRole("button", { name: "Create Page" }).click();
    await expect(page.getByRole("heading", { name: `Page: ${pageName}` })).toBeVisible({ timeout: 15000 });

    await page.getByRole("combobox", { name: "Tool to add" }).selectOption("tasks");
    await page.getByRole("button", { name: "Add tool view" }).click();
    await page.getByRole("button", { name: "Add tool view" }).click();
    await expect(page.getByText("Placement 1")).toBeVisible();
    await expect(page.getByText("Placement 2")).toBeVisible();

    await page.getByRole("button", { name: "Save Page" }).click();
    await expect(page.getByRole("button", { name: /Saved/ })).toBeVisible({ timeout: 15000 });
    await page.getByRole("link", { name: "Open Page" }).click();
    await expect(page.getByRole("heading", { name: pageName, exact: true })).toBeVisible();

    await expect(page.getByPlaceholder("Task name")).toHaveCount(2);
    const taskName = "Shared View Task " + Date.now();
    await page.getByPlaceholder("Task name").nth(0).fill(taskName);
    await submitTaskForm(page, page.locator("form").filter({ has: page.getByPlaceholder("Task name") }).nth(0));
    await expect(page.getByText(taskName, { exact: true })).toHaveCount(2, { timeout: 15000 });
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
    await page.getByRole("link", { name: "Pages", exact: true }).click();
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
    await page.getByRole("link", { name: "Pages", exact: true }).click();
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

    await page.getByRole("link", { name: "Pages", exact: true }).click();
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
    await page.getByRole("link", { name: "Pages", exact: true }).click();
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

    await page.getByRole("link", { name: "Pages", exact: true }).click();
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

    await page.getByRole("link", { name: "Pages", exact: true }).click();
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

    await page.getByRole("link", { name: "Pages", exact: true }).click();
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

  test("mobile navigation drawer is inert when closed and manages focus when open", async ({ page }) => {
    await login(page);
    await page.setViewportSize({ width: 390, height: 844 });
    const trigger = page.getByRole("button", { name: "Open navigation" });
    const drawer = page.locator("#focusos-navigation-drawer");

    await expect(drawer).toHaveAttribute("aria-hidden", "true");
    expect(await drawer.evaluate((element) => element.inert)).toBe(true);
    await trigger.click();
    await expect(drawer).toHaveAttribute("role", "dialog");
    await expect(drawer).toHaveAttribute("aria-modal", "true");
    await expect.poll(() => drawer.evaluate((element) => element.contains(document.activeElement))).toBe(true);

    await drawer.getByRole("button", { name: "Sign out" }).focus();
    await page.keyboard.press("Tab");
    await expect(drawer.getByRole("button", { name: "Go to Dashboard" })).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(drawer).toHaveAttribute("aria-hidden", "true");
    await expect(trigger).toBeFocused();

    await trigger.click();
    await page.getByRole("button", { name: "Close navigation overlay" }).click();
    await expect(drawer).toHaveAttribute("aria-hidden", "true");
  });

  test("visible child Pages remain discoverable when their parent is hidden", async ({ page }) => {
    await login(page);
    const parentName = "E2E Hidden Parent " + Date.now();
    const childName = "E2E Visible Child " + Date.now();

    await page.getByRole("link", { name: "Pages", exact: true }).click();
    await page.getByPlaceholder("New Page name...").fill(parentName);
    await page.getByRole("button", { name: "Create Page" }).click();
    await expect(page.getByRole("heading", { name: `Page: ${parentName}` })).toBeVisible({ timeout: 15000 });
    await page.getByPlaceholder(/New Page inside/).fill(childName);
    await page.getByRole("button", { name: "Add child" }).click();
    await expect(page.getByRole("heading", { name: `Child Page: ${childName}` })).toBeVisible({ timeout: 15000 });
    await page.locator("label").filter({ hasText: /^Primary navigation/ }).getByRole("checkbox").check();
    await page.getByRole("button", { name: "Save Page" }).click();
    await expect(page.getByRole("button", { name: /Saved/ })).toBeVisible({ timeout: 15000 });

    await page.getByRole("link", { name: childName, exact: true }).click();
    await expect(page.getByRole("heading", { name: childName, exact: true })).toBeVisible();
    await expect(page.locator("#focusos-navigation-drawer").getByRole("link", { name: childName, exact: true })).toHaveAttribute("aria-current", "page");
    await expect(page.locator("#focusos-navigation-drawer").getByRole("link", { name: parentName, exact: true })).toHaveCount(0);
  });

  test("Sidebar expands searched ancestors and keeps the owning Page active on capability routes", async ({ page }) => {
    await login(page);
    const parentName = "E2E Search Parent " + Date.now();
    const childName = "E2E Search Child " + Date.now();

    await page.getByRole("link", { name: "Pages", exact: true }).click();
    await page.getByPlaceholder("New Page name...").fill(parentName);
    await page.getByRole("button", { name: "Create Page" }).click();
    await expect(page.getByRole("heading", { name: `Page: ${parentName}` })).toBeVisible({ timeout: 15000 });
    await page.locator("label").filter({ hasText: /^Primary navigation/ }).getByRole("checkbox").check();
    await page.getByLabel("Tasks").check();
    await page.getByRole("button", { name: "Save Page" }).click();
    await expect(page.getByRole("button", { name: /Saved/ })).toBeVisible({ timeout: 15000 });

    await page.getByPlaceholder(/New Page inside/).fill(childName);
    await page.getByRole("button", { name: "Add child" }).click();
    await expect(page.getByRole("heading", { name: `Child Page: ${childName}` })).toBeVisible({ timeout: 15000 });
    await page.locator("label").filter({ hasText: /^Primary navigation/ }).getByRole("checkbox").check();
    await page.getByRole("button", { name: "Save Page" }).click();
    await expect(page.getByRole("button", { name: /Saved/ })).toBeVisible({ timeout: 15000 });

    await page.getByRole("button", { name: "Collapse page", exact: true }).click();
    const search = page.getByRole("searchbox", { name: "Search Pages" });
    await search.fill(childName);
    await expect(page.locator("#focusos-navigation-drawer").getByRole("link", { name: childName, exact: true })).toBeVisible();
    await search.fill("");
    await expect(page.locator("#focusos-navigation-drawer").getByRole("link", { name: childName, exact: true })).toHaveCount(0);

    await page.locator("#focusos-navigation-drawer").getByRole("link", { name: parentName, exact: true }).click();
    await expect(page.getByRole("heading", { name: parentName, exact: true })).toBeVisible();
    const pageId = new URL(page.url()).pathname.split("/").filter(Boolean).at(-1);
    await page.getByRole("link", { name: "Tasks", exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`/page/${pageId}/tasksimport { test, expect } from "@playwright/test";

const EMAIL = "e2e@focusos.test";
const PASSWORD = "FocusOS-e2e-2026!";

async function login(page) {
  await page.goto("/");
  const signIn = page.getByRole("button", { name: "Sign in" });
  await expect(signIn).toBeVisible({ timeout: 15000 });
  await page.locator('input[type="email"]').fill(EMAIL);
  await page.locator('input[type="password"]').fill(PASSWORD);
  await signIn.click();
  await expect(page.getByRole("link", { name: "Pages", exact: true })).toBeVisible({ timeout: 15000 });
}

async function submitTaskForm(page, form = null) {
  const taskForm = form || page.locator("form").filter({ has: page.getByPlaceholder("Task name") }).first();
  const priority = taskForm.locator("select").first();
  if (await priority.inputValue() === "") await priority.selectOption("normal");
  await taskForm.getByRole("button", { name: "Add task", exact: true }).click();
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
    await expect(page.getByRole("heading", { name: "Dashboard & personal settings", exact: true })).toBeVisible();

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
  });

  test("JSON backup restore adds missing records and skips existing documents", async ({ page }) => {
    await login(page);
    await page.goto("/settings");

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
    await page.getByRole("link", { name: "Pages", exact: true }).click();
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
    await page.getByRole("link", { name: "Calendar", exact: true }).click();
    await expect(page.getByText("Selected day", { exact: true })).toBeVisible();
    await expect(page.getByText("Deadlines", { exact: true })).toBeVisible();
    await expect(page.getByText("Events", { exact: true })).toBeVisible();
  });

  test("Calendar expands recurring events on each matching day", async ({ page }) => {
    await login(page);
    await page.getByRole("link", { name: "Calendar", exact: true }).click();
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
    await page.getByRole("link", { name: "Pages", exact: true }).click();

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
    await page.getByRole("link", { name: "Pages", exact: true }).click();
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

    await page.getByRole("link", { name: "Pages", exact: true }).click();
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

    await page.getByRole("link", { name: "Pages", exact: true }).click();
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
      await page.getByRole("link", { name: "Pages", exact: true }).click();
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

    await page.getByRole("link", { name: "Pages", exact: true }).click();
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

    await page.getByRole("link", { name: "Pages", exact: true }).click();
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

    await page.getByRole("link", { name: "Pages", exact: true }).click();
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

    await page.getByRole("link", { name: "Pages", exact: true }).click();
    await page.getByRole("button", { name: new RegExp(firstPageName) }).first().click();
    await page.getByRole("link", { name: "Open Page", exact: true }).click();
    await expect(page.getByTestId("task-record").filter({ hasText: sentinelTaskName })).toBeVisible({ timeout: 15000 });
    await expect(page.getByTestId("task-record").filter({ hasText: taskName })).toHaveCount(0, { timeout: 15000 });

    await page.getByRole("link", { name: "Pages", exact: true }).click();
    await page.getByRole("button", { name: new RegExp(secondPageName) }).first().click();
    await page.getByRole("link", { name: "Open Page", exact: true }).click();
    await secondRecord.getByText("Page links (1)", { exact: true }).click();
    await page.getByLabel(`Associate ${taskName} with ${firstPageName}`).check();
    await secondRecord.getByRole("button", { name: "Save links", exact: true }).click();
    await expect(secondRecord.getByRole("button", { name: "Saved", exact: true })).toBeVisible({ timeout: 15000 });
    await expect(secondRecord.getByText("Page links (2)", { exact: true })).toBeVisible({ timeout: 15000 });
    await page.getByRole("link", { name: "Pages", exact: true }).click();
    await page.getByRole("button", { name: new RegExp(firstPageName) }).first().click();
    await page.getByRole("link", { name: "Open Page", exact: true }).click();
    await expect(page.getByTestId("task-record").filter({ hasText: taskName })).toBeVisible({ timeout: 15000 });

    await page.getByRole("link", { name: "Pages", exact: true }).click();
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
    await page.getByRole("link", { name: "Pages", exact: true }).click();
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

    await archived.getByRole("button", { name: "Restore", exact: true }).click();
    await expect(page.getByRole("button", { name: new RegExp(rootName) }).first()).toBeVisible({ timeout: 15000 });
    await page.getByRole("button", { name: new RegExp(rootName) }).first().click();
    await expect(page.getByRole("heading", { name: `Page: ${rootName}` })).toBeVisible();
    await expect(page.getByRole("button", { name: new RegExp(childName) }).first()).toBeVisible();
  });

  test("moving a Page changes its parent without moving or deleting descendants", async ({ page }) => {
    await login(page);

    const rootName = "E2E Move Root " + Date.now();
    const childName = "E2E Move Child " + Date.now();
    const grandchildName = "E2E Move Grandchild " + Date.now();
    await page.getByRole("link", { name: "Pages", exact: true }).click();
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

    await page.getByRole("link", { name: "Pages", exact: true }).click();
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
    await submitTaskForm(page);
    await expect(page.getByText(taskName, { exact: true })).toBeVisible({ timeout: 15000 });

    await page.getByRole("link", { name: "Pages", exact: true }).click();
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
    await page.getByRole("link", { name: "Pages", exact: true }).click();
    await page.getByPlaceholder("New Page name...").fill(pageName);
    await page.getByRole("button", { name: "Create Page" }).click();
    await expect(page.getByRole("heading", { name: `Page: ${pageName}` })).toBeVisible({ timeout: 15000 });

    await page.getByRole("combobox", { name: "Tool to add" }).selectOption("tasks");
    await page.getByRole("button", { name: "Add tool view" }).click();
    await page.getByRole("button", { name: "Add tool view" }).click();
    await expect(page.getByText("Placement 1")).toBeVisible();
    await expect(page.getByText("Placement 2")).toBeVisible();

    await page.getByRole("button", { name: "Save Page" }).click();
    await expect(page.getByRole("button", { name: /Saved/ })).toBeVisible({ timeout: 15000 });
    await page.getByRole("link", { name: "Open Page" }).click();
    await expect(page.getByRole("heading", { name: pageName, exact: true })).toBeVisible();

    await expect(page.getByPlaceholder("Task name")).toHaveCount(2);
    const taskName = "Shared View Task " + Date.now();
    await page.getByPlaceholder("Task name").nth(0).fill(taskName);
    await submitTaskForm(page, page.locator("form").filter({ has: page.getByPlaceholder("Task name") }).nth(0));
    await expect(page.getByText(taskName, { exact: true })).toHaveCount(2, { timeout: 15000 });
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
    await page.getByRole("link", { name: "Pages", exact: true }).click();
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
    await page.getByRole("link", { name: "Pages", exact: true }).click();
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

    await page.getByRole("link", { name: "Pages", exact: true }).click();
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
    await page.getByRole("link", { name: "Pages", exact: true }).click();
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

    await page.getByRole("link", { name: "Pages", exact: true }).click();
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

    await page.getByRole("link", { name: "Pages", exact: true }).click();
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

    await page.getByRole("link", { name: "Pages", exact: true }).click();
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

  test("mobile navigation drawer is inert when closed and manages focus when open", async ({ page }) => {
    await login(page);
    await page.setViewportSize({ width: 390, height: 844 });
    const trigger = page.getByRole("button", { name: "Open navigation" });
    const drawer = page.locator("#focusos-navigation-drawer");

    await expect(drawer).toHaveAttribute("aria-hidden", "true");
    expect(await drawer.evaluate((element) => element.inert)).toBe(true);
    await trigger.click();
    await expect(drawer).toHaveAttribute("role", "dialog");
    await expect(drawer).toHaveAttribute("aria-modal", "true");
    await expect.poll(() => drawer.evaluate((element) => element.contains(document.activeElement))).toBe(true);

    await drawer.getByRole("button", { name: "Sign out" }).focus();
    await page.keyboard.press("Tab");
    await expect(drawer.getByRole("button", { name: "Go to Dashboard" })).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(drawer).toHaveAttribute("aria-hidden", "true");
    await expect(trigger).toBeFocused();

    await trigger.click();
    await page.getByRole("button", { name: "Close navigation overlay" }).click();
    await expect(drawer).toHaveAttribute("aria-hidden", "true");
  });

  test("visible child Pages remain discoverable when their parent is hidden", async ({ page }) => {
    await login(page);
    const parentName = "E2E Hidden Parent " + Date.now();
    const childName = "E2E Visible Child " + Date.now();

    await page.getByRole("link", { name: "Pages", exact: true }).click();
    await page.getByPlaceholder("New Page name...").fill(parentName);
    await page.getByRole("button", { name: "Create Page" }).click();
    await expect(page.getByRole("heading", { name: `Page: ${parentName}` })).toBeVisible({ timeout: 15000 });
    await page.getByPlaceholder(/New Page inside/).fill(childName);
    await page.getByRole("button", { name: "Add child" }).click();
    await expect(page.getByRole("heading", { name: `Child Page: ${childName}` })).toBeVisible({ timeout: 15000 });
    await page.locator("label").filter({ hasText: /^Primary navigation/ }).getByRole("checkbox").check();
    await page.getByRole("button", { name: "Save Page" }).click();
    await expect(page.getByRole("button", { name: /Saved/ })).toBeVisible({ timeout: 15000 });

    await page.getByRole("link", { name: childName, exact: true }).click();
    await expect(page.getByRole("heading", { name: childName, exact: true })).toBeVisible();
    await expect(page.locator("#focusos-navigation-drawer").getByRole("link", { name: childName, exact: true })).toHaveAttribute("aria-current", "page");
    await expect(page.locator("#focusos-navigation-drawer").getByRole("link", { name: parentName, exact: true })).toHaveCount(0);
  });

));
    await expect(page.locator("#focusos-navigation-drawer").getByRole("link", { name: parentName, exact: true })).toHaveAttribute("aria-current", "page");
  });

  test("24-hour preference controls TimePicker and timetable display", async ({ page }) => {
    await login(page);
    await page.goto("/settings");
    await page.locator("label").filter({ hasText: /^Time format/ }).getByRole("combobox").selectOption("24h");
    await page.getByRole("button", { name: "Save preferences" }).click();
    await expect(page.getByText("Preferences saved.")).toBeVisible({ timeout: 15000 });

    await page.goto("/timetables");
    await page.getByRole("button", { name: "New Timetable" }).click();
    await page.getByPlaceholder("Timetable name (e.g. College Day)").fill("E2E 24-hour timetable " + Date.now());
    const hours = page.getByLabel("Hour");
    const minutes = page.getByLabel("Minute");
    await expect(hours.first().locator("option")).toHaveCount(24);
    await expect(page.getByRole("group", { name: "AM or PM" })).toHaveCount(0);
    await hours.nth(0).selectOption("00");
    await minutes.nth(0).selectOption("15");
    await hours.nth(1).selectOption("01");
    await minutes.nth(1).selectOption("45");
    await page.getByRole("button", { name: "Save timetable", exact: true }).click();
    const timetable = page.getByTestId("timetable-card").filter({ hasText: "E2E 24-hour timetable" });
    await expect(timetable).toBeVisible({ timeout: 15000 });
    await timetable.getByRole("button", { name: "Set Active" }).click();
    await expect(page.getByTestId("active-timetable-panel")).toContainText("00:15 – 01:45");
    await page.goto("/settings");
    await page.locator("label").filter({ hasText: /^Time format/ }).getByRole("combobox").selectOption("12h");
    await page.getByRole("button", { name: "Save preferences" }).click();
    await expect(page.getByText("Preferences saved.")).toBeVisible({ timeout: 15000 });
  });

  test("Sidebar remains usable when browser storage access throws", async ({ page }) => {
    await page.addInitScript(() => {
      const originalGet = Storage.prototype.getItem;
      const originalSet = Storage.prototype.setItem;
      const guardedKeys = new Set(["aos_sidebar_collapsed", "focusos_sidebar_expanded"]);
      Storage.prototype.getItem = function (key) {
        if (guardedKeys.has(key)) throw new DOMException("Storage disabled", "SecurityError");
        return originalGet.call(this, key);
      };
      Storage.prototype.setItem = function (key, value) {
        if (guardedKeys.has(key)) throw new DOMException("Storage disabled", "SecurityError");
        return originalSet.call(this, key, value);
      };
    });
    await login(page);
    await expect(page.getByRole("link", { name: "Pages", exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Open navigation" }).click();
    await expect(page.getByRole("dialog", { name: "Main navigation" })).toBeVisible();
  });

  test("locale and timezone drafts preserve typing and validate before persistence", async ({ page }) => {
    await login(page);
    await page.goto("/settings");
    const locale = page.getByPlaceholder("en-IN");
    const timeZone = page.getByPlaceholder("Asia/Kolkata");

    await locale.fill("en-AU");
    await timeZone.fill("Pacific/Auckland");
    await expect(locale).toHaveValue("en-AU");
    await expect(timeZone).toHaveValue("Pacific/Auckland");
    await expect.poll(() => page.evaluate(() => document.documentElement.dataset.timeZone)).toBe("Pacific/Auckland");

    await locale.fill("not_a_locale");
    await page.getByRole("button", { name: "Save preferences" }).click();
    await expect(page.getByText("Enter a valid locale, such as en-IN or en-US.")).toBeVisible();
    await expect(locale).toHaveValue("not_a_locale");

    await locale.fill("en-AU");
    await page.getByRole("button", { name: "Save preferences" }).click();
    await expect(page.getByText("Preferences saved.")).toBeVisible({ timeout: 15000 });
    await expect(locale).toHaveValue("en-AU");
    await expect(timeZone).toHaveValue("Pacific/Auckland");

    await locale.fill("en-IN");
    await timeZone.fill("Asia/Kolkata");
    await page.getByRole("button", { name: "Save preferences" }).click();
    await expect(page.getByText("Preferences saved.")).toBeVisible({ timeout: 15000 });
  });

  test("RTL preference mirrors the mobile navigation drawer", async ({ page }) => {
    await login(page);
    await page.goto("/settings");
    await page.getByLabel("Application language").selectOption("ar");
    await page.getByRole("button", { name: "Save preferences" }).click();
    await expect(page.getByText("Preferences saved.")).toBeVisible({ timeout: 15000 });
    await expect.poll(() => page.evaluate(() => document.documentElement.dir)).toBe("rtl");

    await page.setViewportSize({ width: 1280, height: 900 });
    const desktopSidebar = await page.locator("#focusos-navigation-drawer").boundingBox();
    const desktopMain = await page.locator("#main-content").boundingBox();
    expect(desktopSidebar.x).toBeGreaterThan(desktopMain.x);

    await page.setViewportSize({ width: 390, height: 844 });
    const trigger = page.getByRole("button", { name: "Open navigation" });
    await expect(trigger).toBeVisible();
    const triggerBox = await trigger.boundingBox();
    expect(triggerBox.x).toBeGreaterThan(300);
    await trigger.click();
    const drawer = page.locator("#focusos-navigation-drawer");
    const drawerBox = await drawer.boundingBox();
    expect(drawerBox.x + drawerBox.width).toBeCloseTo(390, 0);
    await page.keyboard.press("Escape");

    await page.goto("/settings");
    await page.getByLabel("Application language").selectOption("en");
    await page.getByRole("button", { name: "Save preferences" }).click();
    await expect(page.getByText("Preferences saved.")).toBeVisible({ timeout: 15000 });
    await expect.poll(() => page.evaluate(() => document.documentElement.dir)).toBe("ltr");
  });

  test("account preference presentation resets after sign-out", async ({ page }) => {
    await login(page);
    await page.goto("/settings");
    await page.getByLabel("Application language").selectOption("ar");
    await page.getByRole("button", { name: "Save preferences" }).click();
    await expect(page.getByText("Preferences saved.")).toBeVisible({ timeout: 15000 });
    await expect.poll(() => page.evaluate(() => document.documentElement.dir)).toBe("rtl");
    await expect.poll(() => page.evaluate(() => document.documentElement.lang)).toBe("ar");

    await page.getByRole("button", { name: "Sign out" }).click();
    await expect(page.getByRole("button", { name: "Sign in", exact: true })).toBeVisible({ timeout: 15000 });
    await expect.poll(() => page.evaluate(() => document.documentElement.dir)).toBe("ltr");
    await expect.poll(() => page.evaluate(() => document.documentElement.lang)).toBe("en");
  });

  test("preference read failures expose retry and sign-out recovery", async ({ page }) => {
    await login(page);
    await page.evaluate(() => window.__FOCUSOS_E2E_CONFIG__?.fail("permission-denied"));
    await expect(page.getByRole("heading", { name: "FocusOS could not load your settings." })).toBeVisible();
    await expect(page.getByRole("button", { name: "Sign out" })).toBeVisible();

    await page.getByRole("button", { name: "Retry" }).click();
    await expect(page.getByRole("link", { name: "Pages", exact: true })).toBeVisible({ timeout: 15000 });
  });

  test("personal time format persists after reload", async ({ page }) => {
    await login(page);
    await page.goto("/settings");
    await expect(page.getByRole("heading", { name: "Settings", exact: true })).toBeVisible();

    const timeFormat = page.locator("label").filter({ hasText: /^Time format/ }).getByRole("combobox");
    await timeFormat.selectOption("12h");
    await page.getByLabel("Week starts on").selectOption("1");
    await page.getByRole("button", { name: "Save preferences" }).click();
    await expect(page.getByText("Preferences saved.")).toBeVisible({ timeout: 15000 });

    await page.reload();
    await expect(page.locator("label").filter({ hasText: /^Time format/ }).getByRole("combobox")).toHaveValue("12h");
    await expect(page.getByLabel("Week starts on")).toHaveValue("1");

    await page.goto("/calendar");
    await expect(page.getByTestId("calendar-weekday-header").locator("div")).toHaveText(["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]);
  });
});
