// A mounted form owns one attempt. Retry identical input using its original
// key. A successful save releases the key for the next intentional entry.
export function createActivityWriter(createId, persist) {
  let pending;
  return async (uid, record) => {
    const signature = JSON.stringify([uid, record]);
    if (pending?.promise) {
      if (pending.signature !== signature) throw new Error("Wait for the previous save to finish.");
      return pending.promise;
    }
    if (pending?.signature !== signature) pending = { signature, id: createId(uid) };
    try {
      pending.promise = persist(uid, pending.id, record);
      const result = await pending.promise;
      pending = undefined;
      return result;
    } catch (error) {
      pending.promise = null;
      throw error;
    }
  };
}
