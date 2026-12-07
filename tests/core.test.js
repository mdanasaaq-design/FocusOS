import assert from "node:assert/strict";
import { normalizePreferences } from "../src/lib/preferences.js";
import { todayKey, getMonthGrid, getWeekdayLabels } from "../src/lib/dates.js";
import { collectPageSubtreeIds } from "../src/domain/pageLifecycle.js";
import { occursOnDateKey, nextOccurrence, matchesCalendarFilters } from "../src/lib/reminders.js";
import { deletePageWorkspace, PAGE_REFERENCE_COLLECTIONS } from "../src/application/pageLifecycle.js";
import { reparentPageInTree, validatePageReparent } from "../src/domain/pageTree.js";
import { normalizeCapabilityKeys } from "../src/modules/capabilities.js";

assert.deepEqual(normalizeCapabilityKeys(["tasks", null, "", "focus", "tasks", 4, " custom:abc "]), ["tasks", "focus", "custom:abc"]);
assert.deepEqual(normalizeCapabilityKeys({ capabilities: ["tasks"] }), []);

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
assert.equal(occursOnDateKey(monthlyReminder, "2026-02-28"), false, "monthly reminders anchored on the 31st skip shorter months");
assert.equal(occursOnDateKey(monthlyReminder, "2026-03-31"), true);
assert.equal(occursOnDateKey(yearlyReminder, "2028-02-29"), true);
assert.equal(occursOnDateKey(yearlyReminder, "2027-02-28"), false, "yearly leap-day reminders only occur on the anchor month/day");
const nextLeapOccurrence = nextOccurrence(yearlyReminder, new Date("2025-03-01T12:00:00.000Z"));
assert.equal(nextLeapOccurrence?.toISOString().slice(0, 10), "2028-02-29", "yearly leap-day reminders must search far enough to find the next leap year");
assert.equal(occursOnDateKey(oneTimeReminder, "2026-03-10"), true);
assert.equal(occursOnDateKey(oneTimeReminder, "2026-03-11"), false);
assert.equal(occursOnDateKey(dailyReminder, "not-a-date"), false);
assert.equal(nextOccurrence(null), null, "missing reminder data must not throw");
assert.equal(nextOccurrence({ date: "2026-02-30", repeat: "daily" }), null, "invalid anchor dates must fail safely");
assert.equal(nextOccurrence({ date: "not-a-date", repeat: "weekly" }), null, "malformed anchor dates must fail safely");
assert.equal(nextOccurrence(dailyReminder, new Date("invalid")), null, "invalid reference dates must fail safely");

const filteredEvent = { id: "event-1", pageId: "page-1", nodeId: "node-1" };
assert.equal(matchesCalendarFilters(filteredEvent), true, "no filters include the event");
assert.equal(matchesCalendarFilters(filteredEvent, { pageId: "page-1" }), true);
assert.equal(matchesCalendarFilters(filteredEvent, { nodeId: "node-1" }), true);
assert.equal(matchesCalendarFilters(filteredEvent, { pageId: "page-2" }), false);
assert.equal(matchesCalendarFilters(filteredEvent, { nodeId: "node-2" }), false);
assert.equal(matchesCalendarFilters(filteredEvent, { pageId: "page-1", nodeId: "node-2" }), false, "Page and Node filters combine without changing source records");
assert.equal(matchesCalendarFilters({ id: "general" }, { pageId: "all", nodeId: "node-1" }), false, "unlinked records are excluded from a specific Node filter");
const multiPageTask = { id: "task-multi-page", pageId: "page-1", pageIds: ["page-1", "page-2"], nodeId: "node-1" };
assert.equal(matchesCalendarFilters(multiPageTask, { pageId: "page-2" }), true, "Calendar deadlines must match every associated Page, not only the primary Page");
assert.equal(matchesCalendarFilters(multiPageTask, { pageId: "page-3" }), false);
assert.equal(matchesCalendarFilters(multiPageTask, { pageId: "page-2", nodeId: "node-2" }), false, "Page and Node constraints still combine with AND semantics");

const previousTimeZone = process.env.TZ;
process.env.TZ = "America/New_York";
try {
  const springOccurrence = nextOccurrence({ date: "2026-03-01", repeat: "weekly" }, new Date(2026, 2, 7, 12));
  assert.equal(todayKey(springOccurrence, "America/New_York"), "2026-03-08");
  assert.equal(springOccurrence.getHours(), 0, "spring DST recurrence should remain at local midnight");
  const autumnOccurrence = nextOccurrence({ date: "2026-10-25", repeat: "weekly" }, new Date(2026, 9, 31, 12));
  assert.equal(todayKey(autumnOccurrence, "America/New_York"), "2026-11-01");
  assert.equal(autumnOccurrence.getHours(), 0, "autumn DST recurrence should remain at local midnight");
} finally {
  if (previousTimeZone === undefined) delete process.env.TZ;
  else process.env.TZ = previousTimeZone;
}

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
