/**
 * One-off heal + republish for a template-fill project.
 * Usage: node worker/scripts/heal-site-publish.js <projectId>
 */
"use strict";

const fs = require("fs");
const path = require("path");

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  const text = fs.readFileSync(filePath, "utf8");
  for (const line of text.split(/\r?\n/)) {
    const m = line.match(/^\s*([^#=]+)=(.*)$/);
    if (!m) continue;
    const key = m[1].trim();
    let val = m[2].trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) process.env[key] = val;
  }
}

loadEnvFile(path.join(__dirname, "..", "..", "accesstokens.env"));
loadEnvFile(path.join(__dirname, "..", ".env"));

const { createClient } = require("@supabase/supabase-js");
const {
  selectStockMedia,
  ensureStockMediaInHtml,
  isDeadMediaUrl,
  DEAD_MEDIA_MARKERS,
} = require("../stock-media");
const { ensureContactFormHtml } = require("../contact-endpoint");
const {
  scrubBrokenRelativeHeroSrcset,
  personalizeLegalHtml,
  buildSiteData,
  applySiteDataToHtml,
} = require("../template-fill");

const projectId = String(process.argv[2] || "").trim();
if (!projectId) {
  console.error("Usage: node worker/scripts/heal-site-publish.js <projectId>");
  process.exit(1);
}

function siteFileContent(raw) {
  if (raw == null) return "";
  if (typeof raw === "string") return raw;
  if (typeof raw === "object" && raw.content != null) return String(raw.content);
  return "";
}

function replaceDeadMediaUrlsInText(text, stockMedia) {
  let out = String(text || "");
  const pool = (stockMedia?.images?._all || []).filter(
    (url) => /^https:\/\//i.test(String(url || "")) && !isDeadMediaUrl(url)
  );
  if (pool.length && Array.isArray(DEAD_MEDIA_MARKERS)) {
    let cursor = 0;
    for (const marker of DEAD_MEDIA_MARKERS) {
      const escaped = String(marker).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const re = new RegExp(`https:\\/\\/[^"'\\s]*${escaped}[^"'\\s]*`, "gi");
      out = out.replace(re, () => {
        const next = pool[cursor % pool.length];
        cursor += 1;
        return next;
      });
    }
  }
  out = out.replace(/href=(["'])tel:(?:\+)?\1/gi, 'href="#contact"');
  out = out.replace(/href=(["'])mailto:\1/gi, 'href="#contact"');
  out = out.replace(/"ctaHref"\s*:\s*"tel:"/g, '"ctaHref":"#contact"');
  return out;
}

function toBase64(text) {
  return Buffer.from(String(text || ""), "utf8").toString("base64");
}

async function main() {
  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_KEY;
  const vercelToken = process.env.VERCEL_TOKEN;
  if (!supabaseUrl || !serviceKey) throw new Error("Missing Supabase credentials");
  if (!vercelToken) throw new Error("Missing VERCEL_TOKEN");

  const supabase = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: project, error } = await supabase
    .from("projects")
    .select(
      "id,user_id,business_name,html,status,vercel_url,vercel_deployment_id,business_context,watermark_enabled"
    )
    .eq("id", projectId)
    .maybeSingle();
  if (error) throw error;
  if (!project) throw new Error("Project not found");

  const ctx =
    project.business_context && typeof project.business_context === "object"
      ? { ...project.business_context }
      : {};
  const siteFiles =
    ctx.siteFiles && typeof ctx.siteFiles === "object" ? { ...ctx.siteFiles } : {};
  const stockMedia = selectStockMedia({
    businessName: project.business_name || ctx.businessName || "",
    category: ctx.category || "",
    description: ctx.description || "",
  });

  const healText = (text) => {
    let out = replaceDeadMediaUrlsInText(text, stockMedia);
    out = ensureStockMediaInHtml(out, stockMedia);
    out = scrubBrokenRelativeHeroSrcset(out);
    return out;
  };

  const siteData = buildSiteData(
    {
      businessName: project.business_name || ctx.businessName,
      category: ctx.category,
      phone: ctx.phone,
      address: ctx.address,
      mapsUrl: ctx.mapsUrl,
      email: ctx.email,
      description: ctx.description,
      imageUrl: ctx.imageUrl,
    },
    {
      lede: ctx.description || "",
      headline: "",
      primaryCta: "Call to Visit",
    },
    stockMedia,
    { photos: [], reviews: [] }
  );

  let indexHtml =
    siteFileContent(siteFiles["index.html"]) || String(project.html || "");
  indexHtml = healText(indexHtml);
  // Refresh hero pitch + width so the first screen carries real business context.
  indexHtml = applySiteDataToHtml(indexHtml, siteData);
  indexHtml = healText(indexHtml);
  indexHtml = ensureContactFormHtml(indexHtml, {
    businessName: project.business_name,
    phone: ctx.phone || "",
  });
  siteFiles["index.html"] = indexHtml;

  if (siteFiles["js/site-data.js"]) {
    let siteDataJs = healText(siteFileContent(siteFiles["js/site-data.js"]));
    const safeHeadline = JSON.stringify(siteData.hero?.headline || "");
    siteDataJs = siteDataJs.replace(
      /"headline"\s*:\s*"(?:\\.|[^"\\])*"/,
      `"headline": ${safeHeadline}`
    );
    siteFiles["js/site-data.js"] = siteDataJs;
  }

  for (const [key, raw] of Object.entries(siteFiles)) {
    if (!/\.(html?|js|css|json|txt|webmanifest|xml)$/i.test(key)) continue;
    if (key === "index.html") continue;
    let content = siteFileContent(raw);
    if (!content) continue;
    content = healText(content);
    if (/^(privacy|terms|404)\.html$/i.test(key)) {
      content = personalizeLegalHtml(content, siteData);
    }
    siteFiles[key] = content;
  }

  ctx.siteFiles = siteFiles;
  project.business_context = ctx;
  project.html = indexHtml;

  const slug =
    String(ctx.vercelSlug || "")
      .replace(/\.vercel\.app$/i, "")
      .trim() ||
    String(project.vercel_url || "")
      .replace(/^https?:\/\//i, "")
      .replace(/\.vercel\.app.*/i, "")
      .trim();
  if (!slug) throw new Error("Missing vercel slug");

  const files = [];
  for (const [filePath, raw] of Object.entries(siteFiles)) {
    const content = siteFileContent(raw);
    if (!content && content !== "") continue;
    const isBinary =
      raw && typeof raw === "object" && (raw.encoding === "base64" || raw.binary);
    files.push({
      file: filePath.replace(/^\/+/, ""),
      data: isBinary ? String(raw.content || "") : toBase64(content),
      encoding: "base64",
    });
  }
  // Ensure healed index wins.
  files.push({ file: "index.html", data: toBase64(indexHtml), encoding: "base64" });

  const byFile = new Map();
  for (const entry of files) byFile.set(entry.file, entry);

  const clientTeamId = String(
    process.env.VERCEL_CLIENT_SITES_TEAM_ID || process.env.VERCEL_TEAM_ID || ""
  ).trim();
  const headers = {
    Authorization: `Bearer ${vercelToken}`,
    "Content-Type": "application/json",
  };
  if (clientTeamId) headers["X-Vercel-Team-Id"] = clientTeamId;
  const teamQuery = clientTeamId ? `?teamId=${encodeURIComponent(clientTeamId)}` : "";

  const deployRes = await fetch(`https://api.vercel.com/v13/deployments${teamQuery}`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      name: slug,
      project: slug,
      target: "production",
      files: [...byFile.values()],
      projectSettings: { framework: null },
    }),
  });
  const deployData = await deployRes.json().catch(() => ({}));
  if (!deployRes.ok) {
    throw new Error(deployData?.error?.message || `Vercel deploy failed (${deployRes.status})`);
  }

  const publishedAt = new Date().toISOString();
  ctx.lastPublishedAt = publishedAt;
  const { error: updateErr } = await supabase
    .from("projects")
    .update({
      html: indexHtml,
      status: "published",
      vercel_url: project.vercel_url || `https://${slug}.vercel.app`,
      vercel_deployment_id: deployData.id || project.vercel_deployment_id,
      business_context: ctx,
    })
    .eq("id", project.id);
  if (updateErr) throw updateErr;

  console.log(
    JSON.stringify(
      {
        ok: true,
        projectId: project.id,
        url: project.vercel_url || `https://${slug}.vercel.app`,
        deploymentId: deployData.id || null,
        emptyTelLeft: /href=["']tel:["']/.test(indexHtml),
        deadGalleryLeft: /1584820927498|1576091160550|1551076805/.test(indexHtml),
        contactSection: /moonrise-contact-section|id=["']contact["']/.test(indexHtml),
      },
      null,
      2
    )
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
