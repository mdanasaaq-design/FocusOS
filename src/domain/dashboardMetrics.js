/** Return legacy rows that do not already have an additive activity import. */
export function getUnmigratedLegacyRecords(legacyRecords, activityRecords, sourceCollection) {
  if (!Array.isArray(legacyRecords)) return [];
  const importedSourceIds = new Set(
    (Array.isArray(activityRecords) ? activityRecords : [])
      .filter((record) => record?.metadata?.migratedFrom === sourceCollection)
      .map((record) => record.metadata?.sourceId)
      .filter((sourceId) => sourceId !== null && sourceId !== undefined && String(sourceId).length > 0)
      .map(String)
  );
  return legacyRecords.filter((record) => !importedSourceIds.has(String(record?.id ?? "")));
}
