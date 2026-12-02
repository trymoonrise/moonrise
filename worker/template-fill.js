/**
 * Fill moonrise-template file map with business facts + copy JSON.
 * HTML is personalized server-side so the page is correct without JS.
 */
"use strict";

const { cloneTemplateFiles } = require("./github-site-template");
const { isDeadMediaUrl } = require("./stock-media");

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

function placeFromAddress(address) {
  const parts = String(address || "")
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
  if (parts.length >= 3) {
    return parts[parts.length - 2].replace(/\b[A-Z]{2}\s+\d{5}(?:-\d{4})?$/i, "").trim();
  }
  if (parts.length === 2) {
    return parts[1].replace(/\b[A-Z]{2}\s+\d{5}(?:-\d{4})?$/i, "").trim();
  }
  return "";
}

/** Ultra-short hooks like "Care close to" leave the hero empty — prefer a 1–2 line pitch. */
function isThinHeroHeadline(value) {
  const text = cleanText(value, 160);
  if (!text) return true;
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length < 5) return true;
  if (text.length < 36) return true;
  if (/\b(to|for|a|an|the|and|or|of|in|at|with|our|your)$/i.test(text)) return true;
  return false;
}

/** Hero must describe the business — never a phone CTA or directions prompt. */
function isContactCtaPitch(value) {
  const text = cleanText(value, 200);
  if (!text) return true;
  if (/\bcall\b/i.test(text) && /(\+?\d[\d\s().-]{6,}\d|tel:)/i.test(text)) return true;
  if (/^\s*call\b/i.test(text)) return true;
  if (/\bget directions\b/i.test(text)) return true;
  if (/\b(call now|book a call|reach us at|phone us)\b/i.test(text)) return true;
  if (/\b\d{3}[).\s-]*\d{3}[.\s-]*\d{4}\b/.test(text)) return true;
  return false;
}

function softenHeroPitch(text, ctx) {
  let out = cleanText(text, 140);
  if (!out || isContactCtaPitch(out)) return "";
  const name = cleanText(ctx?.businessName || ctx?.business_name, 80);
  if (name) {
    const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    out = out.replace(new RegExp(`^${escaped}\\s+(is|provides|offers)\\s+`, "i"), "");
    // Keep wording generic; "this home" was care-specific.
    out = out.replace(new RegExp(escaped, "ig"), "this business");
  }
  const place = placeFromAddress(ctx?.address);
  if (place) {
    out = out.replace(/\bat\s+\d{1,6}\b[\s\S]*?(?=[.!?]|$)/gi, `in ${place}`);
  }
  out = out.replace(/\s+/g, " ").replace(/^[^a-zA-Z0-9]+/, "").trim();
  if (out) out = out.charAt(0).toUpperCase() + out.slice(1);
  if (out && !/[.!?]$/.test(out)) out += ".";
  if (isContactCtaPitch(out)) return "";
  return cleanText(out, 110);
}

function synthesizeBrochureHeroPitch(ctx, description) {
  const place = placeFromAddress(ctx?.address);
  const category = cleanText(ctx?.category, 60);
  const desc = softenHeroPitch(description, ctx);
  if (desc && !isThinHeroHeadline(desc) && desc.length >= 48) return desc;

  const genericCategory =
    !category ||
    /^(business|businesses|local business|uncategorized|other|services?)$/i.test(category);

  if (!genericCategory && place) {
    return cleanText(
      `${category} in ${place}, focused on clear help and dependable local service.`,
      110
    );
  }
  if (!genericCategory) {
    return cleanText(
      `${category} for customers who want straightforward help from a local team.`,
      110
    );
  }
  if (place) {
    return cleanText(
      `A local business in ${place}, ready to help with practical day-to-day support.`,
      110
    );
  }
  return "A local business focused on clear communication and dependable help.";
}

/**
 * Brochure hero should read as what the business is about — not a call/directions CTA.
 */
function buildBrochureHeroHeadline(copy, ctx, description) {
  const candidates = [
    softenHeroPitch(copy?.lede, ctx),
    softenHeroPitch(copy?.aboutBody, ctx),
    softenHeroPitch(description, ctx),
    softenHeroPitch(copy?.headline, ctx),
  ].filter(Boolean);

  for (const candidate of candidates) {
    if (isContactCtaPitch(candidate)) continue;
    // Prefer a full two-line pitch; skip short/generic leftovers like "A … provider in City."
    if (isThinHeroHeadline(candidate) || candidate.length < 48 || /\bprovider\b/i.test(candidate)) {
      continue;
    }
    return candidate;
  }
  return synthesizeBrochureHeroPitch(ctx, description);
}

function mapsEmbedUrl(address, mapsUrl) {
  const street = cleanText(address, 300);
  // Prefer street address; never encode a full Maps URL as q when address exists.
  if (street) {
    return "https://maps.google.com/maps?q=" + encodeURIComponent(street) + "&z=16&output=embed";
  }
  const fallback = cleanText(mapsUrl, 500);
  if (!fallback) return "";
  if (/output=embed/i.test(fallback) && /maps\.google/i.test(fallback)) return fallback;
  return "https://maps.google.com/maps?q=" + encodeURIComponent(fallback) + "&z=16&output=embed";
}

function pickAbsolute(...candidates) {
  for (const c of candidates) {
    const u = cleanText(c, 900);
    if (!/^https?:\/\//i.test(u)) continue;
    if (isDeadMediaUrl(u)) continue;
    return u;
  }
  return "";
}

function uniqueAbsoluteImages(...groups) {
  const out = [];
  for (const group of groups) {
    const list = Array.isArray(group) ? group : [group];
    for (const raw of list) {
      const url = pickAbsolute(raw);
      if (url && !out.includes(url)) out.push(url);
    }
  }
  return out;
}

function normalizeHoursRows(hours) {
  if (!Array.isArray(hours)) return [];
  return hours
    .map((row) => {
      const day = cleanText(row?.days || row?.day || row?.label, 40);
      const time = cleanText(row?.hours || row?.time || row?.value, 80);
      if (!day && !time) return null;
      return { day, time, days: day, hours: time };
    })
    .filter(Boolean);
}

function starString(rating) {
  const n = Number(rating);
  if (!Number.isFinite(n) || n <= 0) return "";
  const filled = Math.max(1, Math.min(5, Math.round(n)));
  return "★".repeat(filled) + "☆".repeat(5 - filled);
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
  const pool = uniqueAbsoluteImages(
    enrichment?.photos,
    ctx?.imageUrl,
    images._all,
    images.hero,
    images.about,
    images.service1,
    images.service2,
    images.service3,
    images.gallery1,
    images.gallery2,
    images.gallery3,
    images.gallery4,
    images.portrait,
    images.detail1,
    images.detail2
  );
  const pickFromPool = (...preferred) => pickAbsolute(...preferred, ...pool);
  const businessPhoto = pickAbsolute(...(enrichment?.photos || []), ctx?.imageUrl);
  const heroImage = businessPhoto || pickFromPool(images.hero, images.about);

  const serviceImages = [
    pickFromPool(images.service1, images.detail1, businessPhoto, heroImage),
    pickFromPool(images.service2, images.detail2, images.about, heroImage),
    pickFromPool(images.service3, images.gallery1, images.portrait, heroImage),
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

  // Prefer distinct working CDN photos — never leave empty/relative/dead gallery slots.
  const galleryPreferred = [
    pickFromPool(images.gallery1, businessPhoto, heroImage),
    serviceImages[0],
    serviceImages[1],
    pickFromPool(images.gallery2, images.about, serviceImages[2]),
    pickFromPool(images.gallery3, images.gallery4, images.portrait, serviceImages[0]),
  ];
  const gallerySources = [];
  for (const src of galleryPreferred) {
    if (src && !gallerySources.includes(src)) gallerySources.push(src);
  }
  for (const src of pool) {
    if (gallerySources.length >= 5) break;
    if (src && !gallerySources.includes(src)) gallerySources.push(src);
  }

  const gallery = gallerySources.slice(0, 5).map((src, i) => ({
    src,
    alt: i === 0 ? `${name} highlight` : `${name} detail`,
    wide: i === 0,
  }));

  const faqIn = Array.isArray(copy?.faqs) ? copy.faqs : [];
  const faq = (faqIn.length ? faqIn : [])
    .slice(0, 6)
    .map((item) => ({
      question: cleanText(item.q || item.question, 120),
      answer: cleanText(item.a || item.answer, 280),
    }))
    .filter((item) => item.question && item.answer);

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
      },
      {
        question: "Do you take walk-ins?",
        answer: "Call ahead when you can. Walk-ins depend on the day.",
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

  const headline = buildBrochureHeroHeadline(copy, ctx, description);
  const ctaLabel = cleanText(copy?.primaryCta, 40) || "Contact us";
  // Prefer a real call link; otherwise send people to the contact form section.
  const ctaHref = tel ? `tel:${tel.length === 10 ? "+1" + tel : tel}` : "#contact";
  const servicesSubtitle =
    cleanText(copy?.servicesLead || copy?.servicesSubtitle, 160) ||
    "Pick what you need, or just call — we are ready to help.";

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
      ogImage: pickAbsolute(images.hero, businessPhoto, heroImage),
      geoRegion: "",
      geoPlacename: "",
      latitude: "",
      longitude: "",
    },
    hours: normalizeHoursRows(enrichment?.hours),
    visitInfo:
      cleanText(copy?.contactLead, 180) ||
      (address
        ? `Visit ${name} at ${address}. Call ahead if you need a specific time.`
        : `Visit ${name} during open hours. Call ahead if you need a specific time.`),
    footerTagline: cleanText(copy?.footerTagline || copy?.tagline, 120),
    servicesHeading: "Our services",
    servicesSubtitle,
    servicesLabel: "Common requests",
    services,
    gallery,
    reviews: {
      heading: "Reviews",
      lead: reviewsLead,
      mapsCtaLabel: mapsUrl ? "Open on Google Maps" : "Get directions",
      mapsUrl,
      items: reviewItems
        .map((r) => ({
          quote: cleanText(r.quote, 320),
          author: cleanText(r.author, 60) || "Customer",
          rating: Number.isFinite(Number(r.rating)) && Number(r.rating) > 0 ? Number(r.rating) : null,
        }))
        .filter((r) => r.quote),
    },
    faq,
  };
}

/**
 * Rewrite template robots/llms/sitemap/manifest so demo shop copy never ships.
 */
function applyPersonalizedMetaFiles(files, siteData) {
  if (!files || typeof files !== "object") return;
  const name =
    cleanText(siteData?.brand?.legalName || siteData?.brand?.name, 80) || "Business";
  const short =
    cleanText(siteData?.brand?.shortName || siteData?.brand?.logoText, 40) || shortBrand(name);
  const phone = cleanText(siteData?.contact?.phone, 40);
  const email = cleanText(siteData?.contact?.email, 120);
  const address = cleanText(siteData?.contact?.address, 200);
  const maps = cleanText(siteData?.contact?.mapsUrl, 500);
  const description =
    cleanText(siteData?.brand?.description || siteData?.hero?.headline, 220) ||
    `${name} is a local business.`;
  const origin = cleanText(siteData?.contact?.website, 300).replace(/\/$/, "");
  const today = new Date().toISOString().slice(0, 10);

  const setText = (path, content) => {
    files[path] = { content: String(content || ""), encoding: "utf8", binary: false };
  };

  const robots = [
    origin ? `# ${name} — ${origin}/` : `# ${name}`,
    "",
    "User-agent: *",
    "Allow: /",
    "",
    origin ? `Sitemap: ${origin}/sitemap.xml` : null,
    "",
  ]
    .filter((line) => line != null)
    .join("\n");
  setText("robots.txt", robots);

  const llms = [
    `# ${name}`,
    "",
    `> ${description}`,
    "",
    "## Site",
    "",
    origin ? `- Home: ${origin}/` : "- Home: ./",
    origin ? `- Privacy: ${origin}/privacy.html` : "- Privacy: ./privacy.html",
    origin ? `- Terms: ${origin}/terms.html` : "- Terms: ./terms.html",
    "",
    "## Facts",
    "",
    `- Legal name: ${name}`,
    `- Brand: ${short}`,
    address ? `- Address: ${address}` : null,
    phone ? `- Phone: ${phone}` : null,
    email ? `- Email: ${email}` : null,
    maps ? `- Map: ${maps}` : null,
    "",
  ]
    .filter((line) => line != null)
    .join("\n");
  setText("llms.txt", llms);

  const locBase = origin || "";
  const sitemap =
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    `  <url>\n` +
    `    <loc>${escapeHtml(locBase ? locBase + "/" : "/")}</loc>\n` +
    `    <lastmod>${today}</lastmod>\n` +
    `    <changefreq>weekly</changefreq>\n` +
    `    <priority>1.0</priority>\n` +
    `  </url>\n` +
    `  <url>\n` +
    `    <loc>${escapeHtml(locBase ? locBase + "/privacy.html" : "/privacy.html")}</loc>\n` +
    `    <lastmod>${today}</lastmod>\n` +
    `    <changefreq>yearly</changefreq>\n` +
    `    <priority>0.3</priority>\n` +
    `  </url>\n` +
    `  <url>\n` +
    `    <loc>${escapeHtml(locBase ? locBase + "/terms.html" : "/terms.html")}</loc>\n` +
    `    <lastmod>${today}</lastmod>\n` +
    `    <changefreq>yearly</changefreq>\n` +
    `    <priority>0.3</priority>\n` +
    `  </url>\n` +
    `</urlset>\n`;
  setText("sitemap.xml", sitemap);

  const manifest = {
    name,
    short_name: short,
    description: cleanText(description, 120),
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: String(siteData?.theme?.primary || "#0a0a0a"),
    icons: [
      {
        src: "/assets/favicon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
      {
        src: "/assets/apple-touch-icon.png",
        sizes: "180x180",
        type: "image/png",
        purpose: "any",
      },
    ],
  };
  setText("site.webmanifest", JSON.stringify(manifest, null, 2) + "\n");
}

function serializeSiteDataModule(siteData) {
  const json = escJson(siteData);
  return `/**
 * Business site data for this website.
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

const VISIT_ICON_PHONE =
  '<svg class="visit-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.37 1.9.72 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.35 1.85.59 2.81.72A2 2 0 0 1 22 16.92z"/></svg>';
const VISIT_ICON_EMAIL =
  '<svg class="visit-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 7 9-7"/></svg>';
const VISIT_ICON_MAP =
  '<svg class="visit-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s7-7.2 7-12a7 7 0 1 0-14 0c0 4.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/></svg>';

/**
 * Visit accordion Contact links: fill phone/email/maps or omit empty rows.
 */
function buildVisitContactLinksHtml({
  phone,
  phoneHref,
  email,
  emailHref,
  mapsUrl,
  address,
  mapsLabel,
}) {
  const rows = [];
  if (phone && phoneHref && /^tel:/i.test(phoneHref) && !/^tel:$/i.test(phoneHref)) {
    rows.push(
      `<a href="${escapeAttr(phoneHref)}">${VISIT_ICON_PHONE}${escapeHtml(phone)}</a>`
    );
  }
  if (email && emailHref && /^mailto:/i.test(emailHref) && !/^mailto:$/i.test(emailHref)) {
    rows.push(
      `<a href="${escapeAttr(emailHref)}">${VISIT_ICON_EMAIL}${escapeHtml(email)}</a>`
    );
  }
  const directionsLabel = mapsLabel || "Get directions";
  if (mapsUrl) {
    rows.push(
      `<a href="${escapeAttr(mapsUrl)}" target="_blank" rel="noopener noreferrer">${VISIT_ICON_MAP}${escapeHtml(
        directionsLabel
      )}</a>`
    );
  } else if (address) {
    rows.push(
      `<a href="#visit">${VISIT_ICON_MAP}${escapeHtml(directionsLabel)}</a>`
    );
  }
  return rows.length ? "\n                    " + rows.join("\n                    ") + "\n                  " : "";
}

/** Drop empty address-line contact anchors and empty Contact accordion panels. */
function applyVisitContactPanel(html, opts) {
  let out = String(html || "");
  const phone = cleanText(opts?.phone, 40);
  const email = cleanText(opts?.email, 120);
  const phoneHref = String(opts?.phoneHref || "");
  const emailHref = String(opts?.emailHref || "");
  const mapsUrl = cleanText(opts?.mapsUrl, 500);
  const address = cleanText(opts?.address, 200);
  const mapsLabel = cleanText(opts?.mapsLabel, 40) || "Get directions";

  const linksHtml = buildVisitContactLinksHtml({
    phone,
    phoneHref,
    email,
    emailHref,
    mapsUrl,
    address,
    mapsLabel,
  });

  out = out.replace(
    /(<div\b[^>]*class=["'][^"']*visit-contact-links[^"']*["'][^>]*>)([\s\S]*?)(<\/div>)/i,
    (_m, open, _inner, close) => open + (linksHtml || "") + close
  );

  // Hide the whole Contact drop when nothing usable remains.
  out = out.replace(
    /(<div\b[^>]*class=["'][^"']*visit-drop[^"']*["'][^>]*>\s*<button\b[^>]*id=["']visit-btn-contact["'][\s\S]*?<\/div>\s*<\/div>)/i,
    (block) => {
      if (linksHtml) return block.replace(/\s+hidden\b/gi, "");
      if (/\bhidden\b/i.test(block)) return block;
      return block.replace(/^(<div\b)/i, '$1 hidden aria-hidden="true"');
    }
  );

  // Address card: remove empty phone / email paragraphs (icons-only leftovers).
  if (!phone) {
    out = out.replace(
      /<p>\s*<a\b[^>]*data-ms-field=["']contact\.phoneHref["'][^>]*>[\s\S]*?<\/a>\s*<\/p>/gi,
      ""
    );
  }
  if (!email) {
    out = out.replace(
      /<p>\s*<a\b[^>]*data-ms-field=["']contact\.emailHref["'][^>]*>[\s\S]*?<\/a>\s*<\/p>/gi,
      ""
    );
  }

  return out;
}

/**
 * Privacy/terms in moonrise-template still ship demo "Puget" copy.
 * Rewrite that identity to the filled business so legal pages match the site.
 */
function personalizeLegalHtml(html, siteData) {
  let out = String(html || "");
  if (!/Puget|pugetbarbershop\.com|81 Pike St|hello@this website/i.test(out)) return out;

  const name = cleanText(siteData?.brand?.legalName || siteData?.brand?.name, 80) || "This business";
  const short =
    cleanText(siteData?.brand?.shortName || siteData?.brand?.logoText, 40) || shortBrand(name);
  const phone = cleanText(siteData?.contact?.phone, 40);
  const tel = cleanText(siteData?.contact?.phoneTel, 40) || phoneTel(phone);
  const email = cleanText(siteData?.contact?.email, 120);
  const address = cleanText(siteData?.contact?.address, 200);
  const phoneHref = tel ? `tel:+${tel.replace(/^\+/, "")}` : "#contact";
  const emailHref = email ? `mailto:${email}` : "#contact";
  const phoneLabel = phone || "Contact us";
  const emailLabel = email || "Contact us";
  const where = address || "our location listed on the home page";

  out = out.replace(
    /href=["']mailto:hello@pugetbarbershop\.com["'][^>]*>hello@pugetbarbershop\.com<\/a>/gi,
    `href="${escapeAttr(emailHref)}">${escapeHtml(emailLabel)}</a>`
  );
  out = out.replace(
    /href=["']tel:\+12063600078["'][^>]*>\(206\)\s*360-0078<\/a>/gi,
    `href="${escapeAttr(phoneHref)}">${escapeHtml(phoneLabel)}</a>`
  );
  out = out.replace(/hello@pugetbarbershop\.com/gi, escapeHtml(emailLabel));
  out = out.replace(/\(206\)\s*360-0078/g, escapeHtml(phoneLabel));
  out = out.replace(/Puget Barbershop Co\./g, escapeHtml(name));
  out = out.replace(/Puget Barbershop/g, escapeHtml(name));
  out = out.replace(/\bPuget\b/g, escapeHtml(short));
  out = out.replace(/https?:\/\/(?:www\.)?pugetbarbershop\.com/gi, "./");
  // Only rewrite leftover bare domains outside email-like tokens.
  out = out.replace(/(?<!@)pugetbarbershop\.com/gi, "this website");
  out = out.replace(/81 Pike St,\s*Seattle,\s*WA\s*98101/gi, escapeHtml(where));
  out = out.replace(
    /href=["']mailto:hello@this website["'][^>]*>hello@this website<\/a>/gi,
    `href="${escapeAttr(emailHref)}">${escapeHtml(emailLabel)}</a>`
  );
  out = out.replace(/hello@this website/gi, escapeHtml(emailLabel));
  out = out.replace(
    /<title>\s*Privacy Policy\s*[—-]\s*[^<]*<\/title>/i,
    `<title>Privacy Policy — ${escapeHtml(name)}</title>`
  );
  out = out.replace(
    /<title>\s*Terms of Service\s*[—-]\s*[^<]*<\/title>/i,
    `<title>Terms of Service — ${escapeHtml(name)}</title>`
  );
  return out;
}

/**
 * Replace the inner HTML of the first element that has attrName="attrValue".
 * Depth-walks to the matching close tag so nested </svg>, </figure>, </span>, etc.
 * cannot truncate the host (unlike a non-greedy regex to the first </...>).
 */
function replaceInnerByAttr(html, attrName, attrValue, innerHtml) {
  const src = String(html || "");
  const attr = String(attrName || "");
  const value = String(attrValue || "");
  if (!src || !attr) return src;

  const openRe = new RegExp(
    `<([a-zA-Z][\\w:-]*)\\b[^>]*\\b${attr.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}=["']${value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}["'][^>]*>`,
    "i"
  );
  const openMatch = openRe.exec(src);
  if (!openMatch) return src;

  const tagName = openMatch[1];
  const openStart = openMatch.index;
  const openEnd = openStart + openMatch[0].length;
  const openTag = openMatch[0];

  // Void / self-closing hosts have no inner HTML to replace.
  if (/\/>\s*$/.test(openTag) || /^(area|base|br|col|embed|hr|img|input|link|meta|param|source|track|wbr)$/i.test(tagName)) {
    return src;
  }

  const tagRe = new RegExp(`</?${tagName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b[^>]*>`, "gi");
  tagRe.lastIndex = openEnd;
  let depth = 1;
  let closeStart = -1;
  let closeEnd = -1;
  let m;
  while ((m = tagRe.exec(src))) {
    const token = m[0];
    if (/^<\//.test(token)) {
      depth -= 1;
      if (depth === 0) {
        closeStart = m.index;
        closeEnd = m.index + token.length;
        break;
      }
      continue;
    }
    // Sibling/nested opens of the same tag (ignore self-closing).
    if (!/\/>\s*$/.test(token)) depth += 1;
  }

  if (closeStart < 0) return src;
  return src.slice(0, openEnd) + innerHtml + src.slice(closeStart);
}

function buildServicesGridHtml(services) {
  return (services || [])
    .map(
      (svc) => `<button type="button" class="browse-item" data-service="${escapeAttr(svc.id)}" aria-haspopup="dialog">
              <span class="browse-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/></svg>
              </span>
              <span>${escapeHtml(svc.label || svc.title || "Service")}</span>
              <span class="browse-arrow" aria-hidden="true"></span>
            </button>`
    )
    .join("\n");
}

function buildServiceCatalogHtml(services) {
  const articles = (services || [])
    .map((svc) => {
      const points = (svc.points || [])
        .map((p) => `<li>${escapeHtml(p)}</li>`)
        .join("\n              ");
      return `<article>
            <h4>${escapeHtml(svc.title || svc.label || "Service")}</h4>
            <p>${escapeHtml(svc.copy || "")}</p>
            <ul>
              ${points}
            </ul>
          </article>`;
    })
    .join("\n");
  return `<h3>Service details</h3>\n${articles}`;
}

function buildFooterServicesHtml(services) {
  return (services || [])
    .map(
      (svc) =>
        `<li><a href="#services">${escapeHtml(svc.label || svc.title || "Service")}</a></li>`
    )
    .join("\n          ");
}

function buildGalleryHtml(gallery) {
  return (gallery || [])
    .filter((item) => item && /^https?:\/\//i.test(String(item.src || "")) && !isDeadMediaUrl(item.src))
    .map((item, i) => {
      const wide = item.wide || i === 0;
      const w = wide ? 1000 : 600;
      const h = wide ? 664 : 600;
      return `<figure class="gallery-item${wide ? " gallery-item-wide" : ""}">
            <img src="${escapeAttr(item.src || "")}" alt="${escapeAttr(item.alt || "")}" width="${w}" height="${h}" loading="lazy" decoding="async" />
          </figure>`;
    })
    .join("\n");
}

function buildReviewsTrackHtml(items) {
  return (items || [])
    .map((item) => {
      const author = cleanText(item.author, 60) || "Customer";
      const initial = author.charAt(0).toUpperCase() || "?";
      const stars = starString(item.rating);
      const starsHtml = stars
        ? `<span class="stars" aria-hidden="true">${escapeHtml(stars)}</span>`
        : `<span class="stars" aria-hidden="true" hidden></span>`;
      return `<article class="review-slide" data-carousel-slide>
              <p class="review-quote">${escapeHtml(item.quote || "")}</p>
              <footer class="review-author">
                <span class="review-slide-avatar" aria-hidden="true">${escapeHtml(initial)}</span>
                <span class="review-author-meta">
                  <span class="review-author-name">${escapeHtml(author)}</span>
                  ${starsHtml}
                </span>
              </footer>
            </article>`;
    })
    .join("\n");
}

function buildHoursHtml(hours) {
  return (hours || [])
    .map((row) => {
      const day = row.days || row.day || "";
      const time = row.hours || row.time || "";
      return `<li><span>${escapeHtml(day)}</span><span>${escapeHtml(time)}</span></li>`;
    })
    .join("\n");
}

function buildFaqHtml(faq) {
  const items = faq || [];
  const mid = Math.ceil(items.length / 2) || 1;
  const cols = [items.slice(0, mid), items.slice(mid)];
  return cols
    .map((colItems, colIndex) => {
      const inner = colItems
        .map((item, i) => {
          const idx = colIndex * mid + i + 1;
          return `<div class="faq-item">
                <button type="button" class="faq-trigger" aria-expanded="false" id="faq-btn-${idx}" aria-controls="faq-panel-${idx}">
                  <span class="faq-chevron" aria-hidden="true"></span>
                  ${escapeHtml(item.question || "")}
                </button>
                <div class="faq-answer" id="faq-panel-${idx}" role="region" aria-labelledby="faq-btn-${idx}">
                  <div class="faq-answer-inner">
                    <p>${escapeHtml(item.answer || "")}</p>
                  </div>
                </div>
              </div>`;
        })
        .join("\n");
      return `<div class="faq-col">\n${inner}\n            </div>`;
    })
    .join("\n");
}

function stripTemplateJsonLd(html) {
  return String(html || "").replace(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>[\s\S]*?<\/script>/gi, "");
}

/**
 * Apply full siteData personalization into template HTML without relying on client bind.
 */
function applySiteDataToHtml(html, siteData) {
  let out = String(html || "");
  const title = cleanText(siteData?.seo?.title || siteData?.brand?.name, 120);
  const desc = cleanText(siteData?.seo?.description || siteData?.brand?.description, 280);
  const name = cleanText(siteData?.brand?.name, 80);
  const heroImg = cleanText(siteData?.hero?.image, 900);
  const ogImage = cleanText(siteData?.seo?.ogImage || heroImg, 900);
  const theme = siteData?.theme?.primary || "#0a0a0a";
  const phone = cleanText(siteData?.contact?.phone, 40);
  const tel = cleanText(siteData?.contact?.phoneTel, 40) || phoneTel(phone);
  const email = cleanText(siteData?.contact?.email, 120);
  const address = cleanText(siteData?.contact?.address, 200);
  const mapsUrl = cleanText(siteData?.contact?.mapsUrl, 500);
  const embed =
    cleanText(siteData?.contact?.mapsEmbedUrl, 900) || mapsEmbedUrl(address, mapsUrl);
  const phoneHref = tel ? `tel:+${tel.replace(/^\+/, "")}` : "#contact";
  const emailHref = email ? `mailto:${email}` : "#";
  const mapsHref = mapsUrl || "#visit";
  let ctaHref = cleanText(siteData?.hero?.ctaHref, 120) || phoneHref;
  // Template ships bare href="tel:" for Contact us — never leave that dead.
  if (!ctaHref || /^tel:$/i.test(ctaHref) || /^tel:\s*$/i.test(ctaHref)) {
    ctaHref = phoneHref;
  }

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
  if (ogImage) {
    out = out.replace(
      /(<meta\s+property="og:image"\s+content=")[^"]*(")/i,
      `$1${escapeAttr(ogImage)}$2`
    );
    out = out.replace(
      /(<meta\s+name="twitter:image"\s+content=")[^"]*(")/i,
      `$1${escapeAttr(ogImage)}$2`
    );
  }
  out = out.replace(
    /(<meta\s+name="twitter:title"\s+content=")[^"]*(")/i,
    `$1${escapeAttr(title)}$2`
  );
  out = out.replace(
    /(<meta\s+name="twitter:description"\s+content=")[^"]*(")/i,
    `$1${escapeAttr(desc)}$2`
  );

  // Discovery / Moonrise injects LocalBusiness JSON-LD — drop template stub graph.
  out = stripTemplateJsonLd(out);

  if (heroImg) {
    const heroAlt = escapeAttr(cleanText(siteData?.hero?.imageAlt || name || "Business", 120));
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
  } else {
    out = out.replace(/<img\b[^>]*data-ms-hero-image[^>]*>/i, (tag) =>
      tag.replace(/\s+srcset=(["'])[\s\S]*?\1/i, "")
    );
  }

  out = replaceFieldText(out, "brand.logoText", siteData?.brand?.logoText || name);
  out = replaceFieldText(out, "brand.name", name);
  out = replaceFieldText(out, "brand.legalName", siteData?.brand?.legalName || name);
  out = replaceFieldText(out, "hero.headline", siteData?.hero?.headline || "");
  out = replaceFieldText(out, "hero.ctaLabel", siteData?.hero?.ctaLabel || "Contact us");
  // Brochure template caps .hero-body at 18ch (2–3 words). Widen so a 1–2 line pitch can read.
  if (!/id=["'](?:site|moonrise)-hero-copy["']/i.test(out)) {
    const heroStyle =
      `<style id="site-hero-copy">` +
      `.hero-copy{max-width:36rem}` +
      `.hero-body{max-width:min(34rem,36ch);font-size:clamp(1.4rem,3.2vw,1.95rem);line-height:1.28;margin-bottom:1.5rem;text-wrap:balance}` +
      `</style>`;
    if (/<\/head>/i.test(out)) out = out.replace(/<\/head>/i, `${heroStyle}</head>`);
    else out = heroStyle + out;
  } else {
    out = out.replace(/\bid=["']moonrise-hero-copy["']/gi, 'id="site-hero-copy"');
  }
  out = replaceFieldText(out, "contact.phone", phone);
  out = replaceFieldText(out, "contact.email", email);
  out = replaceFieldText(out, "contact.address", address);
  out = replaceFieldText(out, "visit.info", siteData?.visitInfo || "");
  out = replaceFieldText(out, "footer.tagline", siteData?.footerTagline || "");
  out = replaceFieldText(out, "services.heading", siteData?.servicesHeading || "Our services");
  out = replaceFieldText(out, "services.subtitle", siteData?.servicesSubtitle || "");
  out = replaceFieldText(out, "services.label", siteData?.servicesLabel || "Common requests");
  out = replaceFieldText(out, "reviews.heading", siteData?.reviews?.heading || "Reviews");
  out = replaceFieldText(out, "reviews.lead", siteData?.reviews?.lead || "");
  out = replaceFieldText(out, "reviews.mapsCtaLabel", siteData?.reviews?.mapsCtaLabel || "Open on Google Maps");

  // Href hooks
  out = out.replace(
    /(<a\b[^>]*data-ms-field=["']hero\.ctaHref["'][^>]*href=["'])[^"']*(["'])/gi,
    `$1${escapeAttr(ctaHref)}$2`
  );
  out = out.replace(
    /(<a\b[^>]*data-ms-field=["']contact\.phoneHref["'][^>]*href=["'])[^"']*(["'])/gi,
    `$1${escapeAttr(phoneHref)}$2`
  );
  out = out.replace(
    /(<a\b[^>]*data-ms-field=["']contact\.emailHref["'][^>]*href=["'])[^"']*(["'])/gi,
    `$1${escapeAttr(emailHref)}$2`
  );
  out = out.replace(
    /(<a\b[^>]*data-ms-field=["']contact\.mapsHref["'][^>]*href=["'])[^"']*(["'])/gi,
    `$1${escapeAttr(mapsHref)}$2`
  );

  // Always rewrite tel: CTAs. Empty href="tel:" (template default) is a dead control.
  out = out.replace(/href=["']tel:[^"']*["']/gi, `href="${escapeAttr(phoneHref)}"`);
  if (email) {
    out = out.replace(/href=["']mailto:[^"']*["']/gi, `href="${escapeAttr(emailHref)}"`);
  } else {
    out = out.replace(/href=["']mailto:["']/gi, `href="#contact"`);
  }

  // Visit accordion Contact rows + empty address lines.
  out = applyVisitContactPanel(out, {
    phone,
    phoneHref,
    email,
    emailHref,
    mapsUrl,
    address,
    mapsLabel: "Get directions",
  });

  const services = siteData?.services || [];
  out = replaceInnerByAttr(out, "data-ms-list", "services", "\n" + buildServicesGridHtml(services) + "\n          ");
  out = replaceInnerByAttr(
    out,
    "data-ms-list",
    "service-catalog",
    "\n" + buildServiceCatalogHtml(services) + "\n        "
  );
  out = replaceInnerByAttr(
    out,
    "data-ms-list",
    "footer-services",
    "\n          " + buildFooterServicesHtml(services) + "\n        "
  );

  const gallery = siteData?.gallery || [];
  if (gallery.length) {
    out = replaceInnerByAttr(out, "data-ms-list", "gallery", "\n" + buildGalleryHtml(gallery) + "\n        ");
    out = out.replace(/(<section\b[^>]*id=["']gallery["'][^>]*)\s+hidden(?:\s+aria-hidden=["']true["'])?/i, "$1");
  } else {
    out = out.replace(
      /(<section\b[^>]*id=["']gallery["'][^>]*)(>)/i,
      `$1 hidden aria-hidden="true"$2`
    );
  }

  const hours = siteData?.hours || [];
  if (hours.length) {
    out = replaceInnerByAttr(out, "data-ms-list", "hours", "\n" + buildHoursHtml(hours) + "\n            ");
    out = out.replace(/(\sdata-ms-hours-wrap)(?:\s+hidden)?/i, "$1");
  } else {
    out = out.replace(/(data-ms-hours-wrap)(?![^>]*\bhidden\b)/i, "$1 hidden");
  }

  const reviewItems = siteData?.reviews?.items || [];
  out = replaceInnerByAttr(
    out,
    "data-ms-list",
    "reviews",
    reviewItems.length ? "\n" + buildReviewsTrackHtml(reviewItems) + "\n            " : "\n            "
  );
  // Hide carousel only when empty; keep #reviews heading + Maps CTA.
  if (!reviewItems.length) {
    out = out.replace(
      /(<div\b[^>]*class=["'][^"']*review-carousel[^"']*["'][^>]*)(>)/i,
      (full, open, close) => (/hidden/i.test(open) ? full : `${open} hidden${close}`)
    );
  } else {
    out = out.replace(
      /(<div\b[^>]*class=["'][^"']*review-carousel[^"']*["'][^>]*)\s+hidden/i,
      "$1"
    );
  }
  // Never hide the whole reviews section when maps CTA / lead exist.
  out = out.replace(
    /(<section\b[^>]*id=["']reviews["'][^>]*)\s+hidden(?:\s+aria-hidden=["']true["'])?/i,
    "$1"
  );
  // Legacy mistaken #trust hide from older fills — ensure removed.
  out = out.replace(
    /(<section\b[^>]*id=["']trust["'][^>]*)\s+hidden(?:\s+aria-hidden=["']true["'])?/i,
    "$1"
  );

  const faq = siteData?.faq || [];
  if (faq.length) {
    out = replaceInnerByAttr(out, "data-ms-list", "faq", "\n" + buildFaqHtml(faq) + "\n          ");
  }

  // Map iframe — street address embed, never Seattle placeholder.
  out = out.replace(/<iframe\b[^>]*id=["']visit-map-frame["'][^>]*>[\s\S]*?<\/iframe>/i, (tag) => {
    let next = tag;
    const src = embed || "about:blank";
    if (/\ssrc=/i.test(next)) {
      next = next.replace(/\s+src=(["'])[\s\S]*?\1/i, ` src="${escapeAttr(src)}"`);
    } else {
      next = next.replace(/<iframe\b/i, `<iframe src="${escapeAttr(src)}"`);
    }
    next = next.replace(
      /\s+title=(["'])[\s\S]*?\1/i,
      ` title="${escapeAttr((name || "Business") + " on Google Maps")}"`
    );
    return next;
  });

  // Same-page nav: ./#section breaks opaque preview iframes and is unnecessary on a one-pager.
  out = out.replace(/\bhref=(["'])\.\/#([^"']*)\1/gi, "href=$1#$2$1");
  out = out.replace(/\bhref=(["'])\/#([^"']*)\1/gi, "href=$1#$2$1");
  out = out.replace(
    /(<a\b[^>]*\bclass=["'][^"']*\blogo\b[^"']*["'][^>]*\bhref=["'])(?:\.\/|\/)(["'])/gi,
    "$1#$2"
  );
  out = out.replace(
    /(<a\b[^>]*data-ms-field=["']brand\.logoText["'][^>]*\bhref=["'])(?:\.\/|\/)(["'])/gi,
    "$1#$2"
  );

  // Sticky hero can sit above the open menu for hit-testing; keep chrome clickable.
  if (!/data-ms-menu-hitfix=/i.test(out)) {
    const menuFix =
      `<style data-ms-menu-hitfix="1">` +
      `html.menu-open .hero{pointer-events:none}` +
      `html.menu-open .site-header,html.menu-open .menu-screen,html.menu-open .header-inner,html.menu-open .header-inner *{pointer-events:auto}` +
      `html.menu-open .menu-screen{z-index:5}` +
      `html.menu-open .header-inner{z-index:6}` +
      `</style>`;
    if (/<\/head>/i.test(out)) out = out.replace(/<\/head>/i, `${menuFix}</head>`);
    else out = menuFix + out;
  }

  return out;
}

/** @deprecated use applySiteDataToHtml */
function patchHtmlDocument(html, siteData) {
  return applySiteDataToHtml(html, siteData);
}

/**
 * Inline local CSS into HTML. JS stays as external module src (preview uses data: map).
 * Editor preview is sandboxed without allow-same-origin, so relative <link> CSS never loads.
 */
function inlineLocalCssOnly(html, files) {
  let out = String(html || "");
  const readText = (rel) => {
    const key = String(rel || "")
      .replace(/^\.\//, "")
      .replace(/^\//, "")
      .split("?")[0];
    const entry = files[key] || files["./" + key];
    if (!entry) return "";
    if (typeof entry === "string") return entry;
    if (entry.encoding === "base64" || entry.binary) return "";
    return String(entry.content || "");
  };

  const escapeStyleText = (css) =>
    String(css || "").replace(/<\/style/gi, "<\\/style");

  const replaceLink = (full, href) => {
    const path = String(href || "")
      .replace(/^\.\//, "")
      .replace(/^\//, "")
      .split("?")[0];
    if (!path || /^(https?:|data:|blob:)/i.test(path)) return full;
    const css = readText(path);
    if (!css) return full;
    return `<style data-ms-inline="${escapeAttr(path)}">\n${escapeStyleText(css)}\n</style>`;
  };

  // rel before href (template default)
  out = out.replace(
    /<link\b[^>]*rel=["']stylesheet["'][^>]*href=["']([^"']+)["'][^>]*>/gi,
    replaceLink
  );
  // href before rel
  out = out.replace(
    /<link\b[^>]*href=["']([^"']+)["'][^>]*rel=["']stylesheet["'][^>]*>/gi,
    replaceLink
  );

  // If any local stylesheet links remain, bundle every css/* file we have.
  if (/<link\b[^>]*rel=["']stylesheet["'][^>]*href=["'](?!https?:|data:|blob:)[^"']+["']/i.test(out)) {
    const chunks = [];
    for (const key of Object.keys(files || {})) {
      const path = String(key || "").replace(/^\.\//, "");
      if (!/\.css$/i.test(path)) continue;
      const css = readText(path);
      if (css) chunks.push(`/* ${path} */\n${escapeStyleText(css)}`);
    }
    if (chunks.length) {
      const bundle =
        `<style data-ms-inline-bundle="1">\n${chunks.join("\n\n")}\n</style>`;
      if (/<\/head>/i.test(out)) out = out.replace(/<\/head>/i, bundle + "\n</head>");
      else out = bundle + out;
      out = out.replace(
        /<link\b[^>]*rel=["']stylesheet["'][^>]*href=["'](?!https?:|data:|blob:)[^"']+["'][^>]*>/gi,
        ""
      );
    }
  }

  return out;
}

/**
 * Legacy full inline (CSS+JS). Kept for tests; generate path no longer uses inlined modules.
 */
function inlineLocalAssets(html, files) {
  let out = inlineLocalCssOnly(html, files);
  const readText = (rel) => {
    const key = String(rel || "").replace(/^\.\//, "");
    const entry = files[key];
    if (!entry) return "";
    if (entry.encoding === "base64" || entry.binary) return "";
    return String(entry.content || "");
  };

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
    let content = applySiteDataToHtml(fileEntryContent(files[page]), siteData);
    if (page === "privacy.html" || page === "terms.html" || page === "404.html") {
      content = personalizeLegalHtml(content, siteData);
    }
    files[page] = {
      content,
      encoding: "utf8",
      binary: false,
    };
  }

  applyPersonalizedMetaFiles(files, siteData);

  const indexHtml = fileEntryContent(files["index.html"]);
  // CSS-only inline fallback for environments without siteFiles; JS stays external.
  const previewHtml = inlineLocalCssOnly(indexHtml, files);

  return { files, siteData, previewHtml, indexHtml };
}

/**
 * Flatten filled files into a JSON-safe siteFiles map for projects.business_context.
 */
function siteFilesForStorage(files) {
  const out = {};
  for (const [path, entry] of Object.entries(files || {})) {
    if (!entry) continue;
    if (entry.binary || entry.encoding === "base64") {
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
  inlineLocalCssOnly,
  patchHtmlDocument,
  applySiteDataToHtml,
  personalizeLegalHtml,
  scrubBrokenRelativeHeroSrcset,
  mapsEmbedUrl,
  normalizeHoursRows,
};
