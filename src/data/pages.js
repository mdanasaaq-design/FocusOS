import { addDoc, collection, doc, getDoc, getDocs, getDocsFromServer, limit, onSnapshot, query, serverTimestamp, runTransaction, updateDoc, where, writeBatch } from "firebase/firestore";
import { normalizeActivity } from "./capabilityActivity.js";
import { normalizeFieldValues } from "./nodeValidation.js";
import { documentBytes } from "./backupCodec.js";
import { isValidDateKey } from "../lib/dates.js";
import { db } from "../lib/firebase";
import { collectPageSubtreeIds, getExpiredTrashPlan } from "../domain/pageLifecycle";
import { deletePageWorkspace } from "../application/pageLifecycle";
import { normalizeToolViewPlacements } from "../tools/registry.js";
import { reparentPageInTree } from "../domain/pageTree.js";

const pagesPath = (uid, ...segments) => ["users", uid, "pages", ...segments];

export const EMPTY_PAGE_CONFIG = {
  fields: [],
  capabilities: [],
  showChildren: false,
  showInNavigation: false,
  navigationPromotedByDashboard: false,
  navigationOrder: 0,
  showOnDashboard: false,
  dashboardOrder: 0,
  collapsedByDefault: false,
  dashboardWidgets: [],
  trackers: [],
  toolViews: [],
};

export function normalizePageConfig(config = {}) {
  return {
    fields: Array.isArray(config.fields) ? config.fields : [],
    capabilities: Array.isArray(config.capabilities) ? config.capabilities : [],
    showChildren: config.showChildren === true,
    showInNavigation: config.showInNavigation === true || config.showOnDashboard === true,
    navigationPromotedByDashboard: config.navigationPromotedByDashboard === true,
    navigationOrder: Number.isFinite(config.navigationOrder) ? Math.max(0, config.navigationOrder) : 0,
    showOnDashboard: config.showOnDashboard === true,
    dashboardOrder: Number.isFinite(config.dashboardOrder) ? Math.max(0, config.dashboardOrder) : 0,
    collapsedByDefault: config.collapsedByDefault === true,
    dashboardWidgets: Array.isArray(config.dashboardWidgets) ? config.dashboardWidgets : [],
    trackers: Array.isArray(config.trackers) ? config.trackers.map((tracker, index) => ({ id: tracker.id || `tracker-${index + 1}`, name: String(tracker.name || `Tracker ${index + 1}`), type: tracker.type || "number", unit: String(tracker.unit || ""), target: tracker.target ?? "", color: tracker.color || "#428475" })) : [],
    capabilityConfig: config.capabilityConfig && typeof config.capabilityConfig === "object" && !Array.isArray(config.capabilityConfig) ? config.capabilityConfig : {},
    toolViews: normalizeToolViewPlacements(config.toolViews),
  };
}

export async function addPage(uid, { name, description = "", icon = "◆", color = "#428475", parentId = null, pageId = null } = {}) {
  const trimmed = String(name || "").trim();
  if (!uid) throw new Error("uid is required.");
  if (!trimmed) throw new Error("Page name is required.");
  if (parentId) {
    const parentSnapshot = await getDoc(doc(db, ...pagesPath(uid, parentId)));
    if (!parentSnapshot.exists()) throw new Error("addPage: parent Page does not exist.");
    const parent = parentSnapshot.data();
    if (parent.archived || parent.trashedAt) throw new Error("addPage: cannot create a child under an archived or trashed Page.");
  }
  const pageData = {
    name: trimmed,
    description: String(description || "").trim(),
    icon: String(icon || "◆").slice(0, 4),
    color: /^#[0-9A-Fa-f]{6}$/.test(color) ? color : "#428475",
    parentId: parentId || null,
    archived: false,
    trashedAt: null,
    config: { ...EMPTY_PAGE_CONFIG, capabilityConfig: {} },
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  if (pageId) {
    if (typeof pageId !== "string" || !/^[A-Za-z0-9_-]{1,128}$/.test(pageId)) {
      throw new Error("addPage: pageId must be a valid Firestore document ID.");
    }
    const pageRef = doc(db, ...pagesPath(uid, pageId));
    await runTransaction(db, async (transaction) => {
      const existing = await transaction.get(pageRef);
      if (!existing.exists()) transaction.set(pageRef, pageData);
    });
    return pageRef;
  }
  return addDoc(collection(db, ...pagesPath(uid)), pageData);
}

/** Move a Page by changing only its parentId. Descendants and records are untouched. */
export async function reparentPage(uid, pageId, newParentId = null) {
  if (!uid || !pageId) throw new Error("uid and pageId are required.");
  const snapshot = await getDocs(collection(db, ...pagesPath(uid)));
  const pages = snapshot.docs.map((item) => ({ ...item.data(), id: item.id }));
  const updatedTree = reparentPageInTree(pages, pageId, newParentId);
  const movedPage = updatedTree.find((item) => item.id === pageId);
  const currentPage = pages.find((item) => item.id === pageId);
  if ((currentPage.parentId || null) === movedPage.parentId) return;
  await updateDoc(doc(db, ...pagesPath(uid, pageId)), {
    parentId: movedPage.parentId,
    updatedAt: serverTimestamp(),
  });
}
export function pageEditorData(page) {
  return {
    name: page?.name || "", description: page?.description || "",
    icon: page?.icon || "home", color: page?.color || "#428475",
    config: normalizePageConfig(page?.config),
  };
}

export async function updatePage(uid, pageId, data = {}, baseline) {
  if (Object.prototype.hasOwnProperty.call(data, "parentId")) {
    throw new Error("updatePage: parentId changes must use reparentPage().");
  }
  const patch = { ...data, updatedAt: serverTimestamp() };
  if (patch.config) patch.config = normalizePageConfig(patch.config);
  const ref = doc(db, ...pagesPath(uid, pageId));
  if (!baseline) return updateDoc(ref, patch);
  return runTransaction(db, async tx => {
    const page = (await tx.get(ref)).data();
    if (!page || page.trashedAt || page.archived) throw new Error("This Page is unavailable.");
    if (!sameData(pageEditorData(page), baseline)) {
      throw new Error("Page configuration changed elsewhere. Copy your draft before reloading.");
    }
    tx.update(ref, patch);
  });
}

export async function archivePage(uid, pageId, archived = true) {
  if (!uid || !pageId || typeof archived !== "boolean") throw new Error("Invalid Page archive request.");
  const snapshot = await getDocsFromServer(collection(db, ...pagesPath(uid)));
  const pages = snapshot.docs.map(row => ({ ...row.data(), id: row.id }));
  const byId = new Map(pages.map(page => [page.id, page]));
  const root = byId.get(pageId);
  if (!root || root.trashedAt) throw new Error("Page is missing or in Trash.");
  if (!archived && !root.archived) return;
  if (byId.get(root.parentId)?.archived) throw new Error("Restore the parent Page first.");
  const ids = collectPageSubtreeIds(pages, pageId);
  // Each independent archive retains its own identity. A legacy archive
  // without provenance can safely restore only the selected Page.
  const action = root.archiveActionId || crypto.randomUUID();
  const rootRef = doc(db, ...pagesPath(uid, pageId));
  if (!archived) ids.reverse();
  for (let i = 0; i < ids.length; i += 100) {
    const chunk = ids.slice(i, i + 100);
    await runTransaction(db, async tx => {
      const current = (await tx.get(rootRef)).data();
      if (!current || current.trashedAt || current.parentId !== root.parentId ||
          (current.archiveActionId ?? null) !== ((i > 0 && archived) ? action : root.archiveActionId ?? null) ||
          Boolean(current.archived) !== (i > 0 && archived ? true : Boolean(root.archived))) {
        throw new Error("Page changed during archive. Refresh and retry.");
      }
      if (root.parentId && (await tx.get(doc(db, ...pagesPath(uid, root.parentId)))).data()?.archived) {
        throw new Error("Restore the parent Page first.");
      }
      const rows = await Promise.all(chunk.map(id => tx.get(doc(db, ...pagesPath(uid, id)))));
      for (const row of rows) {
        const page = row.data();
        if (!page || page.trashedAt) continue;
        if (page.parentId !== byId.get(row.id).parentId) throw new Error("Page moved. Refresh and retry.");
        if (archived ? page.archived && row.id !== pageId
          : !page.archived || (row.id !== pageId && page.archiveActionId !== action)) continue;
        tx.update(row.ref, { archived, archiveActionId: archived ? action : null, updatedAt: serverTimestamp() });
      }
    });
  }
}

function sameTrashAction(root, page) {
  if (!root.trashedAt || !page.trashedAt) return false;
  if (root.trashActionId || page.trashActionId) return root.trashActionId === page.trashActionId;
  // Legacy batches stored only a shared Firestore timestamp.
  return root.trashedAt.isEqual?.(page.trashedAt) ??
    (root.trashedAt === page.trashedAt || (root.trashedAt.toMillis?.() != null &&
      root.trashedAt.toMillis() === page.trashedAt.toMillis?.()));
}

async function changeTrash(uid, pageId, restore) {
  if (!uid || !pageId) throw new Error("uid and pageId are required.");
  const snapshot = await getDocsFromServer(collection(db, ...pagesPath(uid)));
  const pages = snapshot.docs.map(item => ({ ...item.data(), id: item.id }));
  const ids = collectPageSubtreeIds(pages, pageId);
  const root = pages.find(page => page.id === pageId);
  if (restore && !root.trashedAt) return;
  if (restore && pages.find(page => page.id === root.parentId)?.trashedAt) {
    throw new Error("Restore the parent Page first.");
  }
  if (!restore && root.trashedAt && !root.trashActionId) return;
  const action = root.trashActionId || crypto.randomUUID();
  // Keep the root available for retry until the last restore chunk.
  if (restore) ids.reverse();
  const rootRef = doc(db, ...pagesPath(uid, pageId));
  for (let i = 0; i < ids.length; i += 100) {
    const chunk = ids.slice(i, i + 100);
    await runTransaction(db, async tx => {
      const rootNow = (await tx.get(rootRef)).data();
      if (!rootNow || (restore ? !sameTrashAction(root, rootNow)
        : (rootNow.trashedAt ? rootNow.trashActionId !== action : i > 0))) {
        throw new Error("The Page changed during this action. Refresh and retry.");
      }
      const children = await Promise.all(chunk.map(id => tx.get(doc(db, ...pagesPath(uid, id)))));
      for (const child of children) {
        const data = child.data();
        if (!data) continue;
        if (restore) {
          if (!sameTrashAction(root, data)) continue;
          tx.update(child.ref, {
            archived: data.archivedBeforeTrash === true, trashedAt: null,
            trashActionId: null, archivedBeforeTrash: null, updatedAt: serverTimestamp(),
          });
        } else if (!data.trashedAt) {
          tx.update(child.ref, {
            archivedBeforeTrash: data.archived === true, archived: true,
            trashActionId: action, trashedAt: serverTimestamp(), updatedAt: serverTimestamp(),
          });
        }
      }
    });
  }
}

export const trashPage = (uid, pageId) => changeTrash(uid, pageId, false);
export const restorePage = (uid, pageId) => changeTrash(uid, pageId, true);

export function trashExpiresAt(page) {
  const raw = page?.trashedAt;
  const date = raw?.toDate ? raw.toDate() : raw ? new Date(raw) : null;
  if (!date || Number.isNaN(date.getTime())) return null;
  return new Date(date.getTime() + 30 * 24 * 60 * 60 * 1000);
}

// A Page is workspace structure, not the owner of the records displayed
// inside it. When the Page (or its subtree) is permanently removed, detach
// Page references from Nodes and activity records but preserve those records
// and all Node subcollections/history.
async function detachPageReferences(uid, collectionName, pageIds, batchFactory) {
  for (let i = 0; i < pageIds.length; i += 10) {
    const ids = pageIds.slice(i, i + 10);
    const source = collection(db, "users", uid, collectionName);
    const [primarySnapshot, associatedSnapshot] = await Promise.all([
      getDocsFromServer(query(source, where("pageId", "in", ids))),
      getDocsFromServer(query(source, where("pageIds", "array-contains-any", ids))),
    ]);
    const records = new Map();
    [...primarySnapshot.docs, ...associatedSnapshot.docs].forEach((item) => records.set(item.id, item));
    const matched = [...records.values()];
    if (!matched.length) continue;

    for (let j = 0; j < matched.length; j += 400) {
      const batch = batchFactory();
      matched.slice(j, j + 400).forEach((item) => {
        const data = item.data();
        const existingPageIds = Array.isArray(data.pageIds) ? data.pageIds : [];
        const remainingPageIds = existingPageIds.filter((id) => !ids.includes(id));
        const patch = {};
        if (ids.includes(data.pageId) || (!data.pageId && remainingPageIds.length)) patch.pageId = remainingPageIds[0] || null;
        if (Array.isArray(data.pageIds) || (collectionName === "activity" && ids.includes(data.pageId))) patch.pageIds = remainingPageIds;
        if (collectionName === "nodes") patch.updatedAt = serverTimestamp();
        batch.update(item.ref, patch);
      });
      await batch.commit();
    }
  }
}

async function deletePageDocuments(uid, pageIds, batchFactory, chunkSize) {
  for (let i = 0; i < pageIds.length; i += chunkSize) {
    // Firestore does not cascade deletes. Drain only Page-owned daily values.
    for (const id of pageIds.slice(i, i + chunkSize)) {
      const days = collection(db, ...pagesPath(uid, id, "values"));
      while (true) {
        const snapshot = await getDocsFromServer(query(days, limit(100)));
        if (snapshot.empty) break;
        const cleanup = batchFactory();
        for (const entry of snapshot.docs) cleanup.delete(entry.ref);
        await cleanup.commit();
        if (snapshot.size < 100) break;
      }
    }
    const batch = batchFactory();
    pageIds.slice(i, i + chunkSize).forEach((id) => {
      batch.delete(doc(db, ...pagesPath(uid, id)));
    });
    await batch.commit();
  }
}

// batchFactory and chunkSize are optional failure-injection seams for emulator tests. Normal
// callers omit it and use Firestore's real writeBatch implementation.
export async function permanentlyDeletePage(uid, pageId, { batchFactory = () => writeBatch(db), chunkSize = 400 } = {}) {
  if (!uid || !pageId) throw new Error("uid and pageId are required.");
  if (!Number.isInteger(chunkSize) || chunkSize < 1 || chunkSize > 400) throw new Error("Invalid deletion batch size.");
  const pagesSnapshot = await getDocsFromServer(collection(db, ...pagesPath(uid)));
  const allPages = pagesSnapshot.docs.map((item) => ({ ...item.data(), id: item.id }));
  await deletePageWorkspace({
    uid,
    pageId,
    pages: allPages,
    detachPageReferences: (ownerId, collectionName, pageIds) => detachPageReferences(ownerId, collectionName, pageIds, batchFactory),
    // collectPageSubtreeIds visits parents before children. Reversing keeps
    // every surviving branch reachable by the same root after partial failure.
    deletePageDocuments: (ownerId, pageIds) => deletePageDocuments(ownerId, [...pageIds].reverse(), batchFactory, chunkSize),
  });
}

export async function purgeExpiredTrash(uid, pages = null) {
  if (!uid) return 0;
  const source = Array.isArray(pages) ? pages : (await getDocs(collection(db, ...pagesPath(uid)))).docs.map((item) => ({ ...item.data(), id: item.id }));
  const plan = getExpiredTrashPlan(source, Date.now());
  const expiredRoots = new Set(plan.rootIds);
  for (const page of source) {
    if (expiredRoots.has(page.id)) await permanentlyDeletePage(uid, page.id);
  }
  // Return the number of expired Page documents, not only the number of roots.
  return plan.expiredIds.length;
}

export function subscribePages(uid, cb, { includeArchived = false, onError } = {}) {
  if (!uid) return () => {};
  return onSnapshot(collection(db, ...pagesPath(uid)), (snap) => {
    let pages = snap.docs.map((item) => ({ ...item.data(), id: item.id }));
    if (!includeArchived) pages = pages.filter((page) => !page.archived && !page.trashedAt);
    pages.sort((a, b) => (a.config?.navigationOrder ?? 0) - (b.config?.navigationOrder ?? 0) || a.name.localeCompare(b.name));
    cb(pages);
  }, onError);
}

export function subscribePage(uid, pageId, cb, onError) {
  if (!uid || !pageId) return () => {};
  return onSnapshot(doc(db, ...pagesPath(uid, pageId)), (snap) => {
    cb(snap.exists() ? { ...snap.data(), id: snap.id } : null);
  }, onError);
}

function dailyRef(uid, pageId, dateKey) {
  if (!isValidDateKey(dateKey)) throw new Error("Invalid Page date.");
  return doc(db, ...pagesPath(uid, pageId, "values", dateKey));
}

export function subscribePageDay(uid, pageId, dateKey, legacyValues, cb, onError) {
  return onSnapshot(dailyRef(uid, pageId, dateKey), { includeMetadataChanges: true }, snapshot => {
    // An empty local cache cannot establish that only the embedded day exists.
    if (snapshot.metadata.fromCache) return;
    cb(snapshot.exists() ? snapshot.data().values : legacyValues?.[dateKey] ?? {});
  }, onError);
}

// Compare persisted maps without depending on Firestore's field ordering.
export function sameData(a, b) {
  if (Object.is(a, b)) return true;
  if (!a || !b || typeof a !== "object" || typeof b !== "object" || Array.isArray(a) !== Array.isArray(b)) return false;
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length && keys.every(k => Object.hasOwn(b, k) && sameData(a[k], b[k]));
}

export async function savePageFields(uid, { pageId, attemptId, date, fields, baseline, values, fromDay }) {
  if (!uid || !pageId || !attemptId || !isValidDateKey(date)) throw new Error("Invalid Page save.");
  const ref = doc(db, ...pagesPath(uid, pageId));
  const event = doc(db, "users", uid, "activity", attemptId);
  const normalized = normalizeFieldValues(fields, values);
  return runTransaction(db, async tx => {
    const existing = (await tx.get(event)).data();
    if (existing) {
      if (existing.pageId !== pageId || existing.type !== "field_snapshot") throw new Error("Page save ID in use.");
      return;
    }
    const page = (await tx.get(ref)).data();
    if (!page || page.trashedAt || page.archived) throw new Error("This Page is unavailable.");
    let current = page.fieldValues;
    if (fromDay && current == null) {
      const day = await tx.get(dailyRef(uid, pageId, date));
      current = day.exists() ? day.data().values : page.values?.[date] ?? {};
    }
    if (!sameData(page.config?.fields ?? [], fields) || !sameData(current, baseline)) {
      throw new Error("Page fields changed elsewhere. Copy your edits before discarding this draft.");
    }
    const fieldValues = { ...current, ...normalized };
    const activity = normalizeActivity({
      pageId, capability: "page", type: "field_snapshot", title: "Page fields saved",
      date, status: "completed", metadata: { values: normalized },
    });
    tx.update(ref, { fieldValues, updatedAt: serverTimestamp() });
    tx.set(event, { ...activity, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
  });
}

export async function setPageValues(uid, pageId, dateKey, values) {
  const ref = doc(db, ...pagesPath(uid, pageId));
  const day = dailyRef(uid, pageId, dateKey);
  if (!values || typeof values !== "object" || Array.isArray(values)) throw new Error("Invalid Page values.");
  documentBytes(uid, ["pages", pageId, "values", dateKey], { values });
  return runTransaction(db, async tx => {
    const snapshot = await tx.get(ref);
    if (!snapshot.exists() || snapshot.data().trashedAt) throw new Error("Page is missing or in Trash.");
    tx.set(day, { values });
  });
}
