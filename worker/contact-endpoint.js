/**
 * Detect contact form custom endpoint type from a pasted URL.
 */
function detectContactEndpoint(url) {
  const raw = String(url || "").trim();
  if (!raw) return { type: "invalid", url: "" };

  let parsed;
  try {
    parsed = new URL(raw);
  } catch (_) {
    return { type: "invalid", url: raw };
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return { type: "invalid", url: raw };
  }

  const host = parsed.hostname.toLowerCase();
  const pathname = parsed.pathname.toLowerCase();

  if (host.includes("formspree.io") && /\/f\/[a-z0-9]+/i.test(pathname)) {
    return { type: "formspree", url: raw };
  }

  if (
    (host.includes("discord.com") || host.includes("discordapp.com")) &&
    pathname.includes("/api/webhooks/")
  ) {
    return { type: "discord", url: raw };
  }

  if (host === "api.telegram.org" && pathname.includes("/sendmessage")) {
    const chatId = parsed.searchParams.get("chat_id");
    if (!chatId) {
      return { type: "telegram", url: raw, needsChatId: true };
    }
    return { type: "telegram", url: raw, chatId };
  }

  return { type: "webhook", url: raw };
}

function escapeHtmlText(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function hasContactForm(html) {
  return /<form[\s>]/i.test(String(html || ""));
}

function withDefaultContactFormContext(ctx, existingContext) {
  const prior =
    existingContext?.contactForm && typeof existingContext.contactForm === "object"
      ? existingContext.contactForm
      : null;
  return {
    ...(ctx && typeof ctx === "object" ? ctx : {}),
    contactForm: prior || {
      enabled: false,
      mode: "auto",
      notificationEmail: "",
      endpointUrl: "",
      endpointType: "",
    },
  };
}

function buildContactFormSection(meta) {
  const businessName = escapeHtmlText(
    String(meta?.businessName || meta?.business_name || "us").trim() || "us"
  );
  const phone = String(meta?.phone || "").trim();
  const phoneDigits = phone.replace(/[^\d+]/g, "");
  const phoneLink = phone
    ? `<p class="moonrise-contact-phone"><a href="tel:${escapeHtmlAttr(phoneDigits)}">${escapeHtmlText(phone)}</a></p>`
    : "";

  // Brochure flow: soft panel (same language as services), white fields, primary pill CTA.
  return (
    `\n<section id="contact" class="section moonrise-contact-section" aria-labelledby="moonrise-contact-heading">` +
    `<div class="container">` +
    `<div class="panel moonrise-contact-panel">` +
    `<p class="panel-label">Contact</p>` +
    `<h2 id="moonrise-contact-heading">Get in touch</h2>` +
    `<p class="panel-sub">Reach ${businessName}. Share a few details and we will get back to you shortly.</p>` +
    phoneLink +
    `<form class="moonrise-contact-form" method="post" action="#">` +
    `<div class="moonrise-contact-field"><label for="moonrise-contact-name">Name</label>` +
    `<input id="moonrise-contact-name" name="name" type="text" autocomplete="name" required placeholder="Your name"></div>` +
    `<div class="moonrise-contact-field"><label for="moonrise-contact-phone">Phone number</label>` +
    `<input id="moonrise-contact-phone" name="phone" type="tel" autocomplete="tel" required placeholder="(555) 123-4567"></div>` +
    `<div class="moonrise-contact-field"><label for="moonrise-contact-message">How can we help you?</label>` +
    `<textarea id="moonrise-contact-message" name="message" rows="4" required placeholder="Tell us what you need"></textarea></div>` +
    `<div class="moonrise-contact-actions"><button type="submit" class="btn btn-primary btn-lg moonrise-contact-submit">Send message</button></div>` +
    `</form></div></div></section>` +
    `<style id="moonrise-contact-style">` +
    `.moonrise-contact-section{padding:var(--section-pad-y,clamp(4.5rem,10vw,7.5rem)) 0;background:transparent;color:var(--color-text,var(--ink,#0a0a0a));font-family:var(--font-sans,inherit)}` +
    `.moonrise-contact-section .container{width:min(100% - 2 * var(--section-pad-x,clamp(1.25rem,4vw,2rem)),var(--max-width,1120px));margin-inline:auto}` +
    `.moonrise-contact-panel{display:grid;gap:0;max-width:40rem;margin-inline:auto;background:var(--color-primary-soft,var(--soft,#f3f4f6));border-radius:var(--radius-xl,28px);padding:clamp(1.75rem,4vw,2.75rem);box-sizing:border-box}` +
    `.moonrise-contact-panel .panel-label{margin:0 0 .55rem;font-size:.85rem;font-weight:600;letter-spacing:-0.01em;color:var(--color-text-muted,var(--muted,#6b7280))}` +
    `.moonrise-contact-panel h2{font-size:clamp(1.6rem,3vw,2rem);font-weight:700;letter-spacing:-0.03em;margin:0 0 .5rem;line-height:1.15}` +
    `.moonrise-contact-panel .panel-sub{margin:0 0 1.35rem;max-width:48ch;color:var(--color-text-muted,var(--muted,#6b7280));line-height:1.5}` +
    `.moonrise-contact-phone{margin:0 0 1.35rem}` +
    `.moonrise-contact-phone a{color:inherit;font-weight:700;letter-spacing:-0.01em;text-decoration:underline;text-underline-offset:.16em}` +
    `.moonrise-contact-phone a:hover{color:var(--color-text-muted,var(--muted,#6b7280))}` +
    `.moonrise-contact-form{display:grid;gap:.95rem;margin-top:.1rem}` +
    `.moonrise-contact-field{display:grid;gap:.4rem}` +
    `.moonrise-contact-field label{font-weight:600;font-size:.92rem;letter-spacing:-0.01em;color:inherit}` +
    `.moonrise-contact-field input,.moonrise-contact-field textarea{width:100%;box-sizing:border-box;min-height:2.85rem;padding:.9rem 1.05rem;border:0;border-radius:var(--radius-md,12px);background:var(--color-white,#fff);color:inherit;font:inherit;line-height:1.4;box-shadow:inset 0 0 0 1px var(--color-border,var(--line,rgba(10,10,10,.12)));outline:none;transition:box-shadow .2s var(--ease-out,ease),background .2s ease}` +
    `.moonrise-contact-field textarea{min-height:8rem;resize:vertical}` +
    `.moonrise-contact-field input::placeholder,.moonrise-contact-field textarea::placeholder{color:var(--color-text-soft,#9ca3af)}` +
    `.moonrise-contact-field input:hover,.moonrise-contact-field textarea:hover{box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--color-text,var(--ink,#0a0a0a)) 28%,transparent)}` +
    `.moonrise-contact-field input:focus,.moonrise-contact-field textarea:focus{box-shadow:inset 0 0 0 1px var(--color-primary,var(--ink,#0a0a0a)),0 0 0 3px color-mix(in srgb,var(--color-primary,var(--ink,#0a0a0a)) 12%,transparent)}` +
    `.moonrise-contact-actions{display:flex;justify-content:flex-start;margin-top:.45rem}` +
    `.moonrise-contact-form button.moonrise-contact-submit[type="submit"]{display:inline-flex;align-items:center;justify-content:center;width:auto;min-height:3.25rem;padding:1.05rem 2rem;border:0;border-radius:var(--radius-pill,999px);background:var(--color-primary,var(--accent,var(--ink,#0a0a0a)));color:var(--color-white,#fff);font:inherit;font-weight:700;font-size:1.05rem;line-height:1.2;cursor:pointer;box-shadow:0 10px 28px rgba(10,10,10,.22);transition:transform .45s var(--ease-out,ease),box-shadow .45s var(--ease-out,ease),filter .45s ease,background .45s ease}` +
    `.moonrise-contact-form button.moonrise-contact-submit[type="submit"]:hover{transform:translateY(-2px);filter:brightness(1.04);box-shadow:0 18px 40px rgba(10,10,10,.32)}` +
    `.moonrise-contact-form button.moonrise-contact-submit[type="submit"]:active{transform:translateY(0);filter:brightness(.98);box-shadow:0 6px 16px rgba(10,10,10,.2)}` +
    `@media(max-width:640px){.moonrise-contact-actions{display:block}.moonrise-contact-form button.moonrise-contact-submit[type="submit"]{width:100%}}` +
    `@media(prefers-reduced-motion:reduce){.moonrise-contact-form button.moonrise-contact-submit[type="submit"]:hover,.moonrise-contact-form button.moonrise-contact-submit[type="submit"]:active{transform:none;filter:none}}` +
    `</style>\n`
  );
}

function stripMoonriseContactBlocks(html) {
  let out = String(html || "");
  out = out.replace(/<section\b[^>]*\bmoonrise-contact-section\b[^>]*>[\s\S]*?<\/section>\s*/gi, "");
  out = out.replace(/<style\b[^>]*\bid=["']moonrise-contact-style["'][^>]*>[\s\S]*?<\/style>\s*/gi, "");
  // Legacy anonymous styles that only style the injected contact block.
  out = out.replace(
    /<style>(?:(?!<\/style>)[\s\S])*?\.moonrise-contact-(?:section|inner|form|field|submit)\s*\{[\s\S]*?<\/style>\s*/gi,
    ""
  );
  return out;
}

/**
 * Inject (or refresh) the standard contact section so it matches brochure panels.
 * Replaces a prior Moonrise contact block on republish; leaves other site forms alone.
 */
function ensureContactFormHtml(html, meta) {
  const section = buildContactFormSection(meta);
  let src = String(html || "");
  const hadMoonriseContact =
    /moonrise-contact-section/i.test(src) ||
    /id=["']moonrise-contact-style["']/i.test(src) ||
    /\.moonrise-contact-(?:section|form|submit)\s*\{/i.test(src);

  if (hadMoonriseContact) {
    src = stripMoonriseContactBlocks(src);
  } else if (hasContactForm(src)) {
    return src;
  }

  if (/<footer[\s>]/i.test(src)) {
    // Keep the whitespace or ">" that follows <footer so we never emit <footerclass=...>.
    return src.replace(/<footer([\s>])/i, section + "<footer$1");
  }
  if (/<\/body>/i.test(src)) {
    return src.replace(/<\/body>/i, section + "</body>");
  }
  return src + section;
}

function readContactFormConfig(project) {
  const ctx =
    project?.business_context && typeof project.business_context === "object"
      ? project.business_context
      : {};
  const raw = ctx.contactForm && typeof ctx.contactForm === "object" ? ctx.contactForm : null;
  if (!raw) return null;
  return {
    enabled: !!raw.enabled,
    mode: raw.mode === "custom" ? "custom" : "auto",
    notificationEmail: String(raw.notificationEmail || "").trim(),
    endpointUrl: String(raw.endpointUrl || "").trim(),
    endpointType: String(raw.endpointType || "").trim(),
  };
}

function escapeHtmlAttr(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;");
}

module.exports = {
  detectContactEndpoint,
  readContactFormConfig,
  escapeHtmlAttr,
  escapeHtmlText,
  hasContactForm,
  withDefaultContactFormContext,
  ensureContactFormHtml,
};
