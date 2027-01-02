import { collection, documentId, getDocsFromServer, limit, orderBy, query, runTransaction, startAfter, where } from "firebase/firestore";
import { db } from "../lib/firebase";
import { rebuildNodePaths } from "../domain/nodeTree.js";

// Existing Nodes and their histories stay at their original Firestore paths.
// Validate the entire source before converting any connected tree.
export async function migrateStudyNodes(uid) {
  if (!uid) throw new Error("Sign in before migrating Study items.");
  const source = collection(db, "users", uid, "nodes");
  const rows = [];
  for (;;) {
    const cursor = rows.at(-1);
    const snapshot = await getDocsFromServer(query(source, where("moduleKey", "==", "study"),
      orderBy(documentId()), ...(cursor ? [startAfter(cursor)] : []), limit(100)));
    rows.push(...snapshot.docs);
    if (snapshot.size < 100) break;
  }
  const nodes = rows.map(row => ({ ...row.data(), id: row.id }));
  const paths = rebuildNodePaths(nodes);
  const groups = new Map();
  for (const [i, { id, path }] of paths.entries()) {
    if (Object.hasOwn(nodes[i], "studyOrigin")) throw new Error("Study origin metadata already exists. Review the backup before continuing.");
    const rootId = path[0] ?? id;
    if (!groups.has(rootId)) groups.set(rootId, []);
    groups.get(rootId).push({ row: rows[i], path });
  }
  // Never split a parent and child between namespaces after an interruption.
  if ([...groups.values()].some(tree => tree.length > 400)) {
    throw new Error("A Study tree exceeds the safe transaction size. No changes made. Keep the backup for assisted migration.");
  }
  let count = 0;
  for (const tree of groups.values()) {
    count += await runTransaction(db, async tx => {
      const fresh = await Promise.all(tree.map(item => tx.get(item.row.ref)));
      if (fresh.every(row => row.data()?.moduleKey === "core" && row.data()?.studyOrigin?.moduleKey === "study")) return 0;
      for (const [i, snapshot] of fresh.entries()) {
        const data = snapshot.data();
        const { row, path } = tree[i];
        if (!data || data.moduleKey !== "study" || data.parentId !== row.data().parentId ||
            data.childRevision !== row.data().childRevision || Object.hasOwn(data, "studyOrigin")) {
          throw new Error("This Study tree changed during migration. Refresh and retry.");
        }
        tx.update(row.ref, {
          moduleKey: "core", path,
          studyOrigin: { moduleKey: "study", parentId: data.parentId ?? null, path: data.path ?? null },
        });
      }
      return fresh.length;
    });
  }
  return count;
}
