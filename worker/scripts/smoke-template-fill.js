/**
 * Smoke: fetch moonrise-template hooks and fill a sample business (no OpenRouter).
 * Usage: node worker/scripts/smoke-template-fill.js
 */
"use strict";

const path = require("path");
try {
  require("dotenv").config({ path: path.join(__dirname, "..", "..", "accesstokens.env") });
  require("dotenv").config({ path: path.join(__dirname, "..", ".env") });
} catch (_) {
  /* optional */
}

const githubSiteTemplate = require("../github-site-template");
const { fillTemplateFiles, siteFilesForStorage } = require("../template-fill");
const { enrichBusinessFacts } = require("../site-enrich");
const { fallbackSiteCopy } = require("../site-shell");
const { selectStockMedia } = require("../generate-prompt");

function fail(msg) {
  console.error("FAIL:", msg);
  process.exit(1);
}

async function main() {
  console.log("Fetching template from GitHub…");
  const pack = await githubSiteTemplate.fetchWebsiteTemplate({ force: true });
  const index = pack.files["index.html"]?.content || "";
  if (!index.includes("data-ms-field=")) fail("template index missing data-ms-field hooks");
  if (!pack.files["js/site-data.js"]) fail("template missing js/site-data.js");
  console.log("Template files:", Object.keys(pack.files).length, pack.meta);

  const ctx = {
    businessName: "Harbor Cuts",
    category: "Barber",
    phone: "(206) 555-0142",
    address: "123 Pine St, Seattle, WA",
    hours: "Mon-Fri 10am-7pm; Sat 9am-5pm",
    mapsUrl: "https://maps.google.com/?q=Harbor+Cuts+Seattle",
    description: "Neighborhood barbershop for fades and classic cuts.",
    reviewQuote: "Best fade in town — friendly and on time every visit.",
    rating: 4.8,
    reviewCount: 126,
    imageUrl: "",
    variationSeed: "smoke-template-fill",
  };

  const enrichment = await enrichBusinessFacts(ctx);
  if (!enrichment.reviews.length) fail("expected review quote from lead facts");
  const plan = { palette: { accent: "#1f4b3a", ink: "#0a0a0a", bg: "#f6f5f2" }, voice: "clear" };
  const copy = fallbackSiteCopy(ctx, plan);
  const stock = selectStockMedia(ctx);
  const filled = fillTemplateFiles(pack.files, ctx, copy, stock, enrichment);

  if (!filled.siteData?.brand?.name?.includes("Harbor")) fail("siteData brand not filled");
  if (!filled.indexHtml.includes("Harbor Cuts") && !filled.previewHtml.includes("Harbor Cuts")) {
    fail("filled HTML missing business name");
  }
  if (!filled.previewHtml.includes("<style")) fail("preview HTML should inline CSS");
  const siteFiles = siteFilesForStorage(filled.files);
  if (!siteFiles["js/site-data.js"]) fail("siteFiles missing site-data.js");
  if (!siteFiles["css/tokens.css"]) fail("siteFiles missing tokens.css");

  console.log("OK — filled", Object.keys(siteFiles).length, "siteFiles; preview", filled.previewHtml.length, "chars");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
