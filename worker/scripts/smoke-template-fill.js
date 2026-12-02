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
const { fillTemplateFiles, siteFilesForStorage, mapsEmbedUrl } = require("../template-fill");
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
  if (!index.includes('data-ms-list="footer-services"')) fail("template missing footer-services hook");
  if (!/src=["']about:blank["']/.test(index)) fail("template map iframe should be about:blank");
  if (/Haircut|Hot towel|Pike\s+St/i.test(index)) fail("template still has barber residue");
  if (!pack.files["js/site-data.js"]) fail("template missing js/site-data.js");
  console.log("Template files:", Object.keys(pack.files).length, pack.meta);

  const ctx = {
    businessName: "Town Square Cleaners",
    category: "Dry Cleaner",
    phone: "(951) 555-0100",
    address: "123 Jefferson Ave, Murrieta, CA 92562",
    hours: "Mon-Fri 8:00 am - 6:00 pm",
    mapsUrl: "https://maps.google.com/?q=Town+Square+Cleaners+Murrieta",
    description: "Neighborhood dry cleaner for suits, dresses, and wash-and-fold.",
    reviewQuote: "Clothes came back spotless and pressed.",
    rating: 4.8,
    reviewCount: 42,
    imageUrl: "https://images.unsplash.com/photo-1582735689369-4fe89db7114c?w=1200",
    variationSeed: "smoke-template-fill-cleaners",
  };

  const enrichment = await enrichBusinessFacts(ctx);
  if (!enrichment.reviews.length) fail("expected review quote from lead facts");
  const plan = { palette: { accent: "#1f4b3a", ink: "#0a0a0a", bg: "#f6f5f2" }, voice: "clear" };
  const copy = fallbackSiteCopy(ctx, plan);
  // Force cleaning-shaped service titles when shell copy is generic.
  if (!Array.isArray(copy.services) || copy.services.length < 3) {
    copy.services = [
      { title: "Dry cleaning", text: "Careful cleaning for suits and dresses." },
      { title: "Wash and fold", text: "Weekly laundry ready to pick up." },
      { title: "Alterations", text: "Hems and simple repairs." },
    ];
  } else {
    copy.services[0].title = "Dry cleaning";
    copy.services[1].title = "Wash and fold";
    copy.services[2].title = "Alterations";
  }
  const stock = selectStockMedia(ctx);
  const filled = fillTemplateFiles(pack.files, ctx, copy, stock, enrichment);
  const html = filled.indexHtml;

  if (!filled.siteData?.brand?.name?.includes("Town Square")) fail("siteData brand not filled");
  if (!html.includes("Town Square Cleaners")) fail("filled HTML missing business name");
  if (!/Dry cleaning/i.test(html)) fail("services grid missing Dry cleaning");
  if (/Haircut|Hot towel shave|barbershop/i.test(html)) fail("barber residue leaked into filled HTML");
  if (!/Jefferson Ave/i.test(html)) fail("address missing from filled HTML");
  if (!/visit-map-frame[\s\S]*?Jefferson/i.test(html)) fail("map iframe should query Jefferson Ave");
  if (/Pike\s+St/i.test(html)) fail("Seattle Pike map still present");
  if (!/Clothes came back spotless/i.test(html)) fail("real review quote missing from HTML");
  if (!/data-ms-field=["']reviews\.heading["'][^>]*>Reviews</i.test(html) && !/>Reviews</.test(html)) {
    fail("reviews heading missing");
  }
  if (!/<script\b[^>]*src=["']js\/main\.js["']/i.test(html)) {
    fail("index should keep external js/main.js module");
  }
  if (/data-ms-inline=["']js\//i.test(html)) fail("index should not inline ES modules");
  if (/hero-barber|services\/haircut\.jpg/i.test(html)) fail("relative barber media fallback leaked");

  // Nested list replace must wipe template placeholders, not append beside them.
  // Avoid matching CSS class fragments like "btn-primary service-drawer".
  if (
    />\s*Primary service\s*</i.test(html) ||
    />\s*Second service\s*</i.test(html) ||
    />\s*Third service\s*</i.test(html)
  ) {
    fail("template placeholder services still present after fill");
  }
  const browseItems = html.match(/class=["']browse-item["']/gi) || [];
  if (browseItems.length !== 3) {
    fail("expected exactly 3 browse-item buttons, got " + browseItems.length);
  }
  const galleryFigures = html.match(/class=["'][^"']*gallery-item[^"']*["']/gi) || [];
  if (galleryFigures.length < 1) fail("gallery missing filled figures");
  if ((html.match(/How do I get in touch\?/gi) || []).length > 1) {
    fail("FAQ list still contains duplicated template questions");
  }

  const embed = mapsEmbedUrl(ctx.address, ctx.mapsUrl);
  if (!/Jefferson/i.test(embed)) fail("mapsEmbedUrl should prefer street address");

  // CSS-only preview helper may inline styles; JS stays external on indexHtml.
  if (!filled.previewHtml.includes("<style")) fail("preview HTML should inline CSS as fallback");

  const siteFiles = siteFilesForStorage(filled.files);
  if (!siteFiles["js/site-data.js"]) fail("siteFiles missing site-data.js");
  if (!siteFiles["css/tokens.css"]) fail("siteFiles missing tokens.css");
  if (!siteFiles["js/main.js"]) fail("siteFiles missing main.js");

  const { ensureContactFormHtml } = require("../contact-endpoint");
  const withContact = ensureContactFormHtml(html, {
    businessName: ctx.businessName,
    phone: ctx.phone,
  });
  if (/<footerclass=/i.test(withContact)) {
    fail("contact inject mangled footer into <footerclass=...>");
  }
  if (!/<footer\s+class=["']site-footer["']/i.test(withContact)) {
    fail("footer class attribute should remain intact after contact inject");
  }
  if (!/moonrise-contact-section/i.test(withContact) && !/<form\b/i.test(html)) {
    fail("contact form should be injected when template has no form");
  }

  console.log("OK — filled", Object.keys(siteFiles).length, "siteFiles; index", html.length, "chars");
  console.log("embed:", embed.slice(0, 96) + "…");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
