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

test.describe("ClarityOS core regression", () => {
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

  test("profile permission errors offer a retry instead of indefinite loading", async ({ page }) => {
    await login(page);
    await page.evaluate(() => {
      const profileTest = window.__FOCUSOS_E2E_PROFILE__;
      if (!profileTest?.fail) throw new Error("Profile error test helper was not available.");
      profileTest.fail("permission-denied");
    });
    await expect(page.getByRole("heading", { name: "Profile unavailable" })).toBeVisible();
    await expect(page.getByText(/could not access this profile/i)).toBeVisible();
    await expect(page.getByRole("button", { name: "Try again", exact: true })).toBeVisible();

    await page.getByRole("button", { name: "Try again", exact: true }).click();
    await expect(page.getByRole("link", { name: "Pages", exact: true })).toBeVisible({ timeout: 15000 });
  });

  test("direct account switching never exposes the previous account profile or Pages", async ({ page }) => {
    await login(page);
    const accountAPage = "Account A private Page " + Date.now();
    await page.getByRole("link", { name: "Pages", exact: true }).click();
    await page.getByPlaceholder("New Page name...").fill(accountAPage);
    await page.getByRole("button", { name: "Create Page" }).click();
    await expect(page.getByRole("heading", { name: "Page: " + accountAPage })).toBeVisible({ timeout: 15000 });

    const accountB = {
      email: "account-switch-" + Date.now() + "@focusos.test",
      password: "FocusOS-switch-test-2026!",
    };
    await page.evaluate(async (credentials) => {
      const helper = window.__FOCUSOS_E2E_AUTH__;
      if (!helper?.createAccount) throw new Error("Account-switch test helper was not available.");
      await helper.createAccount(credentials.email, credentials.password);
    }, accountB);

    await expect(page.getByRole("heading", { name: "Let's make ClarityOS yours" })).toBeVisible({ timeout: 15000 });
    await expect(page.getByText(accountAPage, { exact: true })).toHaveCount(0);

    await page.getByRole("button", { name: "Continue", exact: true }).click();
    await page.getByPlaceholder("What should ClarityOS call you?").fill("Account B");
    await page.getByRole("button", { name: "Continue", exact: true }).click();
    await page.getByRole("button", { name: "Continue", exact: true }).click();
    await page.getByRole("button", { name: "Continue", exact: true }).click();
    await page.getByRole("button", { name: "Continue", exact: true }).click();
    await page.getByRole("button", { name: "Enter ClarityOS", exact: true }).click();
    await expect(page.getByRole("link", { name: "Pages", exact: true })).toBeVisible({ timeout: 15000 });
    await page.getByRole("link", { name: "Pages", exact: true }).click();
    await expect(page.getByText(accountAPage, { exact: true })).toHaveCount(0);

    await page.evaluate(async (credentials) => {
      await window.__FOCUSOS_E2E_AUTH__.signInAs(credentials.email, credentials.password);
    }, { email: EMAIL, password: PASSWORD });
    await expect(page.getByRole("link", { name: "Pages", exact: true })).toBeVisible({ timeout: 15000 });
    await expect(page.getByText(accountAPage, { exact: true })).toBeVisible();
  });

  test("network failures show a recoverable sign-in error", async ({ page }) => {
    await page.route("**/identitytoolkit.googleapis.com/**", (route) => route.abort("failed"));
    await page.goto("/");
    await page.locator('input[type="email"]').fill(EMAIL);
    await page.locator('input[type="password"]').fill(PASSWORD);
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await expect(page.getByRole("alert")).toContainText("Unable to connect. Check your internet connection and try again.");
  });

  test("password reset gives the same response for existing and unknown email addresses", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Forgot password?", exact: true }).click();
    await expect(page.locator('input[type="password"]')).toHaveCount(0);

    await page.locator('input[type="email"]').fill(EMAIL);
    await page.getByRole("button", { name: "Send reset instructions", exact: true }).click();
    const genericResponse = "If an account exists for this email, password reset instructions have been sent.";
    await expect(page.getByRole("alert")).toHaveText(genericResponse);

    await page.locator('input[type="email"]').fill("not-registered-" + Date.now() + "@focusos.test");
    await page.getByRole("button", { name: "Send reset instructions", exact: true }).click();
    await expect(page.getByRole("alert")).toHaveText(genericResponse);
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

    await expect(page.getByRole("heading", { name: "Let's make ClarityOS yours" })).toBeVisible({ timeout: 15000 });
    await page.getByRole("button", { name: "Continue", exact: true }).click();
    await page.getByPlaceholder("What should ClarityOS call you?").fill("Profile Test");
    await page.getByRole("button", { name: "Continue", exact: true }).click();
    await page.getByRole("button", { name: "Continue", exact: true }).click();
    await page.getByRole("button", { name: "Continue", exact: true }).click();
    await page.getByRole("button", { name: "Continue", exact: true }).click();
    await page.getByPlaceholder(/Personal, Work, Project/).fill("Onboarding First Page");
    await page.getByRole("button", { name: "Enter ClarityOS", exact: true }).click();
    await expect(page.getByRole("link", { name: "Pages", exact: true })).toBeVisible({ timeout: 15000 });
    await page.getByRole("link", { name: "Pages", exact: true }).click();
    await expect(page.getByText("Onboarding First Page", { exact: true })).toBeVisible();

    await page.reload();
    await expect(page.getByRole("link", { name: "Pages", exact: true })).toBeVisible({ timeout: 15000 });
    await expect(page.getByRole("button", { name: "Sign in", exact: true })).toHaveCount(0);
    await expect(page.getByText("Onboarding First Page", { exact: true })).toBeVisible();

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

  test("trusted task draft survives offline submission and retries once after reload", async ({ page }) => {
    test.setTimeout(60000);
    await login(page);
    await page.goto("/tools/tasks");
    const title = "Recover " + Date.now();
    const task = page.getByPlaceholder("Task name");
    await task.fill(title);
    const keys = () => page.evaluate(() => Object.keys(localStorage).filter(key => key.startsWith("clarity.task-draft.v1/")));
    expect(await keys()).toHaveLength(0);
    await page.getByText("Device recovery", { exact: true }).click();
    await page.getByRole("button", { name: "Keep new task drafts on this device" }).click();
    const form = page.locator("form").filter({ has: task });
    await form.locator("select").first().selectOption("normal");
    await form.getByPlaceholder("Optional").fill("25");
    await page.context().setOffline(true);
    try {
      await form.getByRole("button", { name: "Add task", exact: true }).click();
      await expect(page.getByText(/Offline. Reconnect and retry/)).toBeVisible();
    } finally {
      await page.context().setOffline(false);
    }
    await page.reload();
    await expect(task).toHaveValue(title);
    await expect(form.getByPlaceholder("Optional")).toHaveValue("25");
    await form.getByRole("button", { name: "Retry save" }).click();
    const record = page.getByTestId("task-record").filter({ hasText: title });
    await expect(record).toHaveCount(1, { timeout: 15000 });
    await expect(task).toHaveValue("");
    await page.reload();
    await expect(record).toHaveCount(1);
    await task.fill("Clear at logout");
    expect(await keys()).toHaveLength(2);
    await page.getByRole("button", { name: "Sign out" }).click();
    await expect(page.getByRole("button", { name: "Sign in", exact: true })).toBeVisible();
    expect(await keys()).toHaveLength(0);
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
    const restoredName = "Restored from JSON backup " + pageId;
    const collectionNames = [
      "pages", "activity", "nodes", "capabilities", "reminders", "timetables",
      "timetableCompletions", "deadlines", "habits", "habitLogs", "pomodoroSessions",
      "exerciseLogs", "tasks", "weightLogs", "prayerLogs", "subjects", "studyPrograms",
      "studySubjects", "studyContents", "meta", "migrations",
    ];
    const backup = Object.fromEntries(collectionNames.map((name) => [name, []]));
    Object.assign(backup, { version: 3, exportedAt: new Date().toISOString(), profile: null, config: null, toolSettings: null });
    backup.pages = [{ id: pageId, name: restoredName, parentId: null, order: 0, config: {} }];
    const backupFile = {
      name: "focusos-restore-test.json",
      mimeType: "application/json",
      buffer: Buffer.from(JSON.stringify(backup)),
    };
    await page.getByLabel("Select ClarityOS JSON backup").setInputFiles(backupFile);
    await expect(page.getByText(/1 record detected in version 3 backup/)).toBeVisible();

    page.once("dialog", (dialog) => dialog.accept());
    await page.getByRole("button", { name: "Restore missing records" }).click();
    await expect(page.getByText("Backup restore complete: 1 added, 0 existing records skipped.")).toBeVisible();
    await page.getByRole("link", { name: "Pages", exact: true }).click();
    await expect(page.getByRole("button", { name: restoredName, exact: true })).toBeVisible();

    await page.goto("/settings");
    await page.getByLabel("Select ClarityOS JSON backup").setInputFiles(backupFile);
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
    await page.getByLabel("Select ClarityOS JSON backup").setInputFiles(legacyFile);
    await expect(page.getByText(/Legacy version 2 backups do not contain all compatibility collections or global Tool defaults/)).toBeVisible();
  });

  test("Calendar previews a sentence and keeps ranked shared tasks across reload", async ({ page }) => {
    test.setTimeout(75000);
    await login(page);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/calendar");
    const sentence = page.getByLabel("Describe your day");
    const top = page.getByRole("region", { name: "Top 3" });
    await sentence.fill("Gym tomorrow at 7 am, study for two hours, call Ahmed at 4 pm");
    const preview = page.getByRole("button", { name: "Preview", exact: true });
    await preview.click();
    await expect(page.getByText("When should study start?")).toBeVisible();
    await page.getByRole("button", { name: "Cancel", exact: true }).click();
    await expect(preview).toBeEnabled();
    await preview.click();
    const entry = i => page.getByRole("group", { name: "Entry " + i });
    await expect(entry(1).getByLabel("Start")).toHaveValue("07:00");
    await expect(entry(2).getByLabel("Minutes")).toHaveValue("120");
    await expect(entry(3).getByLabel("Start")).toHaveValue("16:00");
    const date = await entry(1).getByLabel("Date").inputValue();
    await expect(entry(3).getByLabel("Date")).toHaveValue(date);
    await entry(2).getByLabel("Start").fill("09:00");
    await entry(1).getByLabel("Task").fill("Gym training");
    await page.getByRole("button", { name: "Confirm plan" }).click();
    await expect(page.getByText("3 tasks added.")).toBeVisible();
    for (const name of ["Gym training", "study", "call Ahmed"]) {
      await top.getByRole("button", { name: "Rank " + name, exact: true }).click();
    }
    await top.getByRole("button", { name: "Move up study", exact: true }).click();
    await expect(top.getByRole("listitem").first()).toHaveText("1study");
    await page.getByRole("button", { name: "Week", exact: true }).click();
    const timeline = page.getByRole("region", { name: "Day timeline" });
    const gym = time => timeline.getByRole("button", { name: new RegExp(time + " .*Gym training") });
    await gym("07:00").scrollIntoViewIfNeeded();
    const box = await gym("07:00").boundingBox();
    await page.mouse.move(box.x + 20, box.y + 20);
    await page.mouse.down();
    await page.mouse.move(box.x + 20, box.y + 68, { steps: 4 });
    await page.mouse.up();
    await expect(timeline.getByLabel("Start")).toHaveValue("08:00");
    await timeline.getByLabel("Start").fill("09:15");
    await expect(timeline.getByText(/Overlaps study/)).toBeVisible();
    await expect(timeline.getByText("Save time")).toBeDisabled();
    await timeline.getByLabel("Start").fill("08:00");
    await timeline.getByText("Save time").click();
    await expect(gym("08:00")).toBeVisible();
    await timeline.getByText(/Undo move/).click();
    await expect(gym("07:00")).toBeVisible();
    await gym("07:00").click();
    await timeline.getByText("Carry to next day").click();
    await timeline.getByText("Confirm move").click();
    await expect(gym("07:00")).toHaveCount(0);
    await timeline.getByText(/Undo move/).click();
    await expect(gym("07:00")).toBeVisible();
    await top.getByRole("button", { name: "Complete study", exact: true }).click();
    await expect(top.getByRole("button", { name: "Reopen study" })).toBeVisible();
    await page.reload();
    await page.locator('[data-date-key="' + date + '"]').getByTestId("calendar-day-number").click();
    await expect(top.getByRole("listitem")).toHaveCount(3);
    await expect(top.getByRole("listitem").first().getByRole("button", { name: "Reopen study" })).toBeVisible();
    await expect(top.getByRole("listitem").nth(1)).toContainText("Gym training");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.goto("/tools/tasks");
    await expect(page.getByTestId("task-record").filter({ hasText: "Gym training" })).toHaveCount(1);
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
    // Multiple Page creations, configuration saves and full reloads share this budget.
    test.setTimeout(90000);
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
    await field.fill("   ");
    await page.getByRole("button", { name: "Save", exact: true }).click();
    await expect(page.getByText("This field is required.", { exact: true })).toBeVisible();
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

    await page.getByRole("link", { name: new RegExp(itemName) }).click();
    await page.getByRole("button", { name: "Archive item" }).click();
    await expect(page.getByRole("button", { name: "Restore item" })).toBeEnabled();
    await page.goto("/page/" + pageId);
    await page.getByText(/Archived items/).click();
    await page.getByRole("link", { name: itemName, exact: true }).click();
    await page.getByRole("button", { name: "Restore item" }).click();
    await expect(page.getByRole("button", { name: "Archive item" })).toBeEnabled();
    await page.goto("/page/" + pageId);
    await expect(page.getByRole("link", { name: new RegExp(itemName) })).toBeVisible();

    // Another client edits this Page after the local user begins typing.
    await field.fill("LOCAL-DRAFT");
    const auth = await fetch("http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=demo-api-key", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: EMAIL, password: PASSWORD, returnSecureToken: true }),
    });
    expect(auth.ok).toBeTruthy();
    const identity = await auth.json();
    const ref = "http://127.0.0.1:8080/v1/projects/demo-focusos/databases/(default)/documents/users/" + identity.localId + "/pages/" + pageId;
    const headers = { Authorization: "Bearer " + identity.idToken, "Content-Type": "application/json" };
    const snapshot = await (await fetch(ref, { headers })).json();
    const fieldValues = snapshot.fields.fieldValues;
    const reference = Object.values(fieldValues.mapValue.fields).find(entry => entry.stringValue === "FOCUS-001");
    reference.stringValue = "REMOTE-EDIT";
    const update = await fetch(ref + "?updateMask.fieldPaths=fieldValues", {
      method: "PATCH", headers, body: JSON.stringify({ fields: { fieldValues } }),
    });
    expect(update.ok).toBeTruthy();
    await page.getByRole("button", { name: "Save", exact: true }).click();
    await expect(page.getByText(/Page fields changed elsewhere/)).toBeVisible();
    await expect(field).toHaveValue("LOCAL-DRAFT");
    await page.getByRole("button", { name: "Discard draft and reload" }).click();
    await expect(field).toHaveValue("REMOTE-EDIT");

    await page.goto("/pages?edit=" + pageId);
    await expect(page.getByRole("heading", { name: "Page: " + pageName })).toBeVisible();
    const description = page.getByPlaceholder("Optional Page description");
    await description.fill("Unfinished local configuration");
    const remote = await fetch(ref + "?updateMask.fieldPaths=description", {
      method: "PATCH", headers, body: JSON.stringify({ fields: { description: { stringValue: "Updated elsewhere" } } }),
    });
    expect(remote.ok).toBeTruthy();
    await expect(page.getByText(/Page configuration changed elsewhere/)).toBeVisible();
    await expect(description).toHaveValue("Unfinished local configuration");
    await expect(page.getByRole("button", { name: "Save Page", exact: true })).toBeDisabled();
    await page.getByRole("button", { name: "Discard configuration draft and reload" }).click();
    await expect(description).toHaveValue("Updated elsewhere");
  });

  test("Trash restores Page subtrees and permanent deletion preserves underlying records", async ({ page }) => {
    test.setTimeout(90000);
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
    test.setTimeout(90000);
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

  test("typed Node values preserve numeric zero and tags and reject stale saves", async ({ page }) => {
    test.setTimeout(60000);
    await login(page);
    const response = await fetch("http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=demo-api-key", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: EMAIL, password: PASSWORD, returnSecureToken: true }),
    });
    expect(response.ok).toBeTruthy();
    const identity = await response.json();
    const headers = { Authorization: "Bearer " + identity.idToken, "Content-Type": "application/json" };
    const id = "typed-" + Date.now();
    const ref = "http://127.0.0.1:8080/v1/projects/demo-focusos/databases/(default)/documents/users/" + identity.localId + "/nodes/" + id;
    const schema = [
      ["duration", "Minutes"], ["number", "Score"], ["percentage", "Percent"], ["tags", "Topics"],
      ["date", "Start date"], ["time", "Start time"], ["url", "Resource"], ["checkbox", "Confirmed"],
    ].map(([type, name]) => ({ mapValue: { fields: {
      id: { stringValue: type }, type: { stringValue: type }, name: { stringValue: name }, required: { booleanValue: true },
    } } }));
    const seed = await fetch(ref, { method: "PATCH", headers, body: JSON.stringify({ fields: {
      name: { stringValue: id }, moduleKey: { stringValue: "core" }, parentId: { nullValue: null },
      fields: { arrayValue: { values: schema } },
    } }) });
    expect(seed.ok).toBeTruthy();
    await page.goto("/pages/node/" + id);
    const field = name => page.getByLabel(name, { exact: true });
    await field("Minutes").fill("20");
    await field("Score").fill("0");
    await field("Percent").fill("101");
    await field("Topics").pressSequentially("Math, Review");
    await field("Start date").fill("2028-02-29");
    await field("Start time").fill("08:15");
    await field("Resource").fill("https://example.org");
    const save = page.getByRole("button", { name: "Save node data" });
    await save.click();
    await expect(page.getByRole("alert")).toContainText("Percent");
    await field("Percent").fill("80");
    await save.click();
    await expect(page.getByRole("alert")).toContainText("Confirmed");
    await field("Confirmed").check();
    await save.click();
    await expect(page.getByText("Node data saved ✓")).toBeVisible();
    const day = await page.locator('input[type="date"]').first().inputValue();
    const url = ref + "/values/" + day;
    const record = await (await fetch(url, { headers })).json();
    const stored = record.fields.values.mapValue.fields;
    expect(stored.number.integerValue).toBe("0");
    expect(stored.duration.integerValue).toBe("20");
    expect(stored.tags.arrayValue.values.map(item => item.stringValue)).toEqual(["Math", "Review"]);
    await page.reload();
    await expect(field("Score")).toHaveValue("0");
    await expect(field("Confirmed")).toBeChecked();
    await field("Score").fill("12");
    stored.number = { integerValue: "55" };
    const changed = await fetch(url + "?updateMask.fieldPaths=values", {
      method: "PATCH", headers, body: JSON.stringify({ fields: { values: record.fields.values } }),
    });
    expect(changed.ok).toBeTruthy();
    await save.click();
    await expect(page.getByRole("alert")).toContainText("changed elsewhere");
    await expect(field("Score")).toHaveValue("12");
    await page.getByRole("button", { name: "Discard draft and reload" }).click();
    await expect(field("Score")).toHaveValue("55");
  });

  test("Study creates a shared Node and recovers it after reload", async ({ page, browser }) => {
    test.setTimeout(60000);
    await login(page);
    await page.goto("/study");
    const name = "Course " + Date.now();
    await page.getByPlaceholder("e.g. Neural Networks").fill(name);
    await page.getByRole("button", { name: "Create", exact: true }).click();
    await page.getByRole("link", { name: "Open node" }).click();
    await expect(page.getByRole("heading", { name, exact: true })).toBeVisible();
    const path = new URL(page.url()).pathname;
    await page.getByRole("button", { name: "Identity", exact: true }).click();
    await page.getByRole("textbox", { name: "Description", exact: true }).fill("Unfinished description");
    const other = await browser.newPage({ baseURL: new URL(page.url()).origin });
    try {
      await login(other);
      await other.goto(path);
      await other.getByRole("button", { name: "Identity", exact: true }).click();
      await other.getByRole("textbox", { name: "Description", exact: true }).fill("Edited on another device");
      await other.getByRole("button", { name: "Save identity" }).click();
      await expect(other.getByText("Node identity saved ✓")).toBeVisible();
    } finally {
      await other.close();
    }
    await expect(page.getByText("Edited on another device", { exact: true })).toBeVisible();
    await expect(page.getByRole("textbox", { name: "Description", exact: true })).toHaveValue("Unfinished description");
    await page.getByRole("button", { name: "Save identity" }).click();
    await expect(page.getByText(/Identity changed elsewhere/)).toBeVisible();
    await page.getByRole("button", { name: "Cancel identity changes" }).click();
    await page.getByRole("button", { name: "Archive item" }).click();
    await expect(page.getByRole("button", { name: "Restore item" })).toBeEnabled();
    await page.goto("/study");
    await page.reload();
    await page.getByText("Archived items", { exact: true }).click();
    const row = page.locator("details > div").filter({ hasText: name });
    await row.getByRole("button", { name: "Restore" }).click();
    await page.getByRole("button", { name: new RegExp(name) }).click();
    await expect(page.getByRole("link", { name: "Open node" })).toHaveAttribute("href", path);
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

    await expect(archived.getByText(childName, { exact: true })).toHaveCount(0);
    await expect(page.getByRole("button", { name: new RegExp(childName) })).toHaveCount(0);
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
    await page.getByRole("combobox", { name: "Repeat", exact: true }).selectOption("daily");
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

  test("Workout routine schedules a task and tracks training areas without counting templates", async ({ page }) => {
    test.setTimeout(75000);
    await login(page);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/tools/workout");
    const name = "Front squat " + Date.now();
    const workout = page.getByRole("region", { name: "Workouts" });
    await workout.getByLabel("Exercise", { exact: true }).fill(name);
    await workout.getByLabel("Sets", { exact: true }).fill("3");
    await workout.getByLabel("Reps", { exact: true }).fill("8");
    await workout.getByLabel("Load in kg").fill("12.5");
    await workout.getByLabel("Quads").check();
    await workout.getByLabel("Glutes").check();
    await workout.getByText("Save as routine").click();
    await workout.getByRole("combobox", { name: "Routine" }).selectOption({ label: name });
    await workout.getByText("Schedule workout").click();
    await expect(workout.getByText(/Choose a time in Calendar/)).toBeVisible();
    await workout.getByText("Add workout").click();
    await expect(workout.getByText("Workout saved.")).toBeVisible();
    await page.reload();
    for (const range of ["Today", "7 days", "30 days"]) {
      await workout.getByRole("button", { name: range, exact: true }).click();
      await expect(workout.getByText("Trained areas · Glutes, Quads")).toBeVisible();
      await expect(workout.getByText(/300 kg lifted/)).toBeVisible();
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.goto("/calendar");
    await expect(page.getByRole("button", { name: "Rank " + name })).toBeVisible();
  });

  test("Goal step contributes once across Calendar and Goals and reverses on reopen", async ({ page }) => {
    test.setTimeout(75000);
    await login(page);
    await page.goto("/tools/goals");
    const title = "Read more " + Date.now();
    const step = "Read a chapter " + Date.now();
    await page.getByPlaceholder("Goal", { exact: true }).fill(title);
    await page.getByLabel("Why it matters").fill("Practice reading");
    await page.getByPlaceholder("Target").fill("12");
    await page.getByPlaceholder("Unit").fill("chapters");
    await page.getByRole("combobox", { name: "Period", exact: true }).selectOption("yearly");
    await page.getByRole("button", { name: "Add goal" }).click();
    const goal = page.getByRole("article", { name: title });
    await goal.getByLabel("Step name").fill(step);
    await goal.getByRole("button", { name: "Add step" }).click();
    await expect(goal.getByText("0 of 1 steps complete", { exact: false })).toBeVisible();
    await page.goto("/calendar");
    const top = page.getByRole("region", { name: "Top 3" });
    await top.getByRole("button", { name: "Rank " + step }).click();
    await top.getByRole("button", { name: "Complete " + step }).click();
    await expect(top.getByRole("button", { name: "Reopen " + step })).toBeVisible();
    await page.goto("/tools/goals");
    await expect(goal.getByText("1 / 12 chapters · yearly")).toBeVisible();
    await expect(goal.getByText("1 of 1 steps complete · This week 1 chapters")).toBeVisible();
    await goal.getByRole("button", { name: "Reopen " + step }).click();
    await expect(goal.getByText("0 / 12 chapters · yearly")).toBeVisible();
    await page.reload();
    await expect(goal.getByText("0 of 1 steps complete · This week 0 chapters")).toBeVisible();
  });

  test("Habits supports targets, idempotent check-ins, archive and shared Page views", async ({ page }) => {
    await login(page);
    await page.goto("/tools/habits");
    await expect(page.getByText(/No alerts are sent/)).toBeVisible();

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
    test.setTimeout(75000);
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
    await page.clock.runFor(10000);
    await page.getByRole("button", { name: "Pause", exact: true }).click();
    const paused = await page.locator(".text-6xl").innerText();
    await page.reload();
    await expect(page.getByText(/Session recovered/)).toBeVisible();
    await expect(page.locator(".text-6xl")).toHaveText(paused);
    await page.getByRole("button", { name: "Start", exact: true }).click();
    await page.clock.runFor(60_000);
    await expect(page.getByText("Break", { exact: true })).toBeVisible();
    await expect.poll(readTodayMinutes).toBe(before + 1);

    await page.reload();
    await expect.poll(readTodayMinutes).toBe(before + 1);
  });

  test("Timer recovers across reload and rejects negative manual time", async ({ page }) => {
    await login(page);
    await page.goto("/tools/timeTracking");
    await page.getByPlaceholder("Manual min").fill("-3");
    await page.getByRole("button", { name: "Add manual" }).click();
    await expect(page.getByText("Enter a duration greater than zero.")).toBeVisible();
    await page.getByPlaceholder("Activity", { exact: true }).fill("Tracked work");
    await page.getByRole("button", { name: "Start timer" }).click();
    await page.reload();
    await expect(page.getByPlaceholder("Activity", { exact: true })).toHaveValue("Tracked work");
    await page.getByRole("button", { name: "Stop & save" }).click();
    await expect(page.getByText("1 minutes recorded.", { exact: true })).toBeVisible();
    await page.reload();
    await expect(page.getByRole("button", { name: "Start timer" })).toBeVisible();
  });

  test("Page Focus view persists one completed session after reload", async ({ page }) => {
    test.setTimeout(90000);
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
    await page.getByLabel("Sessions per cycle").fill("2");
    await page.getByLabel("Long rest minutes").fill("3");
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
    await expect(page.getByText(/Short break · 1 of 2/)).toBeVisible();
    const startPhase = page.getByRole("button", { name: "Start", exact: true });
    await startPhase.click();
    await page.clock.runFor(60000);
    await expect(page.getByText(/Focus · 1 of 2/)).toBeVisible();
    await startPhase.click();
    await page.clock.runFor(60000);
    await expect(page.getByText(/Long break · 0 of 2/)).toBeVisible();
    await expect(page.locator(".text-5xl")).toHaveText("03:00");
    await expect(page.getByText("2 sessions", { exact: true })).toBeVisible();
  });

  test("tool settings wait for owner hydration before accepting input", async ({ page }) => {
    await login(page);
    const firestore = "http://127.0.0.1:8080/**";
    let release;
    const delayed = new Promise(resolve => { release = resolve; });
    await page.route(firestore, async route => {
      await delayed;
      await route.continue();
    });
    try {
      await page.getByRole("link", { name: "Tools", exact: true }).click();
      await expect(page.getByText("Loading tool settings…")).toBeVisible();
      await expect(page.getByRole("button", { name: "Save defaults" })).toHaveCount(0);
      await expect(page.getByLabel("Focus minutes")).toHaveCount(0);
    } finally {
      release();
      await page.unrouteAll({ behavior: "wait" });
    }
    await expect(page.getByLabel("Focus minutes")).toBeEnabled({ timeout: 15000 });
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

  test("personal time format persists after reload", async ({ page }) => {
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
  });
});
