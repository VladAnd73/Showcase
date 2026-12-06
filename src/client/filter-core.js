// Pure filter logic, shared by the browser script (main.js) and the unit tests.
// Matches come from data tags on each role, never from hard-coded markup.

/**
 * @param {{ id: string, tags: string[] }[]} roles
 * @param {string[] | null} chipTags  tags a chip matches; null = show all
 * @returns {string[]} ids of matching roles, in input order
 */
export function matchRoles(roles, chipTags) {
  if (!chipTags) return roles.map((r) => r.id);
  const wanted = new Set(chipTags.map((t) => t.toLowerCase()));
  return roles.filter((r) => r.tags.some((t) => wanted.has(t.toLowerCase()))).map((r) => r.id);
}

/** Live-region sentence, e.g. "3 of 10 roles use Cypress". */
export function resultLine(matchCount, total, label) {
  return `${matchCount} of ${total} roles use ${label}`;
}
