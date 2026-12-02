const https = require("https");

function get(url) {
  return new Promise((resolve, reject) => {
    const req = https.get(url, { headers: { "Cache-Control": "no-cache", Pragma: "no-cache" } }, (res) => {
      const chunks = [];
      res.on("data", (c) => chunks.push(c));
      res.on("end", () => {
        resolve({
          status: res.statusCode,
          headers: res.headers,
          body: Buffer.concat(chunks).toString("utf8"),
        });
      });
    });
    req.on("error", reject);
    req.setTimeout(30000, () => {
      req.destroy(new Error("timeout"));
    });
  });
}

async function main() {
  const checks = [];
  const editor = await get("https://trymoonrise.com/editor");
  const sf = (editor.body.match(/site-features\.js\?v=([^"']+)/) || [])[1] || "";
  const bj = (editor.body.match(/builder\.js\?v=([^"']+)/) || [])[1] || "";
  checks.push(["editor", editor.status, "sf=" + sf + " builder=" + bj]);

  const features = await get("https://trymoonrise.com/js/site-features.js?v=" + encodeURIComponent(sf || "probe"));
  checks.push([
    "site-features",
    features.status,
    "section=" + /moonrise-feature-section/.test(features.body) + " footer=" + /footer-social/.test(features.body),
  ]);

  const last = await get("https://trymoonrise.com/assets/last-commit.json");
  checks.push(["last-commit", last.status, last.body.trim().slice(0, 180)]);

  try {
    const worker = await get("https://trymoonrise.com/api/health");
    checks.push(["worker", worker.status, worker.body.trim().slice(0, 180)]);
  } catch (err) {
    checks.push(["worker", "ERR", String(err.message || err)]);
  }

  try {
    const lf = await get("https://leadfinder-search.onrender.com/health");
    checks.push(["leadfinder", lf.status, lf.body.trim().slice(0, 180)]);
  } catch (err) {
    checks.push(["leadfinder", "ERR", String(err.message || err)]);
  }

  for (const row of checks) console.log(row.join(" | "));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
