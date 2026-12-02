/**
 * Fill moonrise-template file map with business facts + copy JSON.
 */
"use strict";

const { cloneTemplateFiles } = require("./github-site-template");

function escJson(value) {
  return JSON.stringify(value, null, 2);
}

function cleanText(value, max) {
  const text = String(value || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!max || text.length <= max) return text;
  return text.slice(0, max - 1).replace(/\s+\S*$/, "").trim();
}

function phoneTel(phone) {
  return String(phone || "").replace(/\D/g, "");
}

function shortBrand(name) {
  const n = cleanText(name, 80) || "Business";
  const parts = n.split(/\s+/).filter(Boolean);
  if (parts.length <= 2) return n;
  return parts.slice(0, 2).join(" ");
}

function mapsEmbedUrl(address, mapsUrl) {
  const q = cleanText(address || mapsUrl, 300);
  if (!q) return "";
  return "https://www.google.com/maps?q=" + encodeURIComponent(q) + "&output=embed";
}

function pickAbsolute(...candidates) {
  for (const c of candidates) {
    const u = cleanText(c, 900);
    if (/^https?:\/\//i.test(u)) return u;
  }
  return "";
}

/**
 * Build the siteData object matching moonrise-template/js/site-data.js shape.
 */
function buildSiteData(ctx, copy, stockMedia, enrichment) {
  const name = cleanText(ctx?.businessName, 80) || "Local business";
  const category = cleanText(ctx?.category, 60) || "Local business";
  const description =
    cleanText(copy?.lede || ctx?.description || copy?.aboutBody, 280) ||
    `${name} is a local business ready to welcome customers.`;
  const phone = cleanText(ctx?.phone, 40);
  const address = cleanText(ctx?.address, 200);
  const mapsUrl = cleanText(ctx?.mapsUrl, 500);
  const website = cleanText(ctx?.website, 500);
  const tel = phoneTel(phone);

  const images = stockMedia?.images || {};
  const businessPhoto = pickAbsolute(...(enrichment?.photos || []), ctx?.imageUrl);
  const heroImage =
    businessPhoto ||
    pickAbsolute(images.hero, images.about) ||
    "assets/hero-barber-1600.jpg";

  const serviceImages = [
    pickAbsolute(images.service1, images.detail1, businessPhoto) || "assets/services/haircut.jpg",
    pickAbsolute(images.service2, images.detail2, images.about) || "assets/services/fade.jpg",
    pickAbsolute(images.service3, images.gallery1, images.portrait) || "assets/services/beard.jpg",
  ];

  const servicesIn = Array.isArray(copy?.services) ? copy.services : [];
  const services = [0, 1, 2].map((i) => {
    const row = servicesIn[i] || {};
    const title = cleanText(row.title, 48) || `Service ${i + 1}`;
    const text = cleanText(row.text, 160) || description;
    const id = `service-${i + 1}`;
    return {
      id,
      title,
      label: title,
      eyebrow: i === 0 ? "Popular" : i === 1 ? "Also offered" : "Extras",
      image: serviceImages[i],
      copy: text,
      points: [cleanText(copy?.highlights?.[0], 40) || "Local care", "Clear communication", "Easy to reach"].slice(
        0,
        3
      ),
    };
  });

  const gallery = [
    {
      src: pickAbsolute(images.gallery1, businessPhoto, heroImage) || heroImage,
      alt: `${name} highlight`,
      wide: true,
    },
    { src: serviceImages[0], alt: `${name} work` },
    { src: serviceImages[1], alt: `${name} detail` },
    {
      src: pickAbsolute(images.gallery2, images.about, serviceImages[2]) || serviceImages[2],
      alt: `${name} space`,
    },
    {
      src: pickAbsolute(images.gallery3, images.portrait, serviceImages[0]) || serviceImages[0],
      alt: `${name} team`,
    },
  ];

  const faqIn = Array.isArray(copy?.faqs) ? copy.faqs : [];
  const faq = (faqIn.length ? faqIn : []).slice(0, 6).map((item) => ({
    question: cleanText(item.q || item.question, 120),
    answer: cleanText(item.a || item.answer, 280),
  })).filter((item) => item.question && item.answer);

  if (!faq.length) {
    faq.push(
      {
        question: `How do I reach ${name}?`,
        answer: phone ? `Call ${phone}.` : "Use the contact details on this page.",
      },
      {
        question: "Where are you located?",
        answer: address || "See the Visit section for directions.",
      },
      {
        question: "What are your hours?",
        answer: cleanText(ctx?.hours, 180) || "Hours are listed under Location & hours when available.",
      }
    );
  }

  const reviewItems = Array.isArray(enrichment?.reviews) ? enrichment.reviews : [];
  const hasReviews = reviewItems.length > 0;
  const rating = enrichment?.rating;
  const reviewCount = enrichment?.reviewCount;

  let reviewsLead = "What customers say about this business.";
  if (hasReviews && rating && reviewCount) {
    reviewsLead = `${rating} stars from ${reviewCount} Google reviews.`;
  } else if (hasReviews && rating) {
    reviewsLead = `${rating} star Google rating.`;
  } else if (!hasReviews) {
    reviewsLead = mapsUrl
      ? "See recent customer feedback on Google Maps."
      : "Ask neighbors what they love about this business.";
  }

  const palette = copy?.palette || {};
  const accent = cleanText(palette.accent, 20) || "#0a0a0a";
  const ink = cleanText(palette.ink, 20) || "#0a0a0a";

  const headline =
    cleanText(copy?.headline, 80) ||
    "Your neighborhood business, ready for customers.";
  const ctaLabel = cleanText(copy?.primaryCta, 40) || "Contact us";
  const ctaHref = tel ? `tel:${tel.length === 10 ? "+1" + tel : tel}` : "#visit";

  return {
    brand: {
      name,
      shortName: shortBrand(name),
      legalName: name,
      logoText: shortBrand(name),
      logoUrl: "",
      category,
      description,
    },
    contact: {
      phone,
      phoneTel: tel,
      email: cleanText(ctx?.email, 120),
      address,
      mapsUrl,
      mapsEmbedUrl: mapsEmbedUrl(address, mapsUrl),
      website,
    },
    hero: {
      headline,
      image: heroImage,
      imageSrcset: "",
      imageAlt: `${name} — ${category}`,
      ctaLabel,
      ctaHref,
    },
    theme: {
      primary: accent || ink || "#0a0a0a",
      hero: ink || "#0a0a0a",
    },
    seo: {
      title: `${name}${category && category !== "Local business" ? " · " + category : ""}`,
      description,
      origin: "",
      ogImage: pickAbsolute(images.hero, businessPhoto) || "assets/og.jpg",
      geoRegion: "",
      geoPlacename: "",
      latitude: "",
      longitude: "",
    },
    hours: Array.isArray(enrichment?.hours) ? enrichment.hours : [],
    visitInfo:
      cleanText(copy?.contactLead, 180) ||
      (address
        ? `Visit ${name} at ${address}. Call ahead if you need a specific time.`
        : `Visit ${name} during open hours. Call ahead if you need a specific time.`),
    services,
    gallery,
    reviews: {
      heading: hasReviews ? "Reviews" : "On the map",
      lead: reviewsLead,
      mapsCtaLabel: mapsUrl ? "Open on Google Maps" : "Get directions",
      items: reviewItems.map((r) => ({
        quote: cleanText(r.quote, 320),
        author: cleanText(r.author, 60) || "Customer",
        rating: r.rating,
      })),
    },
    faq,
  };
}

function serializeSiteDataModule(siteData) {
  const json = escJson(siteData);
  return `/**
 * Filled by Moonrise Studio for this business.
 */
export const siteData = ${json};

export const services = Object.fromEntries(
  (siteData.services || []).map((item) => [
    item.id,
    {
      title: item.title,
      eyebrow: item.eyebrow || "",
      image: item.image || "",
      copy: item.copy || "",
      points: Array.isArray(item.points) ? item.points : [],
    },
  ])
);

export default siteData;
`;
}

function applyThemeTokens(cssText, siteData) {
  const primary = siteData?.theme?.primary || "#0a0a0a";
  const hero = siteData?.theme?.hero || primary;
  let out = String(cssText || "");
  out = out.replace(/(--color-primary:\s*)(#[0-9a-fA-F]{3,8})/, `$1${primary}`);
  out = out.replace(/(--color-hero:\s*)(#[0-9a-fA-F]{3,8})/, `$1${hero}`);
  out = out.replace(/(--color-black:\s*)(#[0-9a-fA-F]{3,8})/, `$1${hero}`);
  out = out.replace(/(--color-text:\s*)(#[0-9a-fA-F]{3,8})/, `$1${hero}`);
  out = out.replace(/(--color-star:\s*)(#[0-9a-fA-F]{3,8})/, `$1${primary}`);
  return out;
}

function patchHtmlDocument(html, siteData) {
  let out = String(html || "");
  const title = cleanText(siteData?.seo?.title || siteData?.brand?.name, 120);
  const desc = cleanText(siteData?.seo?.description || siteData?.brand?.description, 280);
  const name = cleanText(siteData?.brand?.name, 80);
  const heroImg = cleanText(siteData?.hero?.image, 900);
  const ogImage = cleanText(siteData?.seo?.ogImage || heroImg, 900);
  const theme = siteData?.theme?.primary || "#0a0a0a";

  if (title) {
    out = out.replace(/<title>[^<]*<\/title>/i, `<title>${escapeHtml(title)}</title>`);
  }
  out = out.replace(
    /(<meta\s+name="description"\s+content=")[^"]*(")/i,
    `$1${escapeAttr(desc)}$2`
  );
  out = out.replace(
    /(<meta\s+name="theme-color"\s+content=")[^"]*(")/i,
    `$1${escapeAttr(theme)}$2`
  );
  out = out.replace(
    /(<meta\s+property="og:site_name"\s+content=")[^"]*(")/i,
    `$1${escapeAttr(name)}$2`
  );
  out = out.replace(
    /(<meta\s+property="og:title"\s+content=")[^"]*(")/i,
    `$1${escapeAttr(title)}$2`
  );
  out = out.replace(
    /(<meta\s+property="og:description"\s+content=")[^"]*(")/i,
    `$1${escapeAttr(desc)}$2`
  );
  out = out.replace(
    /(<meta\s+property="og:image"\s+content=")[^"]*(")/i,
    `$1${escapeAttr(ogImage)}$2`
  );
  out = out.replace(
    /(<meta\s+name="twitter:title"\s+content=")[^"]*(")/i,
    `$1${escapeAttr(title)}$2`
  );
  out = out.replace(
    /(<meta\s+name="twitter:description"\s+content=")[^"]*(")/i,
    `$1${escapeAttr(desc)}$2`
  );
  out = out.replace(
    /(<meta\s+name="twitter:image"\s+content=")[^"]*(")/i,
    `$1${escapeAttr(ogImage)}$2`
  );

  // Hero image: absolute stock/business URL, and drop relative srcset that 404s.
  if (heroImg) {
    const heroAlt = escapeAttr(
      cleanText(siteData?.hero?.imageAlt || name || "Business", 120)
    );
    const srcset = cleanText(siteData?.hero?.imageSrcset, 1200);
    out = out.replace(/<img\b[^>]*data-ms-hero-image[^>]*>/i, (tag) => {
      let next = tag;
      next = next.replace(/\s+src=(["'])[\s\S]*?\1/i, ` src="${escapeAttr(heroImg)}"`);
      if (srcset) {
        if (/\ssrcset=/i.test(next)) {
          next = next.replace(/\s+srcset=(["'])[\s\S]*?\1/i, ` srcset="${escapeAttr(srcset)}"`);
        } else {
          next = next.replace(/(\s*\/?>)$/, ` srcset="${escapeAttr(srcset)}"$1`);
        }
      } else {
        next = next.replace(/\s+srcset=(["'])[\s\S]*?\1/i, "");
      }
      if (/\salt=/i.test(next)) {
        next = next.replace(/\s+alt=(["'])[\s\S]*?\1/i, ` alt="${heroAlt}"`);
      }
      return next;
    });

    out = out.replace(/<link\b[^>]*rel=["']preload["'][^>]*as=["']image["'][^>]*>/i, (tag) => {
      let next = tag.replace(/\s+href=(["'])[\s\S]*?\1/i, ` href="${escapeAttr(heroImg)}"`);
      next = next.replace(/\s+imagesrcset=(["'])[\s\S]*?\1/i, "");
      next = next.replace(/\s+imagesizes=(["'])[\s\S]*?\1/i, "");
      return next;
    });
  }

  // Static text hooks for no-JS / first paint.
  out = replaceFieldText(out, "brand.logoText", siteData?.brand?.logoText || name);
  out = replaceFieldText(out, "brand.name", name);
  out = replaceFieldText(out, "brand.legalName", siteData?.brand?.legalName || name);
  out = replaceFieldText(out, "hero.headline", siteData?.hero?.headline || "");
  out = replaceFieldText(out, "hero.ctaLabel", siteData?.hero?.ctaLabel || "Contact us");
  out = replaceFieldText(out, "contact.phone", siteData?.contact?.phone || "");
  out = replaceFieldText(out, "contact.address", siteData?.contact?.address || "");
  out = replaceFieldText(out, "visit.info", siteData?.visitInfo || "");
  out = replaceFieldText(out, "reviews.heading", siteData?.reviews?.heading || "Reviews");
  out = replaceFieldText(out, "reviews.lead", siteData?.reviews?.lead || "");

  if (!siteData?.reviews?.items?.length) {
    out = out.replace(
      /(<section\b[^>]*id=["']trust["'][^>]*)(>)/i,
      `$1 hidden aria-hidden="true"$2`
    );
  }

  return out;
}

function escapeHtml(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function escapeAttr(value) {
  return escapeHtml(value).replace(/"/g, "&quot;");
}

function replaceFieldText(html, field, value) {
  const v = escapeHtml(value);
  const re = new RegExp(
    `(<(?:span|a|p|h1|h2|h3|div)[^>]*data-ms-field="${field.replace(/\./g, "\\.")}"[^>]*>)([\\s\\S]*?)(</(?:span|a|p|h1|h2|h3|div)>)`,
    "i"
  );
  return html.replace(re, `$1${v}$3`);
}

/**
 * Inline local CSS/JS into HTML so editor srcdoc preview works without blob rewrite.
 */
function inlineLocalAssets(html, files) {
  let out = String(html || "");
  const readText = (rel) => {
    const key = String(rel || "").replace(/^\.\//, "");
    const entry = files[key];
    if (!entry) return "";
    if (entry.encoding === "base64" || entry.binary) return "";
    return String(entry.content || "");
  };

  out = out.replace(
    /<link\b[^>]*rel=["']stylesheet["'][^>]*href=["']([^"']+)["'][^>]*>/gi,
    (full, href) => {
      const path = String(href || "").replace(/^\.\//, "").split("?")[0];
      if (!path || /^https?:/i.test(path)) return full;
      const css = readText(path);
      if (!css) return full;
      return `<style data-ms-inline="${escapeAttr(path)}">\n${css}\n</style>`;
    }
  );

  out = out.replace(
    /<script\b([^>]*)\bsrc=["']([^"']+)["']([^>]*)>\s*<\/script>/gi,
    (full, pre, src, post) => {
      const path = String(src || "").replace(/^\.\//, "").split("?")[0];
      if (!path || /^https?:/i.test(path)) return full;
      const js = readText(path);
      if (!js) return full;
      const attrs = `${pre || ""}${post || ""}`.replace(/\s+/g, " ").trim();
      const typeMatch = attrs.match(/type=["']([^"']+)["']/i);
      const type = typeMatch ? typeMatch[1] : "";
      const typeAttr = type ? ` type="${type}"` : "";
      return `<script data-ms-inline="${escapeAttr(path)}"${typeAttr}>\n${js}\n</script>`;
    }
  );

  return out;
}

function fileEntryContent(entry) {
  if (!entry) return "";
  if (typeof entry === "string") return entry;
  return String(entry.content || "");
}

/**
 * Apply fill to a cloned template file map.
 * @returns {{ files: Record<string, any>, siteData: object, previewHtml: string, indexHtml: string }}
 */
function fillTemplateFiles(templateFiles, ctx, copy, stockMedia, enrichment) {
  const files = cloneTemplateFiles(templateFiles);
  const siteData = buildSiteData(ctx, copy, stockMedia, enrichment);

  files["js/site-data.js"] = {
    content: serializeSiteDataModule(siteData),
    encoding: "utf8",
    binary: false,
  };

  // Keep services-data in sync if present (re-export style).
  if (files["js/services-data.js"]) {
    files["js/services-data.js"] = {
      content: `export { services, siteData as default } from "./site-data.js";\n`,
      encoding: "utf8",
      binary: false,
    };
  }

  if (files["css/tokens.css"]) {
    files["css/tokens.css"] = {
      content: applyThemeTokens(fileEntryContent(files["css/tokens.css"]), siteData),
      encoding: "utf8",
      binary: false,
    };
  }

  for (const page of ["index.html", "privacy.html", "terms.html", "404.html"]) {
    if (!files[page]) continue;
    files[page] = {
      content: patchHtmlDocument(fileEntryContent(files[page]), siteData),
      encoding: "utf8",
      binary: false,
    };
  }

  const indexHtml = fileEntryContent(files["index.html"]);
  const previewHtml = inlineLocalAssets(indexHtml, files);

  return { files, siteData, previewHtml, indexHtml };
}

/**
 * Flatten filled files into a JSON-safe siteFiles map for projects.business_context.
 * Text stays as string; binary stays { content, encoding: 'base64' }.
 */
function siteFilesForStorage(files) {
  const out = {};
  for (const [path, entry] of Object.entries(files || {})) {
    if (!entry) continue;
    if (entry.binary || entry.encoding === "base64") {
      // Skip large binaries from DB context — publish uses absolute stock URLs;
      // keep small icons/fonts under ~80KB base64 (~60KB decoded).
      const b64 = String(entry.content || "");
      if (b64.length > 110_000) continue;
      out[path] = { content: b64, encoding: "base64" };
    } else {
      out[path] = String(entry.content || "");
    }
  }
  return out;
}

/**
 * Drop relative hero srcset/imagesrcset that shadow absolute stock URLs.
 * Safe to run on already-filled HTML before preview or publish.
 */
function scrubBrokenRelativeHeroSrcset(html) {
  let out = String(html || "");
  out = out.replace(/<img\b([^>]*\bdata-ms-hero-image\b[^>]*)>/gi, (full, attrs) => {
    if (!/\ssrc=(["'])https?:\/\//i.test(attrs)) return full;
    if (!/\ssrcset=(["'])(?!https?:)[^"']*\1/i.test(attrs)) return full;
    const nextAttrs = attrs.replace(/\s+srcset=(["'])(?!https?:)[^"']*\1/i, "");
    return `<img${nextAttrs}>`;
  });
  out = out.replace(/<link\b([^>]*\brel=["']preload["'][^>]*\bas=["']image["'][^>]*)>/gi, (full, attrs) => {
    if (!/\shref=(["'])https?:\/\//i.test(attrs)) return full;
    if (!/\simagesrcset=/i.test(attrs)) return full;
    const nextAttrs = attrs
      .replace(/\s+imagesrcset=(["'])[\s\S]*?\1/i, "")
      .replace(/\s+imagesizes=(["'])[\s\S]*?\1/i, "");
    return `<link${nextAttrs}>`;
  });
  return out;
}

module.exports = {
  buildSiteData,
  serializeSiteDataModule,
  fillTemplateFiles,
  siteFilesForStorage,
  inlineLocalAssets,
  patchHtmlDocument,
  scrubBrokenRelativeHeroSrcset,
};
