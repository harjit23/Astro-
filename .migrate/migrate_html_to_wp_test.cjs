/**
 * migrate_html_to_wp_test.cjs
 * REST-backed migration test (skips media when SKIP_MEDIA=true)
 */

const fs = require("fs");
const path = require("path");
const FormData = require("form-data");
const cheerio = require("cheerio");
require("dotenv").config();

// robust fetch loader
let fetchImpl = null;
if (typeof globalThis.fetch === "function") {
  fetchImpl = globalThis.fetch;
} else {
  try { const cf = require("cross-fetch"); fetchImpl = cf && (cf.default || cf); }
  catch (e1) { try { const nf = require("node-fetch"); fetchImpl = nf && (nf.default || nf); } catch (e2) { fetchImpl = null; } }
}
if (!fetchImpl) { console.error("No fetch available. Run: npm i cross-fetch  (or use Node 18+)."); process.exit(1); }
const fetch = fetchImpl;

const WP_SITE = process.env.WP_SITE;
const WP_USER = process.env.WP_USER;
const WP_APP_PASSWORD = process.env.WP_APP_PASSWORD;
const LOCAL_ROOT = process.env.LOCAL_ROOT || "./flybitlux.com";
const MIGRATE_TEST_COUNT = parseInt(process.env.MIGRATE_TEST_COUNT || "10", 10);
const SKIP_MEDIA = (process.env.SKIP_MEDIA || "false").toLowerCase() === "true";

if (!WP_SITE || !WP_USER || !WP_APP_PASSWORD) {
  console.error("Missing WP_SITE, WP_USER or WP_APP_PASSWORD in .env");
  process.exit(1);
}

function basicAuthHeader(user, pass) {
  return "Basic " + Buffer.from(`${user}:${pass}`).toString("base64");
}

async function walkFiles(dir) {
  const results = [];
  const entries = await fs.promises.readdir(dir, { withFileTypes: true });
  for (const ent of entries) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) {
      const sub = await walkFiles(full);
      results.push(...sub);
    } else if (ent.isFile()) {
      results.push(full);
    }
  }
  return results;
}

async function findUploadsFiles(rootDir) {
  const uploadsDir = path.join(rootDir, "wp-content", "uploads");
  const result = [];
  if (!fs.existsSync(uploadsDir)) return result;
  const allFiles = await walkFiles(uploadsDir);
  const exts = /\.(jpe?g|png|gif|webp|svg|bmp)$/i;
  for (const f of allFiles) if (exts.test(f)) result.push(f);
  return result;
}

async function findPageFiles(rootDir) {
  const results = [];
  const topIndex = path.join(rootDir, "index.html");
  if (fs.existsSync(topIndex)) results.push(topIndex);
  const entries = await fs.promises.readdir(rootDir, { withFileTypes: true });
  for (const ent of entries) {
    if (ent.isDirectory()) {
      const idx = path.join(rootDir, ent.name, "index.html");
      if (fs.existsSync(idx)) results.push(idx);
    }
  }
  return results;
}

async function uploadMedia(filePath) {
  if (SKIP_MEDIA) return null;
  try {
    const FormData = require("form-data");
    const form = new FormData();
    form.append("file", fs.createReadStream(filePath));
    const headers = form.getHeaders();
    headers["Authorization"] = basicAuthHeader(WP_USER, WP_APP_PASSWORD);

    const res = await fetch(WP_SITE.replace(/\/$/, "") + "/wp-json/wp/v2/media", {
      method: "POST",
      headers,
      body: form,
    });

    if (!res.ok) {
      const txt = await res.text();
      console.error(`Media upload failed: ${filePath} — HTTP ${res.status}`);
      console.error("Response snippet:", txt && txt.substring ? txt.substring(0, 1000) : txt);
      return null;
    }
    const j = await res.json();
    return { id: j.id, url: j.source_url };
  } catch (err) {
    console.error("Upload exception for", filePath, err && err.message);
    return null;
  }
}

function buildBlocksFromHtml(html, mediaMap) {
  const $ = cheerio.load(html);
  const blocks = [];
  const h1 = $("h1").first();
  if (h1.length) {
    const subtitle = h1.next("p").first().text() || "";
    blocks.push({ __typename: "Hero", title: h1.text().trim(), subtitle: subtitle.trim() });
  }
  const main = $("main").first();
  const container = main.length ? main : $("body");
  let htmlContent = container.html() || "";
  for (const localPath in mediaMap) htmlContent = htmlContent.split(localPath).join(mediaMap[localPath].url);
  blocks.push({ __typename: "RichText", content: htmlContent });
  return blocks;
}

/* REST-based createOrUpdatePage */
async function createOrUpdatePage(slug, title, blocks) {
  const contentBlock = blocks.find(b => b.__typename && b.__typename.includes("RichText"));
  const contentHtml = contentBlock ? contentBlock.content : "";
  const base = WP_SITE.replace(/\/$/, "");
  const pagesUrl = base + "/wp-json/wp/v2/pages";

  try {
    const qRes = await fetch(`${pagesUrl}?slug=${encodeURIComponent(slug)}`, {
      method: "GET",
      headers: { "Authorization": basicAuthHeader(WP_USER, WP_APP_PASSWORD), "Accept": "application/json" }
    });
    const qJson = await qRes.json();
    if (Array.isArray(qJson) && qJson.length > 0) {
      const existing = qJson[0];
      const updateBody = { title: title, slug: slug, status: "publish", content: contentHtml };
      const updateRes = await fetch(`${pagesUrl}/${existing.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", "Authorization": basicAuthHeader(WP_USER, WP_APP_PASSWORD) },
        body: JSON.stringify(updateBody),
      });
      const updateJson = await updateRes.json();
      return { action: "updated", id: existing.id, response: updateJson };
    } else {
      const createBody = { title: title, slug: slug, status: "publish", content: contentHtml };
      const createRes = await fetch(pagesUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": basicAuthHeader(WP_USER, WP_APP_PASSWORD) },
        body: JSON.stringify(createBody),
      });
      const createJson = await createRes.json();
      return { action: "created", id: createJson.id, response: createJson };
    }
  } catch (err) {
    console.error("REST create/update failed for", slug, err && err.message);
    return { errors: [String(err)] };
  }
}

async function uploadAllMedia(rootDir) {
  const mediaMap = {};
  const uploadFiles = await findUploadsFiles(rootDir);
  if (uploadFiles.length === 0) { console.warn("No uploads found or uploads folder missing:", path.join(rootDir, "wp-content", "uploads")); return mediaMap; }
  for (const fp of uploadFiles) {
    const rel = "/" + path.relative(rootDir, fp).replace(/\\/g, "/");
    try {
      console.log("Uploading:", rel);
      const uploaded = await uploadMedia(fp);
      if (uploaded) { mediaMap[rel] = uploaded; console.log("Uploaded ->", uploaded.url); }
      else { console.warn("Upload returned null for", rel); }
      await new Promise(r => setTimeout(r, 120));
    } catch (err) { console.error("Upload error for", fp, err && err.message); }
  }
  return mediaMap;
}

async function migrateTest() {
  const root = path.resolve(process.cwd(), LOCAL_ROOT);
  console.log("LOCAL_ROOT:", root, "SKIP_MEDIA:", SKIP_MEDIA, "MIGRATE_TEST_COUNT:", MIGRATE_TEST_COUNT);
  let mediaMap = {};
  try { mediaMap = await uploadAllMedia(root); } catch (err) { console.error("Media upload step failed:", err && err.message); }
  const pageFiles = await findPageFiles(root);
  const toProcess = pageFiles.slice(0, MIGRATE_TEST_COUNT);
  console.log(`Found ${pageFiles.length} pages, will process ${toProcess.length} (test)`);
  const results = [];
  for (const f of toProcess) {
    try {
      const slug = path.basename(path.dirname(f)) === "." ? "home" : path.basename(path.dirname(f));
      const html = fs.readFileSync(f, "utf-8");
      const $ = cheerio.load(html);
      const title = ($("title").first().text() || slug).trim();
      const blocks = buildBlocksFromHtml(html, mediaMap);
      console.log(`Creating page: ${slug} (${title}) — blocks: ${blocks.length}`);
      const res = await createOrUpdatePage(slug, title, blocks);
      if (res && res.errors) console.error("REST errors for", slug, JSON.stringify(res.errors, null, 2));
      else console.log("Create/Update response for", slug, JSON.stringify(res && res.response ? res.response : res).substring(0, 300));
      results.push({ slug, title, res });
      await new Promise(r => setTimeout(r, 200));
    } catch (err) {
      console.error("Error migrating file", f, err && err.message);
      results.push({ file: f, error: String(err) });
    }
  }
  const logsDir = path.join(process.cwd(), ".migrate", "logs");
  fs.mkdirSync(logsDir, { recursive: true });
  fs.writeFileSync(path.join(logsDir, "test-log.json"), JSON.stringify(results, null, 2), "utf-8");
  console.log("Test migration complete. Log: .migrate/logs/test-log.json");
}

migrateTest().catch(err => { console.error("Migration test error:", err && err.message); });
