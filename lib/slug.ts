import crypto from "node:crypto";

export function createSlug(title: string) {
  const normalized = title
    .trim()
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-");

  if (normalized.length >= 2) {
    return normalized.slice(0, 100);
  }

  return `post-${crypto.randomBytes(4).toString("hex")}`;
}
