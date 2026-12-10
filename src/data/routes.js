export const projectUrl = id => `#/projeto/${encodeURIComponent(id)}`;
export function projectIdFromHash(hash) {
  const match = /^#\/projeto\/([a-z0-9-]{1,72})$/i.exec(String(hash||''));
  return match ? match[1].toLowerCase() : null;
}
