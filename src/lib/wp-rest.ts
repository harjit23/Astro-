// src/lib/wp-rest.ts
const base = import.meta.env.WORDPRESS_BASE;
if (!base) {
  throw new Error("WORDPRESS_BASE missing. Add it to .env, e.g. WORDPRESS_BASE=https://flybitlux.com");
}
const API = base.replace(/\/$/, "") + "/wp-json/wp/v2";

/** Fetch all pages with pagination (used to build static routes) */
export async function getAllPagesREST() {
  const perPage = 100;
  let page = 1;
  const all: any[] = [];
  // loop until empty page
  while (true) {
    const res = await fetch(`${API}/pages?per_page=${perPage}&page=${page}`);
    if (!res.ok) break;
    const chunk = await res.json();
    if (!Array.isArray(chunk) || chunk.length === 0) break;
    all.push(...chunk);
    if (chunk.length < perPage) break;
    page++;
  }
  return all;
}

/** Fetch a page by slug (returns first match or null) */
export async function getPageBySlugREST(slug: string) {
  const res = await fetch(`${API}/pages?slug=${encodeURIComponent(slug)}`);
  if (!res.ok) return null;
  const data = await res.json();
  return Array.isArray(data) ? data[0] ?? null : null;
}

/** Fetch a page by WP permalink path (falls back to HOME_SLUG for "/") */
export async function getPageByUriREST(uri: string) {
  const clean = (uri || "/").replace(/^\/|\/$/g, "");
  if (!clean) {
    const homeSlug = import.meta.env.HOME_SLUG || "home"; // set in .env if different
    return getPageBySlugREST(homeSlug);
  }
  const parts = clean.split("/").filter(Boolean);
  const slug = parts[parts.length - 1] || "";
  return getPageBySlugREST(slug);
}
