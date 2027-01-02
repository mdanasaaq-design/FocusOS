import assert from "node:assert/strict";
import { normalizePreferences } from "../src/lib/preferences.js";
import { todayKey, getMonthGrid, getWeekdayLabels } from "../src/lib/dates.js";
import { collectPageSubtreeIds } from "../src/domain/pageLifecycle.js";
import { occursOnDateKey } from "../src/lib/reminders.js";
import { deletePageWorkspace, PAGE_REFERENCE_COLLECTIONS } from "../src/application/pageLifecycle.js";
import { reparentPageInTree, validatePageReparent } from "../src/domain/pageTree.js";

const prefs = normalizePreferences({ timeZone: "India", locale: "en_US" });
assert.equal(prefs.timeZone, "Asia/Kolkata");
assert.equal(prefs.locale, "en-IN");

const instant = new Date("2026-01-01T23:30:00.000Z");
assert.equal(todayKey(instant, "Asia/Kolkata"), "2026-01-02");
assert.equal(todayKey(instant, "UTC"), "2026-01-01");

const sundayGrid = getMonthGrid(2026, 5, 0);
const mondayGrid = getMonthGrid(2026, 5, 1);
assert.equal(todayKey(sundayGrid[0].date), "2026-05-31");
assert.equal(todayKey(mondayGrid[0].date), "2026-06-01");
assert.deepEqual(getWeekdayLabels("en-US", 1), ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]);
assert.deepEqual(getWeekdayLabels("en-US", 0), ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]);
assert.equal(getMonthGrid(2026, 5, 7)[0].date.getDay(), 0, "invalid week start falls back to Sunday");
assert.equal(normalizePreferences({ weekStartsOn: 6 }).weekStartsOn, 6);
assert.equal(normalizePreferences({ weekStartsOn: 7 }).weekStartsOn, 0);
assert.equal(normalizePreferences({ weekStartsOn: "1" }).weekStartsOn, 1);

const dailyReminder = { date: "2026-03-10", repeat: "daily" };
const weeklyReminder = { date: "2026-03-10", repeat: "weekly" }; // Tuesday
const monthlyReminder = { date: "2026-01-31", repeat: "monthly" };
const yearlyReminder = { date: "2024-02-29", repeat: "yearly" };
const oneTimeReminder = { date: "2026-03-10", repeat: "never" };
assert.equal(occursOnDateKey(dailyReminder, "2026-03-11"), true);
assert.equal(occursOnDateKey(dailyReminder, "2026-03-09"), false);
assert.equal(occursOnDateKey(weeklyReminder, "2026-03-17"), true);
assert.equal(occursOnDateKey(weeklyReminder, "2026-03-18"), false);
for (const day of [29, 30, 31]) {
  const rule = { date: "2026-01-" + day, repeat: "monthly" };
  assert.equal(occursOnDateKey(rule, "2026-02-28"), true);
  assert.equal(occursOnDateKey(rule, "2028-02-28"), false);
  assert.equal(occursOnDateKey(rule, "2028-02-29"), true);
  assert.equal(occursOnDateKey(rule, "2026-03-" + day), true);
  assert.equal(occursOnDateKey(rule, "2026-03-28"), false);
}
assert.equal(occursOnDateKey(monthlyReminder, "2026-03-31"), true);
assert.equal(occursOnDateKey(yearlyReminder, "2028-02-29"), true);
assert.equal(occursOnDateKey(yearlyReminder, "2027-02-28"), true, "leap-day reminders use the last day of February");
assert.equal(occursOnDateKey(oneTimeReminder, "2026-03-10"), true);
assert.equal(occursOnDateKey(oneTimeReminder, "2026-03-11"), false);
assert.equal(occursOnDateKey(dailyReminder, "not-a-date"), false);

console.log("Core date/preference tests passed.");

import { MODULES, isModuleEnabled, isValidNodeModuleKey } from "../src/modules/registry.js";
assert.equal(isValidNodeModuleKey("study"), true);
assert.equal(isValidNodeModuleKey("workspace"), false);
assert.equal(MODULES.some((m) => m.key === "workspace"), false);
assert.equal(isModuleEnabled("calendar", { enabledModules: [] }), true);
assert.equal(isModuleEnabled("tasks", { enabledModules: ["tasks"] }), true);
assert.equal(isModuleEnabled("tasks", { enabledModules: [] }), false);

const pageTree = [
  { id: "root", parentId: null },
  { id: "child", parentId: "root" },
  { id: "grandchild", parentId: "child" },
  { id: "sibling", parentId: "root" },
  { id: "unrelated", parentId: null },
];
assert.deepEqual(
  new Set(collectPageSubtreeIds(pageTree, "root")),
  new Set(["root", "child", "grandchild", "sibling"])
);
assert.deepEqual(
  new Set(collectPageSubtreeIds([
    { id: "a", parentId: "b" },
    { id: "b", parentId: "a" },
  ], "a")),
  new Set(["a", "b"])
);
assert.throws(() => collectPageSubtreeIds(pageTree, "missing"), /does not exist/);

console.log("Page lifecycle hierarchy tests passed.");

const hierarchyPages = [
  { id: "master", parentId: null, name: "Master" },
  { id: "child", parentId: "master", name: "Child", config: { keep: true } },
  { id: "grandchild", parentId: "child", name: "Grandchild" },
  { id: "sibling", parentId: "master", name: "Sibling" },
  { id: "other", parentId: null, name: "Other" },
  { id: "archived", parentId: null, name: "Archived", archived: true },
];
assert.deepEqual(validatePageReparent(hierarchyPages, "child", "other"), { pageId: "child", parentId: "other" });
const movedHierarchy = reparentPageInTree(hierarchyPages, "child", "other");
assert.equal(movedHierarchy.find((page) => page.id === "child").parentId, "other");
assert.equal(movedHierarchy.find((page) => page.id === "child").config.keep, true);
assert.equal(movedHierarchy.find((page) => page.id === "grandchild").parentId, "child");
assert.equal(movedHierarchy.find((page) => page.id === "sibling").parentId, "master");
assert.equal(hierarchyPages.find((page) => page.id === "child").parentId, "master");
assert.deepEqual(reparentPageInTree(hierarchyPages, "child", "master"), hierarchyPages);
assert.throws(() => validatePageReparent(hierarchyPages, "child", "grandchild"), /itself or one of its descendants/);
assert.throws(() => validatePageReparent(hierarchyPages, "child", "missing"), /does not exist/);
assert.throws(() => validatePageReparent(hierarchyPages, "child", "archived"), /archived or trashed Page/);
assert.throws(() => validatePageReparent(hierarchyPages, "missing", null), /does not exist/);

console.log("Page hierarchy move validation tests passed.");



const deletionOperations = [];
const trashedPageTree = pageTree.map((page) => ({ ...page, trashedAt: "2026-01-01T00:00:00.000Z" }));
const deletedPageIds = await deletePageWorkspace({
  uid: "test-user",
  pageId: "root",
  pages: trashedPageTree,
  detachPageReferences: async (uid, collectionName, ids) => {
    deletionOperations.push({ type: "detach", uid, collectionName, ids: [...ids] });
  },
  deletePageDocuments: async (uid, ids) => {
    deletionOperations.push({ type: "delete-pages", uid, ids: [...ids] });
  },
});
assert.deepEqual(new Set(deletedPageIds), new Set(["root", "child", "grandchild", "sibling"]));
assert.deepEqual(deletionOperations.map((operation) => operation.type), [...PAGE_REFERENCE_COLLECTIONS.map(() => "detach"), "delete-pages"]);
assert.deepEqual(deletionOperations.map((operation) => operation.collectionName).filter(Boolean), [...PAGE_REFERENCE_COLLECTIONS]);
assert.ok(deletionOperations.slice(0, PAGE_REFERENCE_COLLECTIONS.length).every((operation) => operation.uid === "test-user"));
assert.ok(deletionOperations.slice(0, PAGE_REFERENCE_COLLECTIONS.length).every((operation) => JSON.stringify(operation.ids) === JSON.stringify(deletedPageIds)));
assert.deepEqual(deletionOperations.at(-1).ids, deletedPageIds);
assert.ok(deletionOperations.every((operation) => operation.type !== "delete-records"));

await assert.rejects(
  () => deletePageWorkspace({ uid: "", pageId: "root", pages: trashedPageTree, detachPageReferences: async () => {}, deletePageDocuments: async () => {} }),
  /uid and pageId are required/
);


const partialDeletionOperations = [];
await assert.rejects(
  () => deletePageWorkspace({
    uid: "test-user",
    pageId: "root",
    pages: trashedPageTree,
    detachPageReferences: async (uid, collectionName, ids) => {
      partialDeletionOperations.push({ type: "detach", collectionName, ids: [...ids] });
      if (collectionName === "habits") throw new Error("simulated association cleanup failure");
    },
    deletePageDocuments: async (uid, ids) => {
      partialDeletionOperations.push({ type: "delete-pages", ids: [...ids] });
    },
  }),
  /simulated association cleanup failure/
);
assert.equal(partialDeletionOperations.some((operation) => operation.type === "delete-pages"), false);

console.log("Page deletion data-preservation contract tests passed.");

// Ambiguous success, double-submit, and a second deliberate identical save.
{
  const { createActivityWriter } = await import("../src/application/activityAttempt.js");
  let issued = 0;
  const ids = [];
  const write = createActivityWriter(() => ++issued, async (_uid, id) => {
    ids.push(id);
    if (ids.length === 1) throw new Error("lost acknowledgement");
  });
  const entry = { type: "task", title: "Read" };
  await assert.rejects(write("owner", entry), /lost acknowledgement/);
  await Promise.all([write("owner", entry), write("owner", entry)]);
  await write("owner", entry);
  assert.deepEqual(ids, [1, 1, 2]);
}

{
  const { createActivityWriter } = await import("../src/application/activityAttempt.js");
  let issued = 0;
  const write = createActivityWriter(() => ++issued, async () => { throw new Error("offline"); });
  const draft = { type: "measurement", value: 65.5, unit: "kg" };
  await assert.rejects(write("a", draft));
  await assert.rejects(write("a", draft));
  assert.equal(issued, 1);
  await assert.rejects(write("b", draft));
  await assert.rejects(write("b", { ...draft, value: 66 }));
  assert.equal(issued, 3);
  assert.equal(draft.value, 65.5);
}
