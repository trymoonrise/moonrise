/**
 * Gather real business enrichment for template fill.
 * Never invents reviews — only returns quotes found on the lead or public pages.
 */
"use strict";

function cleanText(value, max) {
  const text = String(value || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!max || text.length <= max) return text;
  return text.slice(0, max - 1).replace(/\s+\S*$/, "").trim();
}

function parseHoursList(hoursRaw) {
  const raw = cleanText(hoursRaw, 400);
  if (!raw || /copy open hours|hours might differ|suggest an edit/i.test(raw)) return [];
  const parts = raw
    .split(/(?:\n+|;|\s*\|\s*)/)
    .map((p) => p.trim())
    .filter(Boolean);
  if (parts.length >= 2) {
    return parts.slice(0, 14).map((line) => {
      const m = line.match(/^([A-Za-z]{3,9}(?:\s*[-–]\s*[A-Za-z]{3,9})?)\s*[:\-]?\s*(.+)$/);
      if (m) return { day: m[1].trim(), time: m[2].trim() };
      return { day: "", time: line };
    });
  }
  if (raw) return [{ day: "Hours", time: raw }];
  return [];
}

function reviewFromQuote(quote, rating, author) {
  const text = cleanText(quote, 320);
  if (!text || text.length < 12) return null;
  if (/^(n\/a|none|null|unknown)$/i.test(text)) return null;
  return {
    quote: text,
    author: cleanText(author, 60) || "Google review",
    rating: Number.isFinite(Number(rating)) && Number(rating) > 0 ? Number(rating) : null,
  };
}

/**
 * Pull correlated public review snippets from Maps/website HTML when present.
 * Returns only strings that look like real customer quotes.
 */
function looksLikeRealReviewBody(quote) {
  const text = String(quote || "").trim();
  if (text.length < 40 || text.length > 400) return false;
  if (/google maps|cookie|sign in|javascript|privacy|terms of|©|http/i.test(text)) return false;
  // Prefer sentence-like customer language; skip nav/UI chrome.
  if (!/[.!?…]/.test(text) && text.split(/\s+/).length < 10) return false;
  if (/^(menu|home|about|services|contact|directions)\b/i.test(text)) return false;
  return true;
}

function extractReviewQuotesFromHtml(html) {
  const src = String(html || "");
  if (!src || src.length < 200) return [];
  const found = [];
  const patterns = [
    /itemprop=["']reviewBody["'][^>]*>([^<]{40,400})</gi,
    /"reviewBody"\s*:\s*"((?:\\.|[^"\\]){40,400})"/g,
    /"text"\s*:\s*"((?:\\.|[^"\\]){40,400})"\s*,\s*"(?:author|name)"/g,
  ];
  for (const re of patterns) {
    let m;
    while ((m = re.exec(src)) && found.length < 6) {
      const quote = cleanText(
        m[1].replace(/\\n/g, " ").replace(/\\"/g, '"').replace(/\\u[\da-f]{4}/gi, " "),
        320
      );
      if (!looksLikeRealReviewBody(quote)) continue;
      if (found.some((f) => f.quote === quote)) continue;
      found.push({ quote, author: "Customer", rating: null });
    }
  }
  return found;
}

async function fetchPublicHtml(url) {
  const target = String(url || "").trim();
  if (!/^https?:\/\//i.test(target)) return "";
  try {
    const res = await fetch(target, {
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; MoonriseBot/1.0; +https://trymoonrise.com)",
        Accept: "text/html,application/xhtml+xml",
      },
      redirect: "follow",
      signal: AbortSignal.timeout(12_000),
    });
    if (!res.ok) return "";
    const text = await res.text();
    return text.slice(0, 400_000);
  } catch (_) {
    return "";
  }
}

/**
 * @param {object} ctx
 * @returns {Promise<{ hours: Array<{day:string,time:string}>, reviews: Array, photos: string[], rating: number|null, reviewCount: number|null }>}
 */
async function enrichBusinessFacts(ctx) {
  const hours = parseHoursList(ctx?.hours);
  const photos = [];
  const imageUrl = cleanText(ctx?.imageUrl || ctx?.image_url, 800);
  if (/^https?:\/\//i.test(imageUrl)) photos.push(imageUrl);
  if (Array.isArray(ctx?.photos)) {
    for (const p of ctx.photos) {
      const u = cleanText(p, 800);
      if (/^https?:\/\//i.test(u) && !photos.includes(u)) photos.push(u);
    }
  }

  const reviews = [];
  const leadQuote = reviewFromQuote(ctx?.reviewQuote || ctx?.review_quote, ctx?.rating);
  if (leadQuote) reviews.push(leadQuote);

  const rating = Number(ctx?.rating);
  const reviewCount = Number(ctx?.reviewCount ?? ctx?.review_count);

  // Optional scrape: Maps page and existing website for more real quotes only.
  const urls = [ctx?.mapsUrl, ctx?.website].filter((u) => /^https?:\/\//i.test(String(u || "")));
  for (const url of urls) {
    if (reviews.length >= 4) break;
    const html = await fetchPublicHtml(url);
    for (const item of extractReviewQuotesFromHtml(html)) {
      if (reviews.some((r) => r.quote === item.quote)) continue;
      reviews.push(item);
      if (reviews.length >= 4) break;
    }
  }

  return {
    hours,
    reviews,
    photos: photos.slice(0, 8),
    rating: Number.isFinite(rating) && rating > 0 ? rating : null,
    reviewCount: Number.isFinite(reviewCount) && reviewCount >= 0 ? reviewCount : null,
  };
}

module.exports = {
  cleanText,
  parseHoursList,
  enrichBusinessFacts,
  extractReviewQuotesFromHtml,
  reviewFromQuote,
};
