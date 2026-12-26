// "B.Tech", "BTech" and "b tech" are one stream. "C" and "C++" stay two subjects.
const looseKey = (value) => value.toLowerCase().replace(/[\s.\-_]+/g, '');

/** Reuses a spelling that is already in use, so the dropdowns never list one thing twice. */
export async function matchSpelling(Model, filter, values, fields) {
  const matched = { ...values };
  await Promise.all(
    fields.map(async (field) => {
      const used = await Model.distinct(field, filter);
      if (used.includes(values[field])) return;
      const key = looseKey(values[field]);
      matched[field] = used.find((value) => looseKey(value) === key) ?? values[field];
    }),
  );
  return matched;
}
