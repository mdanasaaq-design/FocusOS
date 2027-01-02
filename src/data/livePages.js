import { limit, onSnapshot, query, startAfter } from "firebase/firestore";

// Queries must be ordered by stable document ID. Retain the complete result for
// historical views. Only replace downstream listeners when a boundary moves.
const record = row => ({ ...row.data(), id: row.id });

export function subscribeById(base, onRows, onError, project = record) {
  const size = 100;
  const pages = [];
  function trim(from) {
    for (const page of pages.splice(from)) page.stop();
  }
  function attach(cursor) {
    const index = pages.length;
    const page = { rows: null, end: null };
    pages.push(page);
    const request = query(base, ...(cursor ? [startAfter(cursor)] : []), limit(size));
    page.stop = onSnapshot(request, { includeMetadataChanges: true }, snapshot => {
      if (pages[index] !== page) return;
      // A local cache can be sparse or still include deleted records. Never
      // choose a pagination cursor from a cache-only snapshot.
      if (snapshot.metadata.fromCache) return;
      // Metadata-only confirmation can follow a cached local change. The
      // confirmed snapshot is authoritative even when docChanges() is empty.
      page.rows = snapshot.docs.map(project);
      const next = snapshot.size === size ? snapshot.docs.at(-1) : null;
      if (page.end !== (next?.id ?? null)) {
        page.end = next?.id ?? null;
        trim(index + 1);
        if (next) attach(next);
      }
      if (pages.every(part => part.rows !== null)) onRows(pages.flatMap(part => part.rows));
    }, error => {
      if (pages[index] !== page) return;
      trim(0);
      onError?.(error);
    });
  }
  attach(null);
  return () => trim(0);
}
