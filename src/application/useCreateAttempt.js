import { useState } from "react";
import { createActivityWriter } from "./activityAttempt.js";

// One mounted form owns an operation ID until success or a change in input.
// A retry after an uncertain response reuses the original Firestore path.
export function useCreateAttempt(create, key) {
  const [write] = useState(() => createActivityWriter(
    () => crypto.randomUUID(),
    (uid, id, payload) => create(uid, { ...payload, [key]: id }),
  ));
  return write;
}
