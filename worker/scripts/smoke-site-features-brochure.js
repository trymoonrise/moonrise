const api = require("../../js/site-features");

const html =
  '<!doctype html><html><body><main>' +
  '<section id="reviews"></section>' +
  '<iframe id="visit-map-frame" src="about:blank"></iframe>' +
  "</main>" +
  '<footer class="site-footer">' +
  '<div class="container footer-grid">' +
  '<div class="footer-brand"><p>Brand</p></div>' +
  "<div><h3>Contact</h3><ul></ul></div>" +
  "<div><h3>Legal</h3><ul></ul></div>" +
  "</div></footer></body></html>";

const cfg = {
  social: {
    enabled: true,
    note: "",
    providers: {
      instagram: { on: true, value: "https://instagram.com/demo" },
      tiktok: { on: true, value: "https://www.tiktok.com/@demo" },
      facebook: { on: false, value: "" },
      youtube: { on: false, value: "" },
      x: { on: false, value: "" },
      linkedin: { on: false, value: "" },
      nextdoor: { on: false, value: "" },
      pinterest: { on: false, value: "" },
    },
  },
  maps: {
    enabled: true,
    note: "",
    providers: {
      google: { on: true, value: "120 Main St Austin" },
      apple: { on: false, value: "" },
      mapbox: { on: false, value: "" },
      waze: { on: false, value: "" },
    },
  },
  booking: {
    enabled: true,
    note: "Book online",
    providers: {
      cal: { on: true, value: "https://cal.com/demo" },
      square: { on: false, value: "" },
      calendly: { on: false, value: "" },
      acuity: { on: false, value: "" },
      setmore: { on: false, value: "" },
    },
  },
  reviews: {
    enabled: true,
    providers: {
      google: { on: true, value: "https://maps.google.com/?cid=1" },
      yelp: { on: false, value: "" },
      trustpilot: { on: false, value: "" },
      facebook: { on: false, value: "" },
    },
  },
};

function fail(msg) {
  console.error("FAIL:", msg);
  process.exit(1);
}

const out = api.applyToHtml(html, cfg);
if (!/id="social"/.test(out)) fail("missing #social section");
if (!/Follow/.test(out) || !/instagram\.com\/demo/.test(out)) fail("missing footer Follow links");
if (/id="maps"/.test(out)) fail("should skip #maps when visit-map-frame exists");
if ((out.match(/id="reviews"/g) || []).length !== 1) fail("should not duplicate #reviews");
if (!/id="booking"/.test(out)) fail("missing #booking section");
if (!/visit-map-frame[^>]*src="https:\/\/maps\.google\.com/.test(out)) fail("visit map not filled");
if (/site-connected-services/.test(out)) fail("legacy card grid still present");
if (!/moonrise-feature-section/.test(out)) fail("missing brochure section class");
if (!/moonrise-footer-social/.test(out)) fail("missing footer social column");

const off = api.applyToHtml(out, {
  social: {
    enabled: false,
    providers: {
      instagram: { on: false, value: "" },
      tiktok: { on: false, value: "" },
      facebook: { on: false, value: "" },
      youtube: { on: false, value: "" },
      x: { on: false, value: "" },
      linkedin: { on: false, value: "" },
      nextdoor: { on: false, value: "" },
      pinterest: { on: false, value: "" },
    },
  },
  maps: {
    enabled: false,
    providers: {
      google: { on: false, value: "" },
      apple: { on: false, value: "" },
      mapbox: { on: false, value: "" },
      waze: { on: false, value: "" },
    },
  },
  booking: {
    enabled: false,
    providers: {
      cal: { on: false, value: "" },
      square: { on: false, value: "" },
      calendly: { on: false, value: "" },
      acuity: { on: false, value: "" },
      setmore: { on: false, value: "" },
    },
  },
  reviews: {
    enabled: false,
    providers: {
      google: { on: false, value: "" },
      yelp: { on: false, value: "" },
      trustpilot: { on: false, value: "" },
      facebook: { on: false, value: "" },
    },
  },
});
if (/id="social"/.test(off) || /footer-social/.test(off) || /Follow/.test(off)) {
  fail("social section/footer should strip when disabled");
}
if (/id="booking"/.test(off) || /moonrise-feature-section/.test(off)) {
  fail("feature sections should strip when disabled");
}

console.log("OK — brochure sections + footer social");
