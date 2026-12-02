/**
 * Audit + heal filled brochure sites against the moonrise-template contract.
 * Restores missing css/js/pages, strips dead media/links, and cleans broken logo imgs.
 */
"use strict";

const { TEMPLATE_PATHS } = require("./github-site-template");
const { ensureStockMediaInHtml, isDeadMediaUrl } = require("./stock-media");
const { scrubBrokenRelativeHeroSrcset } = require("./template-fill");

const REQUIRED_PAGES = ["index.html", "privacy.html", "terms.html", "404.html"];

const REQUIRED_TEMPLATE_PATHS = TEMPLATE_PATHS.filter((p) => {
  if (REQUIRED_PAGES.includes(p)) return true;
  return /^(css|js)\//i.test(p);
});

const REQUIRED_HTML_HOOKS = [
  { id: "nav-toggle", re: /class=["'][^"']*\bnav-toggle\b/i },
  { id: "mobile-nav", re: /id=["']mobile-nav["']/i },
  { id: "hero-media", re: /data-ms-hero-image|class=["'][^"']*\bhero-media\b/i },
  { id: "main-script", re: /<script\b[^>]*\bsrc=["'][^"']*js\/main\.js["']/i },
];

function normalizePath(p) {
  return String(p || "")
    .replace(/^\.\//, "")
    .replace(/^\//, "")
    .replace(/\\/g, "/");
}

function hasFile(files, path) {
  if (!files || typeof files !== "object") return false;
  const key = normalizePath(path);
  return files[key] != null || files["./" + key] != null;
}

function readFileEntry(files, path) {
  if (!files) return null;
  const key = normalizePath(path);
  return files[key] || files["./" + key] || null;
}

function fileText(entry) {
  if (entry == null) return "";
  if (typeof entry === "string") return entry;
  if (entry.encoding === "base64" || entry.binary) return "";
  return String(entry.content || "");
}

function cloneEntry(entry) {
  if (entry == null) return null;
  if (typeof entry === "string") return entry;
  return {
    content: entry.content,
    encoding: entry.encoding || "utf8",
    binary: !!entry.binary,
  };
}

function setFile(files, path, content, encoding = "utf8") {
  const key = normalizePath(path);
  if (typeof files[key] === "string" || files[key] == null) {
    files[key] = encoding === "utf8" ? String(content) : { content, encoding, binary: encoding === "base64" };
    return;
  }
  files[key] = {
    ...files[key],
    content,
    encoding,
    binary: encoding === "base64",
  };
}

/**
 * Strip dead logo imgs, empty media, bad tel/mailto, and normalize in-page hashes.
 */
function healHtmlDocument(html, { stockMedia, siteData } = {}) {
  let out = String(html || "");
  if (!out.trim()) return out;

  // Drop injected/broken logo images with empty or non-http src.
  out = out.replace(/<img\b([^>]*)>/gi, (full, attrs) => {
    const srcMatch = attrs.match(/\bsrc\s*=\s*(["'])([\s\S]*?)\1/i);
    const src = srcMatch ? String(srcMatch[2] || "").trim() : "";
    const logoish =
      /data-moonrise-logo/i.test(attrs) ||
      /\balt=["'][^"']*\blogo\b/i.test(attrs) ||
      /\bclass=["'][^"']*\blogo\b/i.test(attrs);
    if (!src || src === "#" || /^javascript:/i.test(src)) {
      return logoish || !src ? "" : full;
    }
    // Relative asset left in HTML — keep for ensureStockMedia / preview data URLs,
    // but remove logo injects that point at missing relative paths.
    if (logoish && dataMoonriseInject(attrs) && !/^https?:|^data:/i.test(src)) {
      return "";
    }
    return full;
  });

  out = out.replace(/\bhref=(["'])\.\/#([^"']*)\1/gi, "href=$1#$2$1");
  out = out.replace(/\bhref=(["'])\/#([^"']*)\1/gi, "href=$1#$2$1");
  out = out.replace(/\bhref=(["'])tel:(?:\+)?\1/gi, 'href="#contact"');
  out = out.replace(/\bhref=(["'])mailto:\1/gi, 'href="#contact"');

  // Wordmark home link stays in-page.
  out = out.replace(
    /(<a\b[^>]*\bclass=["'][^"']*\blogo\b[^"']*["'][^>]*\bhref=["'])(?:\.\/|\/)(["'])/gi,
    "$1#$2"
  );

  out = scrubBrokenRelativeHeroSrcset(out);

  if (stockMedia) {
    try {
      out = ensureStockMediaInHtml(out, stockMedia);
    } catch (_) {
      /* keep */
    }
  }

  // If hero still has only relative src and we have siteData hero URL, force it.
  const heroUrl = String(siteData?.hero?.image || "").trim();
  if (heroUrl && /^https?:\/\//i.test(heroUrl) && !isDeadMediaUrl(heroUrl)) {
    out = out.replace(/<img\b([^>]*\bdata-ms-hero-image\b[^>]*)>/i, (full, attrs) => {
      if (/\bsrc\s*=\s*(["'])https?:\/\//i.test(attrs)) return full;
      let next = attrs;
      if (/\bsrc\s*=/i.test(next)) {
        next = next.replace(/\bsrc\s*=\s*(["'])[\s\S]*?\1/i, `src="${heroUrl.replace(/"/g, "&quot;")}"`);
      } else {
        next += ` src="${heroUrl.replace(/"/g, "&quot;")}"`;
      }
      next = next.replace(/\s+srcset\s*=\s*(["'])(?!https?:)[^"']*\1/i, "");
      return `<img${next}>`;
    });
  }

  return out;
}

function dataMoonriseInject(attrs) {
  return /data-moonrise-logo\s*=\s*["']inject["']/i.test(attrs);
}

function auditTemplateSite({ files, html } = {}) {
  const issues = [];
  const map = files && typeof files === "object" ? files : {};
  const doc = String(html || fileText(readFileEntry(map, "index.html")) || "");

  for (const path of REQUIRED_TEMPLATE_PATHS) {
    if (!hasFile(map, path)) issues.push({ code: "missing_file", path });
  }

  for (const hook of REQUIRED_HTML_HOOKS) {
    if (!hook.re.test(doc)) issues.push({ code: "missing_hook", hook: hook.id });
  }

  const imgs = doc.match(/<img\b[^>]*>/gi) || [];
  for (const tag of imgs) {
    const src = (tag.match(/\bsrc\s*=\s*(["'])([\s\S]*?)\1/i) || [])[2];
    const url = String(src || "").trim();
    if (!url || url === "#") {
      issues.push({ code: "empty_img_src" });
      continue;
    }
    if (/^https?:\/\//i.test(url) && isDeadMediaUrl(url)) {
      issues.push({ code: "dead_img", url: url.slice(0, 120) });
    }
  }

  if (/\bhref=["']tel:(?:\+)?["']/i.test(doc)) issues.push({ code: "empty_tel" });
  if (/\bhref=["']mailto:["']/i.test(doc)) issues.push({ code: "empty_mailto" });

  return {
    ok: issues.length === 0,
    issues,
  };
}

/**
 * Restore missing template files and heal HTML / page copies in the file map.
 * @returns {{ files: object, html: string, issues: object[], repairs: string[], ok: boolean }}
 */
function healTemplateSite({ files, html, siteData, stockMedia, templateFiles } = {}) {
  const repairs = [];
  const nextFiles = {};
  for (const [path, entry] of Object.entries(files || {})) {
    nextFiles[normalizePath(path)] = cloneEntry(entry);
  }

  const template = templateFiles && typeof templateFiles === "object" ? templateFiles : null;
  for (const path of REQUIRED_TEMPLATE_PATHS) {
    if (hasFile(nextFiles, path)) continue;
    const fromTemplate = template ? readFileEntry(template, path) : null;
    if (fromTemplate) {
      nextFiles[path] = cloneEntry(fromTemplate);
      repairs.push(`restored ${path}`);
    }
  }

  let nextHtml = String(html || fileText(readFileEntry(nextFiles, "index.html")) || "");
  const before = nextHtml;
  nextHtml = healHtmlDocument(nextHtml, { stockMedia, siteData });
  if (nextHtml !== before) repairs.push("healed index.html media/links");

  setFile(nextFiles, "index.html", nextHtml, "utf8");

  for (const page of ["privacy.html", "terms.html", "404.html"]) {
    if (!hasFile(nextFiles, page)) continue;
    const raw = fileText(readFileEntry(nextFiles, page));
    if (!raw) continue;
    const healed = healHtmlDocument(raw, { stockMedia, siteData });
    if (healed !== raw) {
      setFile(nextFiles, page, healed, "utf8");
      repairs.push(`healed ${page}`);
    }
  }

  // Keep js/site-data.js if present; do not overwrite filled business data from template.
  const audit = auditTemplateSite({ files: nextFiles, html: nextHtml });
  return {
    files: nextFiles,
    html: nextHtml,
    issues: audit.issues,
    repairs,
    ok: audit.ok,
  };
}

module.exports = {
  REQUIRED_TEMPLATE_PATHS,
  REQUIRED_HTML_HOOKS,
  auditTemplateSite,
  healTemplateSite,
  healHtmlDocument,
};
