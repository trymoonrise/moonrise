"use strict";

const { scrubBrokenRelativeHeroSrcset, patchHtmlDocument } = require("../template-fill");

const sample = `<link rel="preload" as="image" href="assets/hero-barber-1600.jpg" imagesrcset="assets/hero-barber-800.jpg 800w" imagesizes="100vw" />
<img class="hero-media" data-ms-hero-image src="assets/hero-barber-1600.jpg" srcset="assets/hero-barber-800.jpg 800w, assets/hero-barber-1600.jpg 1600w" alt="x" />`;

const siteData = {
  brand: { name: "Town" },
  hero: {
    image: "https://images.unsplash.com/photo-1?auto=format&fit=crop&w=1600&q=80",
    imageSrcset: "",
    imageAlt: "Town hero",
  },
  seo: {
    title: "Town",
    description: "d",
    ogImage: "https://images.unsplash.com/photo-1?auto=format&fit=crop&w=1600&q=80",
  },
  theme: { primary: "#111" },
  reviews: { items: [{}] },
};

const patched = patchHtmlDocument(sample, siteData);
const scrubbed = scrubBrokenRelativeHeroSrcset(patched);
console.log(scrubbed);

if (/srcset=["']assets\//.test(scrubbed)) {
  console.error("FAIL still has relative srcset");
  process.exit(1);
}
if (!/src=["']https:\/\/images\.unsplash/.test(scrubbed)) {
  console.error("FAIL missing absolute src");
  process.exit(1);
}
if (/imagesrcset=/.test(scrubbed)) {
  console.error("FAIL preload imagesrcset remains");
  process.exit(1);
}
console.log("OK");
