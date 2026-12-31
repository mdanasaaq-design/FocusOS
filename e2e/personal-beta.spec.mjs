import { test, expect } from "@playwright/test";

// Disposable accounts only. Never point this suite at a hosted application.
for (const width of [390, 1366]) {
  test(`personal daily loop at ${width}px`, async ({ page, baseURL }) => {
    test.setTimeout(180000);
    expect(baseURL).toBe("http://127.0.0.1:4173");
    await page.setViewportSize({ width, height: 844 });
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    const button = (name) => page.getByRole("button", { name, exact: true });
    const email = `preview-${width}-${Date.now()}@focusos.test`;
    async function credentials() {
      await page.locator('input[type=email]').fill(email);
      await page.locator('input[type=password]').fill("Preview-demo-account-2026!");
    }
    await page.goto("/");
    await page.waitForFunction(() => Boolean(window.__FOCUSOS_E2E_AUTH__));
    await button("Create account").click();
    await credentials();
    await button("Create account").click();
    await button("Continue").click();
    await page.getByPlaceholder("What should ClarityOS call you?").fill("Demo");
    for (let i = 0; i < 4; i++) await button("Continue").click();
    await page.getByPlaceholder(/Personal, Work, Project/).fill("Preview plan");
    await button("Enter ClarityOS").click();
    await page.getByRole("link", { name: "Pages", exact: true }).last().click();
    await expect(page.getByText("Preview plan", { exact: true }).last()).toBeVisible();
    await page.goto("/tools");
    const defaults = page.locator(".card").filter({ has: page.getByRole("heading", { name: "Tasks", exact: true }) });
    await defaults.getByLabel("Task status").selectOption("all");
    await defaults.getByRole("button", { name: "Save defaults" }).click();
    await expect(page.getByRole("status")).toContainText("Global defaults saved.");
    await page.goto("/tools/tasks");
    const form = page.locator("form").filter({ has: page.getByPlaceholder("Task name") });
    await form.getByPlaceholder("Task name").fill("Prepare notes");
    const zone = await page.locator("html").getAttribute("data-time-zone");
    const expectedDay = await page.evaluate((timeZone) =>
      new Intl.DateTimeFormat("en-CA", { timeZone: timeZone || undefined, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date()), zone);
    await expect(form.locator('input[type="date"]').first()).toHaveValue(expectedDay);
    await form.locator("select").first().selectOption("high");
    await form.getByLabel("Estimate (minutes)").fill("15");
    await button("Add task").click();
    await expect(form.getByPlaceholder("Task name")).toHaveValue("");
    await page.getByRole("link", { name: "Calendar", exact: true }).last().click();
    const selected = page.locator("aside").filter({ hasText: "Selected day" });
    await expect(selected).toContainText("Prepare notes");
    await expect(selected).toContainText("high");
    await button("Event").click();
    await page.getByPlaceholder("Event name").fill("Practice");
    await button("Save event").click();
    await expect(button("Save event")).toBeHidden();
    await expect(selected).toContainText("Practice");
    await page.reload();
    await expect(selected).toContainText("Practice");
    await page.goto("/tools/tasks");
    await button("Complete task: Prepare notes").click();
    const completed = page.getByRole("img", { name: "Completed task: Prepare notes" });
    await expect(completed).toBeVisible();
    await page.reload();
    await expect(completed).toBeVisible();
    if (width < 768) await button("Open menu").click();
    await button("Sign out").click();
    await credentials();
    await button("Sign in").click();
    await expect(page.getByRole("link", { name: "Pages", exact: true }).last()).toBeVisible();
    await page.goto("/tools/tasks");
    await expect(completed).toBeVisible();
    await button("Reopen task: Prepare notes").click();
    await expect(button("Complete task: Prepare notes")).toBeVisible();

    await page.goto("/tools/habits");
    await page.getByPlaceholder("Habit name").fill("Stretch");
    await button("Add habit").click();
    await button("Check in").click();
    await expect(page.getByText("Check-in saved.", { exact: true })).toBeVisible();
    await expect(page.getByText("History (1 check-ins)", { exact: true })).toBeVisible();
    await page.reload();
    await expect(page.getByText("History (1 check-ins)", { exact: true })).toBeVisible();
    await expect(button("Check in")).toBeDisabled();

    await page.goto("/pomodoro");
    await button("Custom").click();
    await page.getByRole("spinbutton", { name: "Focus min" }).fill("1");
    await expect(page.locator(".text-6xl")).toHaveText("01:00");
    await page.clock.install();
    await button("Start").click();
    await page.clock.runFor(10000);
    await button("Pause").click();
    await page.clock.runFor(5000);
    await expect(page.locator(".text-6xl")).toHaveText("00:50");
    await button("Start").click();
    await page.clock.runFor(50000);
    await expect(page.getByText("Break", { exact: true })).toBeVisible();
    await page.reload();
    await expect(page.locator("header p").first()).toContainText(/Today:\s*1\s*min/);

    await page.goto("/tools/measurements");
    const value = page.getByPlaceholder("Value", { exact: true });
    await value.fill("-2");
    await button("Log").click();
    await expect(page.getByText(/Weight must be positive/)).toBeVisible();
    await value.fill("65.5");
    if (width === 390) {
      await page.context().setOffline(true);
      try {
        await button("Log").click();
        await expect(page.getByText(/Unable to save/)).toBeVisible({ timeout: 45000 });
        await expect(value).toHaveValue("65.5");
      } finally {
        await page.context().setOffline(false);
      }
    }
    await button("Log").click();
    await expect(value).toHaveValue("");
    await page.reload();
    await expect(page.getByText("65.5 kg", { exact: true })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    await page.goto("/tools/workout");
    await page.getByLabel("Exercise", { exact: true }).fill("Squats");
    await page.getByLabel("Sets", { exact: true }).fill("3");
    await page.getByLabel("Reps", { exact: true }).fill("8");
    await page.getByLabel("Load in kg").fill("12.5");
    await button("Add workout").click();
    await expect(page.getByLabel("Exercise", { exact: true })).toHaveValue("");
    await page.reload();
    await expect(page.getByText("Squats", { exact: true })).toBeVisible();
    await expect(page.getByText(/3×8 · 12.5kg/)).toBeVisible();
    expect(errors).toEqual([]);
  });
}

test("mobile drawer keeps keyboard focus visible and returns it on dismissal", async ({ page, baseURL }) => {
  expect(baseURL).toBe("http://127.0.0.1:4173");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.waitForFunction(() => Boolean(window.__FOCUSOS_E2E_AUTH__));
  await page.locator('input[type="email"]').fill("e2e@focusos.test");
  await page.locator('input[type="password"]').fill("FocusOS-e2e-2026!");
  await page.getByRole("button", { name: "Sign in" }).click();
  const menu = page.getByRole("button", { name: "Open menu" });
  const drawer = page.getByRole("dialog", { name: "Main navigation" });
  await menu.focus();
  await page.keyboard.press("Tab");
  await expect(page.locator(":focus")).toBeInViewport();
  await expect(page.getByRole("link", { name: "Tools", exact: true })).toHaveCount(0);
  await menu.focus();
  await page.keyboard.press("Enter");
  await expect(drawer.getByRole("button", { name: "Close menu" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(drawer.locator(":focus")).toBeInViewport();
  await page.keyboard.press("Escape");
  await expect(menu).toBeFocused();
  await expect(menu).toHaveAttribute("aria-expanded", "false");
  await menu.click();
  await page.mouse.click(350, 300);
  await expect(drawer).toHaveCount(0);
  await menu.click();
  await drawer.getByRole("link", { name: "Tools", exact: true }).click();
  await expect(page).toHaveURL(/\/tools$/);
  await expect(drawer).toHaveCount(0);
  await menu.click();
  await page.setViewportSize({ width: 1366, height: 844 });
  await expect(page.getByRole("complementary", { name: "Main navigation" })).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(menu).toHaveAttribute("aria-expanded", "false");
});
