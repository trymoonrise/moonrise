/**
 * Fetch the latest moonrise-template tree from GitHub for fill-in generation.
 * Env: WEBSITE_TEMPLATE_GITHUB_REPO / _REF / _TTL_MS, GITHUB_TOKEN.
 */
"use strict";

const DEFAULT_REPO = "trymoonrise/moonrise-template";
const DEFAULT_REF = "main";
const DEFAULT_TTL_MS = 60 * 1000;

const TEXT_EXT = /\.(html?|css|js|mjs|json|svg|txt|md|webmanifest|map)$/i;
const BIN_EXT = /\.(png|jpe?g|gif|webp|ico|woff2?)$/i;

/** Paths required for a publishable brochure site. */
const TEMPLATE_PATHS = [
  "index.html",
  "privacy.html",
  "terms.html",
  "404.html",
  "robots.txt",
  "sitemap.xml",
  "llms.txt",
  "site.webmanifest",
  "_headers",
  "_redirects",
  "css/tokens.css",
  "css/base.css",
  "css/header.css",
  "css/hero.css",
  "css/drawer.css",
  "css/browse.css",
  "css/gallery.css",
  "css/reviews.css",
  "css/visit.css",
  "css/faq.css",
  "css/footer.css",
  "css/site.css",
  "js/main.js",
  "js/motion.js",
  "js/overlays.js",
  "js/errors.js",
  "js/services-data.js",
  "js/site-data.js",
  "js/site-bind.js",
  "js/drawer.js",
  "js/menu.js",
  "js/faq.js",
  "js/visit.js",
  "js/carousel.js",
  "js/reveal.js",
  "js/nav-entry.js",
  "assets/favicon.svg",
  "assets/og.jpg",
  "assets/gallery-hero.jpg",
  "assets/hero-barber-800.jpg",
  "assets/hero-barber-1200.jpg",
  "assets/hero-barber-1600.jpg",
  "assets/apple-touch-icon.png",
  "assets/services/haircut.jpg",
  "assets/services/fade.jpg",
  "assets/services/beard.jpg",
  "assets/services/shave.jpg",
  "assets/services/kids.jpg",
  "assets/services/styling.jpg",
  "assets/fonts/plus-jakarta-sans-latin-400-normal.woff2",
  "assets/fonts/plus-jakarta-sans-latin-600-normal.woff2",
  "assets/fonts/plus-jakarta-sans-latin-700-normal.woff2",
  "assets/fonts/OFL.txt",
];

let treeCache = {
  files: null,
  fetchedAt: 0,
  repo: "",
  ref: "",
};

function templateConfig() {
  return {
    repo: String(process.env.WEBSITE_TEMPLATE_GITHUB_REPO || DEFAULT_REPO).trim(),
    ref: String(process.env.WEBSITE_TEMPLATE_GITHUB_REF || DEFAULT_REF).trim(),
    token: String(process.env.GITHUB_TOKEN || process.env.GH_TOKEN || "").trim(),
    ttlMs: Math.max(15_000, Number(process.env.WEBSITE_TEMPLATE_GITHUB_TTL_MS || DEFAULT_TTL_MS)),
  };
}

function rawGithubUrl(relativePath) {
  const { repo, ref } = templateConfig();
  const encoded = String(relativePath || "")
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");
  return `https://raw.githubusercontent.com/${repo}/${ref}/${encoded}`;
}

function cacheFresh(fetchedAt, ttlMs) {
  return fetchedAt > 0 && Date.now() - fetchedAt < ttlMs;
}

async function fetchGithubBytes(relativePath) {
  const { token } = templateConfig();
  const headers = {
    "User-Agent": "moonrise-studio-worker",
    Accept: "application/vnd.github.raw",
  };
  if (token) headers.Authorization = "Bearer " + token;
  const res = await fetch(rawGithubUrl(relativePath), {
    headers,
    signal: AbortSignal.timeout(45_000),
  });
  if (!res.ok) {
    throw new Error(`GitHub template fetch ${res.status} for ${relativePath}`);
  }
  const buf = Buffer.from(await res.arrayBuffer());
  return buf;
}

/**
 * @returns {Promise<{ files: Record<string, { content: string, encoding: 'utf8'|'base64', binary?: boolean }>, meta: object }>}
 */
async function fetchWebsiteTemplate({ force = true } = {}) {
  const cfg = templateConfig();
  if (
    !force &&
    treeCache.files &&
    treeCache.repo === cfg.repo &&
    treeCache.ref === cfg.ref &&
    cacheFresh(treeCache.fetchedAt, cfg.ttlMs)
  ) {
    return { files: treeCache.files, meta: getTemplateSourceMeta() };
  }

  const files = {};
  const errors = [];
  await Promise.all(
    TEMPLATE_PATHS.map(async (rel) => {
      try {
        const buf = await fetchGithubBytes(rel);
        if (TEXT_EXT.test(rel)) {
          files[rel] = { content: buf.toString("utf8"), encoding: "utf8", binary: false };
        } else if (BIN_EXT.test(rel)) {
          files[rel] = { content: buf.toString("base64"), encoding: "base64", binary: true };
        } else {
          files[rel] = { content: buf.toString("utf8"), encoding: "utf8", binary: false };
        }
      } catch (e) {
        errors.push(rel + ": " + (e.message || e));
      }
    })
  );

  if (!files["index.html"]) {
    throw new Error(
      "Could not load moonrise-template index.html from GitHub. " + (errors[0] || "")
    );
  }
  if (!files["js/site-data.js"]) {
    throw new Error("moonrise-template is missing js/site-data.js — push the fillable skeleton.");
  }

  treeCache = {
    files,
    fetchedAt: Date.now(),
    repo: cfg.repo,
    ref: cfg.ref,
  };
  return { files, meta: getTemplateSourceMeta(), fetchErrors: errors };
}

function getTemplateSourceMeta() {
  const cfg = templateConfig();
  return {
    repo: cfg.repo,
    ref: cfg.ref,
    treeUrl: `https://github.com/${cfg.repo}/tree/${cfg.ref}`,
    fetchedAt: treeCache.fetchedAt || null,
    fileCount: treeCache.files ? Object.keys(treeCache.files).length : 0,
  };
}

function cloneTemplateFiles(files) {
  const out = {};
  for (const [path, entry] of Object.entries(files || {})) {
    out[path] = {
      content: entry.content,
      encoding: entry.encoding || "utf8",
      binary: !!entry.binary,
    };
  }
  return out;
}

module.exports = {
  templateConfig,
  fetchWebsiteTemplate,
  getTemplateSourceMeta,
  cloneTemplateFiles,
  TEMPLATE_PATHS,
};
