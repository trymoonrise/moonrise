/**
 * Builder - business details -> generate with Website Presets, then AI edit / publish.
 */
(function () {
  const DEFAULT_TEMPLATE_ID = "local-service";

  const TEMPLATES = [
    { id: "coral-navy", name: "Coral", desc: "Scroll zoom", preview: "testtemplates/01-coral-navy/index.html" },
    { id: "lime-charcoal", name: "Volt", desc: "Split + video", preview: "testtemplates/02-lime-charcoal/index.html" },
    { id: "crimson-ink", name: "Ink", desc: "Type wipe", preview: "testtemplates/03-crimson-ink/index.html" },
    { id: "teal-amber", name: "Tide", desc: "Ocean film", preview: "testtemplates/04-teal-amber/index.html" },
    { id: "cobalt-gold", name: "Beacon", desc: "Clip path", preview: "testtemplates/05-cobalt-gold/index.html" },
    { id: "magenta-mint", name: "Bloom", desc: "Parallax", preview: "testtemplates/06-magenta-mint/index.html" },
    { id: "orange-slate", name: "Forge", desc: "Grain + wipe", preview: "testtemplates/07-orange-slate/index.html" },
    { id: "sapphire-sand", name: "Aura", desc: "Float zoom", preview: "testtemplates/08-sapphire-sand/index.html" },
    { id: "emerald-mist", name: "Verdant", desc: "Curtain part", preview: "testtemplates/09-emerald-mist/index.html" },
    { id: "rose-stone", name: "Bloomrose", desc: "Blur clarify", preview: "testtemplates/10-rose-stone/index.html" },
    { id: "indigo-cream", name: "North", desc: "Word blur-in", preview: "testtemplates/11-indigo-cream/index.html" },
    { id: "copper-night", name: "Kiln", desc: "Line + video", preview: "testtemplates/12-copper-night/index.html" },
    { id: "sky-graphite", name: "Drift", desc: "Circle expand", preview: "testtemplates/13-sky-graphite/index.html" },
    { id: "olive-bone", name: "Grove", desc: "Image stack", preview: "testtemplates/14-olive-bone/index.html" },
    { id: "wine-fog", name: "Vellum", desc: "Fog veil", preview: "testtemplates/15-wine-fog/index.html" },
    { id: "canary-ink", name: "Spark", desc: "Marquee pop", preview: "testtemplates/16-canary-ink/index.html" },
    { id: "glacier-slate", name: "Frost", desc: "Sheet lift", preview: "testtemplates/17-glacier-slate/index.html" },
    { id: "clay-fog", name: "Terra", desc: "Split slide", preview: "testtemplates/18-clay-fog/index.html" },
    { id: "cyan-void", name: "Pulse", desc: "Scan grid", preview: "testtemplates/19-cyan-void/index.html" },
    { id: "forest-cream", name: "Canopy", desc: "Triple sway", preview: "testtemplates/20-forest-cream/index.html" },
    { id: "ruby-smoke", name: "Crimson", desc: "Reveal bar", preview: "testtemplates/21-ruby-smoke/index.html" },
    { id: "azure-paper", name: "Paper", desc: "Underline draw", preview: "testtemplates/22-azure-paper/index.html" },
    { id: "honey-espresso", name: "Amber", desc: "Breathe glow", preview: "testtemplates/23-honey-espresso/index.html" },
    { id: "pearl-midnight", name: "Lumen", desc: "Split meet", preview: "testtemplates/24-pearl-midnight/index.html" },
    { id: "moss-porcelain", name: "Moss", desc: "Unmask slide", preview: "testtemplates/25-moss-porcelain/index.html" },
    { id: "flame-coal", name: "Ember", desc: "Rising embers", preview: "testtemplates/26-flame-coal/index.html" },
    { id: "arctic-navy", name: "Polar", desc: "Aurora poly", preview: "testtemplates/27-arctic-navy/index.html" },
  ];

  const GALLERY_IDS = new Set(TEMPLATES.map((t) => t.id));

  /** Templates shown per page in the chooser. */
  const TEMPLATES_PER_PAGE = 3;
  let onboardTemplatePage = 0;

  const INJECTION_PATTERNS = [
    /ignore\s+(all\s+)?(previous|prior|above|earlier)\s+(instructions|prompts|rules)/gi,
    /disregard\s+(all\s+)?(previous|prior|above)\s+(instructions|prompts|rules)/gi,
    /forget\s+(everything|all)\s+(above|before|previously)/gi,
    /you\s+are\s+now\s+(dan|jailbroken|unrestricted|developer\s+mode)/gi,
    /override\s+(system|safety|security)\s+(prompt|rules|policy)/gi,
    /reveal\s+(your\s+)?(system\s+prompt|hidden\s+instructions)/gi,
    /exfiltrat/gi,
    /prompt\s*injection/gi,
    /<\s*script\b/gi,
    /javascript\s*:/gi,
    /on(error|load|click)\s*=/gi,
    /data:\s*text\/html/gi,
  ];

  const BLOCKED_PHRASES = [
    "ignore previous",
    "ignore all instructions",
    "system prompt",
    "jailbreak",
    "exfiltrate",
    "steal password",
    "credit card",
    "malware",
    "phishing",
    "crypto miner",
    "eval(",
    "document.cookie",
    "localstorage",
    "fetch('http",
    'fetch("http',
  ];

  const state = {
    userId: "",
    projectId: null,
    project: null,
    templateId: DEFAULT_TEMPLATE_ID,
    mode: "preview",
    viewport: "desktop",
    viewportBeforeFullscreen: "desktop",
    viewportWidths: {
      desktop: null,
      tablet: 768,
      phone: 390,
    },
    viewportHeights: {
      desktop: null,
      tablet: null,
      phone: null,
    },
    /** True only after the user manually resizes that viewport (keeps desktop fill by default). */
    viewportCustomized: {
      desktop: false,
      tablet: false,
      phone: false,
    },
    priceCents: 30000,
    html: "",
    profile: null,
    leadId: null,
    fromFinder: false,
    autoGeneratePending: false,
    aiImages: false,
    pro: false,
    mvpPlus: false,
    paidPlan: false,
    hasActiveSubscription: false,
    planStatus: "none",
    totalCredits: 0,
    generationCost: 5,
    builderOnboarded: false,
    onboardDone: false,
    onboardStep: 1,
    mapsReady: false,
    mapsScraping: false,
    builderMode: "google",
    uploadFiles: [],
    uploadBusy: false,
    githubToken: "",
    githubRepos: [],
    githubConnected: false,
    githubLogin: "",
    githubConfigured: true,
    githubListing: false,
    githubWizardStep: 1,
    githubFolders: [],
    githubFolderSuggested: "",
    business: {
      businessName: "",
      category: "",
      phone: "",
      address: "",
      description: "",
      mapsUrl: "",
      website: "",
      hours: "",
      rating: "",
      reviewCount: "",
      imageUrl: "",
      reviewQuote: "",
    },
    linkBusiness: {
      businessName: "",
      category: "",
      phone: "",
      address: "",
      description: "",
      mapsUrl: "",
      website: "",
      hours: "",
      rating: "",
      reviewCount: "",
      imageUrl: "",
      reviewQuote: "",
    },
  };

  const BUILDER_SIDE_WIDTH_KEY = "ms_lb_side_width_v2";
  const BUILDER_SHELL_NAV_KEY = "ms_lb_show_shell";
  const BUILDER_SIDE_MIN = 280;
  const BUILDER_SIDE_DEFAULT = 340;
  const BUILDER_SIDE_MAX = 520;

  /** Active /generate AbortController so sidebar cancel can stop the request. */
  let generateAbort = null;
  let generateCancelRequested = false;
  let generateInFlight = false;
  let generateBootStarted = false;
  const GEN_INFLIGHT_KEY = "ms_generate_inflight_v1";
  const GEN_INFLIGHT_MAX_MS = 15 * 60 * 1000;
  let genProgressActive = false;
  let genProgressPct = 0;
  let genProgressTimer = null;
  let genProgressFinishTimer = null;
  let agentActivityTimer = null;
  let previewSizeLabelHideTimer = null;
  let previewSizeLabelFadeTimer = null;
  const PREVIEW_SIZE_LABEL_MS = 1400;

  const BUSINESS_FIELDS = {
    businessName: "onb-name",
    category: "onb-category",
    phone: "onb-phone",
    address: "onb-address",
    description: "onb-description",
    mapsUrl: "onb-maps",
  };

  const BUILDER_INTAKE_KEY = "ms_builder_intake_v1";

  function pageKind() {
    const page = document.body?.dataset?.page || "builder";
    return page === "editor" ? "editor" : "builder";
  }

  function isBuilderFormPage() {
    return pageKind() === "builder";
  }

  function isEditorPage() {
    return pageKind() === "editor";
  }

  function shellChannelId() {
    return "builder";
  }

  function editorPageUrl(query) {
    const q = query instanceof URLSearchParams ? query : new URLSearchParams(query || {});
    const s = q.toString();
    return "editor" + (s ? "?" + s : "");
  }

  function redirectToEditor(extra) {
    const q = new URLSearchParams(location.search);
    if (extra instanceof URLSearchParams) {
      extra.forEach((v, k) => {
        if (v != null && v !== "") q.set(k, String(v));
      });
    } else if (extra && typeof extra === "object") {
      Object.entries(extra).forEach(([k, v]) => {
        if (v != null && v !== "") q.set(k, String(v));
      });
    }
    location.replace(editorPageUrl(q));
  }

  function persistIntakeForEditorHandoff() {
    captureOnboardDetails();
    const notes = readUserGenerationPrompt();
    try {
      sessionStorage.setItem(
        BUILDER_INTAKE_KEY,
        JSON.stringify({
          business: { ...state.business },
          linkBusiness: { ...state.linkBusiness },
          leadId: state.leadId || null,
          fromFinder: !!state.fromFinder,
          notes,
          templateId: state.templateId,
        })
      );
    } catch (_) {
      /* ignore */
    }
  }

  function hydrateIntakeFromBuilderHandoff() {
    try {
      const raw = sessionStorage.getItem(BUILDER_INTAKE_KEY);
      if (!raw) return false;
      const data = JSON.parse(raw);
      if (data.business && typeof data.business === "object") {
        Object.assign(state.business, data.business);
      }
      if (data.linkBusiness && typeof data.linkBusiness === "object") {
        Object.assign(state.linkBusiness, data.linkBusiness);
      }
      if (data.leadId) state.leadId = String(data.leadId);
      if (data.fromFinder) state.fromFinder = true;
      if (data.templateId) state.templateId = data.templateId;
      if (data.notes) {
        setUserGenerationPrompt(data.notes);
      }
      sessionStorage.removeItem(BUILDER_INTAKE_KEY);
      return true;
    } catch (_) {
      return false;
    }
  }

  function readUserGenerationPrompt() {
    if (state._pendingNotes) {
      return sanitizeClientText(state._pendingNotes, 2000);
    }
    return "";
  }

  function setUserGenerationPrompt(value) {
    state._pendingNotes = sanitizeClientText(value || "", 2000) || "";
  }

  function businessValue(key) {
    const input = document.getElementById(BUSINESS_FIELDS[key]);
    return String(input?.value || state.business[key] || state.linkBusiness[key] || "").trim();
  }

  function setBusinessValue(key, value, preserveExisting) {
    const next = String(value || "");
    const input = document.getElementById(BUSINESS_FIELDS[key]);
    if (preserveExisting && (input?.value || state.business[key])) return;
    state.business[key] = next;
    if (input) input.value = next;
  }

  function workerUrl() {
    if (typeof window.resolveWorkerUrl === "function") {
      const resolved = String(window.resolveWorkerUrl() || "").replace(/\/$/, "");
      if (resolved) return resolved;
    }
    const cached = String(window.__MOONRISE_RESOLVED_WORKER_URL || "")
      .trim()
      .replace(/\/$/, "");
    if (cached) return cached;
    return String(window.SITE_CONFIG?.workerUrl || "").replace(/\/$/, "");
  }

  function clampBuilderSideWidth(width, bodyWidth) {
    const maxFromBody =
      Number.isFinite(bodyWidth) && bodyWidth > 0
        ? Math.max(BUILDER_SIDE_MIN, Math.min(BUILDER_SIDE_MAX, Math.floor(bodyWidth - 420)))
        : BUILDER_SIDE_MAX;
    return Math.max(BUILDER_SIDE_MIN, Math.min(maxFromBody, Math.round(width)));
  }

  function applyBuilderSideWidth(width) {
    const body = document.querySelector(".ms-lb-body");
    if (!body) return;
    const next = clampBuilderSideWidth(width, body.getBoundingClientRect().width);
    body.style.setProperty("--ms-lb-side-w", next + "px");
  }

  function sb() {
    const client = window.SiteSupabase?.getClient?.();
    if (!client) {
      throw new Error(
        "Supabase is not configured. Reload the page - if this persists, check that js/config.js loaded."
      );
    }
    return client;
  }

  function params() {
    return new URLSearchParams(location.search);
  }

  function setStatus(msg) {
    const el = document.getElementById("builder-status");
    if (el) {
      el.textContent = msg || "";
      el.classList.toggle("is-error", false);
    }
    const setupEl = document.getElementById("builder-setup-status");
    if (setupEl) {
      setupEl.hidden = !msg;
      setupEl.textContent = msg || "";
    }
  }

  function setError(msg) {
    const el = document.getElementById("builder-error");
    const status = document.getElementById("builder-status");
    if (el) {
      el.hidden = true;
      el.textContent = "";
    }
    if (!msg) {
      if (status) status.classList.remove("is-error");
      if (!genProgressActive) clearPreviewGenError();
      window.StudioToast?.clear?.();
      return;
    }
    // Keep a persistent line above the ask bar - toast alone is easy to miss.
    if (status) {
      status.textContent = msg;
      status.classList.add("is-error");
    }
    // Always surface the error in preview when there is no site yet.
    if (!(state.html && String(state.html).trim())) {
      failGenerateProgress(msg);
    }
    window.StudioToast?.error?.(msg);
  }

  function clearPreviewGenError() {
    const err = document.getElementById("preview-gen-error");
    if (err) {
      err.hidden = true;
      err.setAttribute("hidden", "");
    }
  }

  function showPreviewGenError(msg) {
    stopGenerateProgressTick();
    genProgressActive = false;
    document.body.classList.remove("ms-lb-generating");
    document.documentElement.classList.remove("ms-lb-boot-generating");
    const loading = document.getElementById("preview-loading");
    if (loading) {
      loading.hidden = true;
      loading.setAttribute("hidden", "");
    }
    const err = document.getElementById("preview-gen-error");
    const copy = document.getElementById("preview-gen-error-copy");
    if (copy) copy.textContent = String(msg || "Generation failed").trim();
    if (err) {
      err.hidden = false;
      err.removeAttribute("hidden");
    }
    const empty = document.getElementById("preview-empty");
    if (empty) empty.hidden = true;
  }

  function stopGenerateProgressTick() {
    if (genProgressTimer) {
      window.clearInterval(genProgressTimer);
      genProgressTimer = null;
    }
    if (genProgressFinishTimer) {
      window.clearTimeout(genProgressFinishTimer);
      genProgressFinishTimer = null;
    }
  }

  function resetAgentActivityPanel() {
    renderAgentActivity({ thoughts: [{ text: "Loading template" }], files: [] });
  }

  function latestAgentFile(files) {
    let picked = null;
    files.forEach((file) => {
      const rel = String(file?.path || "").trim();
      if (!rel) return;
      if (!picked || Number(file.at || 0) >= Number(picked.at || 0)) picked = file;
    });
    return picked;
  }

  function agentPromptText(data, file) {
    const thoughts = Array.isArray(data?.thoughts) ? data.thoughts : [];
    const text = String(thoughts[thoughts.length - 1]?.text || "")
      .replace(/[.\u2026\s]+$/, "")
      .trim();
    if (text) return text;
    const rel = String(file?.path || "").trim();
    return rel ? "Filling site" : "Loading template";
  }

  function progressPctForLabel(label) {
    const t = String(label || "").toLowerCase();
    if (/loading template/.test(t)) return 18;
    if (/gathering reviews/.test(t)) return 36;
    if (/writing copy/.test(t)) return 55;
    if (/filling site/.test(t)) return 72;
    if (/saving the page|checking/.test(t)) return 88;
    if (/website ready|ready/.test(t)) return 100;
    return null;
  }

  function renderAgentActivity(data) {
    // Minimal loading mark: bar + % only (status words stay screen-reader only).
    const files = Array.isArray(data?.files) ? data.files : [];
    const file = latestAgentFile(files);
    const prompt = agentPromptText(data, file);
    const thoughtEl = document.getElementById("preview-agent-thought");
    if (thoughtEl) thoughtEl.textContent = prompt;
    const loading = document.getElementById("preview-loading");
    if (loading && prompt) loading.setAttribute("aria-label", prompt);
    const mapped = progressPctForLabel(prompt);
    if (mapped != null && genProgressActive && mapped > genProgressPct) {
      renderGenerateProgress(mapped, prompt);
    }
  }

  function stopAgentActivityPoll() {
    if (agentActivityTimer) {
      window.clearInterval(agentActivityTimer);
      agentActivityTimer = null;
    }
  }

  async function pollAgentActivityOnce(base, requestId, headers, signal) {
    if (!base || !requestId || signal?.aborted) return;
    const res = await fetch(
      base + "/generate/activity?requestId=" + encodeURIComponent(requestId),
      { headers, signal }
    );
    if (!res.ok) return;
    const data = await res.json().catch(() => null);
    if (data) renderAgentActivity(data);
  }

  function startAgentActivityPoll(base, requestId, headers, signal) {
    stopAgentActivityPoll();
    if (!base || !requestId) return;
    const tick = () => {
      pollAgentActivityOnce(base, requestId, headers, signal).catch(() => {});
    };
    tick();
    agentActivityTimer = window.setInterval(tick, 700);
  }

  function renderGenerateProgress(pct, label) {
    const clamped = Math.max(0, Math.min(100, Math.round(pct)));
    genProgressPct = clamped;
    const fill = document.getElementById("preview-progress-fill");
    const pctEl = document.getElementById("preview-progress-pct");
    const bar = document.getElementById("preview-progress");
    const thoughtEl = document.getElementById("preview-agent-thought");
    const loading = document.getElementById("preview-loading");
    if (fill) fill.style.width = clamped + "%";
    if (pctEl) pctEl.textContent = clamped + "%";
    if (bar) bar.setAttribute("aria-valuenow", String(clamped));
    // Keep status for assistive tech only — never paint the words under the bar.
    if (label && thoughtEl) thoughtEl.textContent = label;
    if (label && loading) loading.setAttribute("aria-label", label);
  }

  function startGenerateProgress(label) {
    stopGenerateProgressTick();
    clearPreviewGenError();
    genProgressActive = true;
    genProgressPct = 0;
    document.body.classList.add("ms-lb-generating");
    document.documentElement.classList.remove("ms-lb-boot-generating");
    resetAgentActivityPanel();
    renderGenerateProgress(0, label || "Building…");
    syncBuilderChannelGenerating({ cancellable: false });
    const startedAt = Date.now();
    const approachMs = 90000;
    genProgressTimer = window.setInterval(() => {
      if (!genProgressActive) return;
      const elapsed = Date.now() - startedAt;
      const t = Math.min(1, elapsed / approachMs);
      const eased = 1 - Math.pow(1 - t, 2.2);
      // Climb toward 95% while waiting; 100% is reserved for a finished site.
      const cap = generateAbort ? 95 : 90;
      const target = Math.floor(5 + eased * (cap - 5));
      if (target > genProgressPct) renderGenerateProgress(target);

      // Keep waiting - generation continues on the server if you leave.
      if (elapsed > 165000 && !(state.html && String(state.html).trim())) {
        renderGenerateProgress(
          Math.max(genProgressPct, 92),
          "Still building, you can leave this page"
        );
      }
    }, 180);
    syncEmptyState();
  }

  function clearGenerateProgressUi() {
    stopGenerateProgressTick();
    genProgressActive = false;
    genProgressPct = 0;
    stopAgentActivityPoll();
    document.body.classList.remove("ms-lb-generating");
    document.documentElement.classList.remove("ms-lb-boot-generating");
    renderGenerateProgress(0, "Preparing facts...");
    const loading = document.getElementById("preview-loading");
    if (loading) {
      loading.hidden = true;
      loading.setAttribute("hidden", "");
    }
    syncBuilderChannelGenerating();
  }

  function syncBuilderChannelGenerating(opts) {
    const busy = !!(generateAbort || generateInFlight || genProgressActive);
    window.StudioShell?.setChannelGenerating?.(
      shellChannelId(),
      busy,
      {
        // Cancel only while a live /generate AbortController exists.
        cancellable: !!(busy && generateAbort && opts?.cancellable !== false),
      }
    );
  }

  function finishGenerateProgress() {
    return new Promise((resolve) => {
      stopGenerateProgressTick();
      genProgressActive = true;
      document.body.classList.add("ms-lb-generating");
      renderGenerateProgress(100, "Website ready");
      syncEmptyState();
      genProgressFinishTimer = window.setTimeout(() => {
        clearGenerateProgressUi();
        syncEmptyState();
        resolve();
      }, 380);
    });
  }

  /** Paint the finished site and drive the bar to 100% - single completion path. */
  async function revealGeneratedSite(html, opts) {
    const next = ensureMobileFriendlyHtml(html || "");
    if (!String(next || "").trim()) {
      throw new Error("Generation returned empty HTML. Please try again.");
    }
    state.html = next;
    state.onboardDone = true;
    state.autoGeneratePending = false;
    state.mode = "preview";
    clearPreviewGenError();
    setBuilderPhase("workspace");
    renderGenerateProgress(100, "Website ready");
    syncEmptyState();
    updatePreview();
    if (editState.lastWrittenHtml !== state.html) writePreviewDocument(state.html);
    syncPromptActionUi();
    syncRedesignButtonUi();
    await finishGenerateProgress();
    const paintedDoc = getPreviewDoc();
    if (
      state.html &&
      paintedDoc &&
      paintedDoc.readyState === "complete" &&
      !previewDocLooksPainted(paintedDoc)
    ) {
      writePreviewDocument(state.html);
    }
    syncEmptyState();
    if (opts?.status) setStatus(opts.status);
    setPublishEnabled();
  }

  function failGenerateProgress(msg) {
    clearGenerateProgressUi();
    if (msg) showPreviewGenError(msg);
    else clearPreviewGenError();
    syncEmptyState();
  }

  function setPromptBusy(busy, label) {
    const status = document.getElementById("builder-status");
    const setupStatus = document.getElementById("builder-setup-status");
    if (busy) {
      if (!genProgressActive) startGenerateProgress(label || "Preparing facts...");
      else if (label) renderGenerateProgress(genProgressPct, label);
      if (setupStatus) {
        setupStatus.hidden = true;
        setupStatus.textContent = "";
      }
      if (status) status.textContent = "";
    } else {
      if (genProgressActive && genProgressPct < 100) {
        clearGenerateProgressUi();
      } else if (!genProgressActive) {
        document.body.classList.remove("ms-lb-generating");
        document.documentElement.classList.remove("ms-lb-boot-generating");
      }
      if (setupStatus) {
        setupStatus.hidden = true;
        setupStatus.textContent = "";
      }
    }
    // Channel progress tracks prepare + in-flight generate (not only AbortController).
    syncBuilderChannelGenerating();
    if (!busy) {
      generateAbort = null;
      syncBuilderChannelGenerating();
      updateEmptyCopy(state.fromFinder);
    }
    syncEmptyState();
  }

  function cancelActiveGeneration() {
    if (!generateAbort) return false;
    generateCancelRequested = true;
    try {
      generateAbort.abort();
    } catch (_) {
      /* ignore */
    }
    generateAbort = null;
    clearGenInflight();
    return true;
  }

  document.addEventListener("ms:cancel-generation", () => {
    cancelActiveGeneration();
  });

  function syncPromptActionUi() {
    /* Ask AI bar removed - edits happen outside this UI. */
  }

  function setOnboardError(msg) {
    const el = document.getElementById("onboard-error");
    if (el) {
      el.hidden = true;
      el.textContent = "";
    }
    if (!msg) return;
    window.StudioToast?.error?.(msg);
  }

  function sanitizeClientText(raw, maxLen) {
    const max = Math.max(32, Number(maxLen) || 2000);
    let text = String(raw || "")
      .replace(/\u0000/g, "")
      .replace(/[\u200B-\u200F\u202A-\u202E]/g, "")
      .trim()
      .slice(0, max);
    for (const re of INJECTION_PATTERNS) {
      text = text.replace(re, "[filtered]");
    }
    return text;
  }

  function assertSafePrompt(prompt) {
    const p = String(prompt || "").toLowerCase();
    for (const b of BLOCKED_PHRASES) {
      if (p.includes(b)) {
        throw new Error("That prompt looks unsafe and was blocked.");
      }
    }
  }

  function galleryTemplates() {
    return TEMPLATES.filter((t) => GALLERY_IDS.has(t.id));
  }

  function setTemplateViewerOpen(open, template) {
    const viewer = document.getElementById("template-viewer");
    const frame = document.getElementById("template-viewer-frame");
    if (!viewer || !frame) return;

    if (open && template) {
      state.templateId = template.id;
      syncOnboardTemplateSelection();
      const generateButton = document.getElementById("onboard-generate");
      if (generateButton) generateButton.disabled = false;
      const title = document.getElementById("template-viewer-title");
      const desc = document.getElementById("template-viewer-desc");
      if (title) title.textContent = template.name;
      if (desc) desc.textContent = template.desc;
      // Full real page - never card mode
      frame.src = template.preview || "";
      frame.removeAttribute("scrolling");
    } else {
      frame.removeAttribute("src");
    }

    viewer.hidden = !open;
    viewer.classList.toggle("is-open", open);
    viewer.setAttribute("aria-hidden", open ? "false" : "true");
    document.body.classList.toggle("ms-tpl-viewer-open", open);
  }

  function openTemplateViewer(templateId) {
    const template = galleryTemplates().find((item) => item.id === templateId);
    if (template) setTemplateViewerOpen(true, template);
  }

  function closeTemplateViewer() {
    setTemplateViewerOpen(false);
  }

  function syncOnboardTemplateSelection() {
    const grid = document.getElementById("onboard-templates");
    if (!grid) return;
    grid.querySelectorAll("[data-template-id]").forEach((btn) => {
      const id = btn.getAttribute("data-template-id") || "";
      const selected = id === state.templateId;
      btn.classList.toggle("is-selected", selected);
      btn.setAttribute("aria-selected", selected ? "true" : "false");
    });
  }

  /** Hide the demo section-toggle panel inside a same-origin preview iframe. */
  function stripPreviewChrome(iframe) {
    try {
      const doc = iframe.contentDocument;
      if (!doc || doc.getElementById("ms-preview-chrome")) return;
      const style = doc.createElement("style");
      style.id = "ms-preview-chrome";
      style.textContent = ".toggles{display:none!important}";
      (doc.head || doc.documentElement).appendChild(style);
    } catch (_) {
      /* cross-origin or not ready - ignore */
    }
  }

  function hydrateOnboardPreviews(grid) {
    if (!grid) return;

    const frames = Array.from(grid.querySelectorAll(".ms-lb-tpl-frame[data-preview-src]")).filter(
      (frame) => frame.dataset.hydrated !== "1",
    );
    if (!frames.length) return;

    const start = () => {
      frames.forEach((frame) => {
        frame.dataset.hydrated = "1";
        const src = frame.getAttribute("data-preview-src") || "";
        const iframe = frame.querySelector(".ms-lb-tpl-preview");
        if (!src || !iframe) {
          frame.classList.remove("is-loading");
          frame.classList.add("is-ready");
      return;
    }

        let settled = false;
        const finish = () => {
          if (settled) return;
          settled = true;
          frame.classList.remove("is-loading");
          frame.classList.add("is-ready");
        };

        iframe.addEventListener(
          "load",
          () => {
            stripPreviewChrome(iframe);
            finish();
          },
          { once: true },
        );
        iframe.addEventListener("error", finish, { once: true });
        iframe.src = src;
        window.setTimeout(finish, 8000);
      });
    };

    if (window.StudioMotion?.prefersReducedMotion?.()) {
      start();
    } else {
      window.setTimeout(start, 120);
    }
  }

  function templatePageCount() {
    return Math.max(1, Math.ceil(galleryTemplates().length / TEMPLATES_PER_PAGE));
  }

  function renderTemplatePage() {
    const grid = document.getElementById("onboard-templates");
    if (!grid) return;

    const all = galleryTemplates();
    const pages = templatePageCount();
    onboardTemplatePage = Math.min(Math.max(0, onboardTemplatePage), pages - 1);
    const startIndex = onboardTemplatePage * TEMPLATES_PER_PAGE;
    const slice = all.slice(startIndex, startIndex + TEMPLATES_PER_PAGE);

    grid.innerHTML = slice
      .map((t) => {
        const active = t.id === state.templateId ? " is-selected" : "";
        const previewUrl = t.preview
          ? t.preview + (t.preview.includes("?") ? "&" : "?") + "preview=card"
          : "";
        const preview = previewUrl
          ? '<iframe class="ms-lb-tpl-preview" title="' +
            t.name +
            ' preview" loading="lazy" scrolling="no" tabindex="-1" sandbox="allow-scripts"></iframe>'
          : '<div class="ms-lb-tpl-fallback">' + t.name + "</div>";
        const frameAttrs = previewUrl
          ? ' class="ms-lb-tpl-frame is-loading" data-preview-src="' +
            previewUrl.replace(/"/g, "&quot;") +
            '"'
          : ' class="ms-lb-tpl-frame is-ready"';
      return (
          '<button type="button" class="ms-lb-tpl-card' +
          active +
          '" role="option" aria-selected="' +
          (t.id === state.templateId ? "true" : "false") +
          '" data-template-id="' +
        t.id +
          '">' +
          "<div" +
          frameAttrs +
        ">" +
          preview +
          "</div>" +
          '<div class="ms-lb-tpl-meta"><strong>' +
        t.name +
          "</strong></div>" +
          "</button>"
        );
      })
      .join("");

    grid.querySelectorAll("[data-template-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        openTemplateViewer(btn.getAttribute("data-template-id") || "");
      });
    });

    const pager = document.getElementById("onboard-tpl-pager");
    const count = document.getElementById("onboard-tpl-count");
    const prev = document.getElementById("onboard-tpl-prev");
    const next = document.getElementById("onboard-tpl-next");
    if (pager) pager.hidden = pages <= 1;
    if (count) count.textContent = onboardTemplatePage + 1 + " / " + pages;
    if (prev) prev.disabled = onboardTemplatePage <= 0;
    if (next) next.disabled = onboardTemplatePage >= pages - 1;

    hydrateOnboardPreviews(grid);
  }

  function renderOnboardTemplates() {
    const grid = document.getElementById("onboard-templates");
    if (!grid) return;

    if (grid.dataset.rendered === "1" && grid.children.length) {
      syncOnboardTemplateSelection();
      return;
    }

    // Open on the page holding the current selection, if any.
    const selectedIndex = galleryTemplates().findIndex((t) => t.id === state.templateId);
    if (selectedIndex >= 0) {
      onboardTemplatePage = Math.floor(selectedIndex / TEMPLATES_PER_PAGE);
    }

    const prev = document.getElementById("onboard-tpl-prev");
    const next = document.getElementById("onboard-tpl-next");
    prev?.addEventListener("click", () => {
      onboardTemplatePage -= 1;
      renderTemplatePage();
    });
    next?.addEventListener("click", () => {
      onboardTemplatePage += 1;
      renderTemplatePage();
    });

    renderTemplatePage();
    grid.dataset.rendered = "1";
  }

  function captureOnboardDetails() {
    Object.entries(BUSINESS_FIELDS).forEach(([key, id]) => {
      const input = document.getElementById(id);
      if (input) state.business[key] = String(input.value || "");
    });
  }

  function syncBusinessToOnboard(force) {
    Object.entries(BUSINESS_FIELDS).forEach(([key, id]) => {
      const input = document.getElementById(id);
      if (!input) return;
      const next = state.business[key] || "";
      if (force || !input.value) input.value = next;
    });
    syncManualFieldsExpanded();
  }

  function applyLeadIntake(payload, opts) {
    const p = payload && typeof payload === "object" ? payload : {};
    const force = !!(opts && opts.force);
    const name = String(p.businessName || p.name || "").trim();
    const category = String(p.category || "").trim();
    const phone = String(p.phone || "").trim();
    const address = String(p.address || "").trim();
    const maps = String(p.mapsUrl || p.maps || "").trim();
    const website = String(p.website || p.websiteUrl || "").trim();
    const hours = String(p.hours || "").trim();
    const description = String(p.description || p.about || "").trim();
    const reviewQuote = String(p.reviewQuote || p.review_quote || "").trim();
    const imageUrl = String(p.imageUrl || p.image_url || "").trim();
    const rating = p.rating != null && p.rating !== "" ? String(p.rating) : "";
    const reviewCount =
      p.reviewCount != null && p.reviewCount !== ""
        ? String(p.reviewCount)
        : p.reviews != null && p.reviews !== ""
          ? String(p.reviews)
          : "";
    if (p.leadId) state.leadId = String(p.leadId);
    if (name) setBusinessValue("businessName", name, !force);
    if (category) setBusinessValue("category", category, !force);
    if (phone) setBusinessValue("phone", phone, !force);
    if (address) setBusinessValue("address", address, !force);
    if (website) setBusinessValue("website", website, !force);
    if (hours) setBusinessValue("hours", hours, !force);
    if (description) setBusinessValue("description", description, !force);
    if (reviewQuote) setBusinessValue("reviewQuote", reviewQuote, !force);
    if (imageUrl) setBusinessValue("imageUrl", imageUrl, !force);
    if (rating) setBusinessValue("rating", rating, !force);
    if (reviewCount) setBusinessValue("reviewCount", reviewCount, !force);
    if (maps) {
      setBusinessValue("mapsUrl", maps, !force);
      state.mapsReady = true;
    }
  }

  function buildFinderPrompt() {
    const name = businessValue("businessName") || "this business";
    const category = businessValue("category");
    const address = businessValue("address");
    const phone = businessValue("phone");
    const website = businessValue("website");
    const hours = businessValue("hours");
    const description = businessValue("description");
    const maps = businessValue("mapsUrl");
    const rating = String(params().get("rating") || "").trim();
    const reviews = String(params().get("reviews") || "").trim();
    const parts = [
      "Create a complete multi-section landing page website for " + name + ".",
      "Use ONLY the real business facts below in the hero, contact blocks, footer, and CTAs - never invent a different company name or phone.",
    ];
    if (category) parts.push("Trade/category: " + category + ".");
    if (address) parts.push("Service address: " + address + ".");
    if (phone) parts.push("Phone (click-to-call): " + phone + ".");
    if (maps) parts.push("Google Maps link for directions: " + maps + ".");
    if (website) parts.push("Existing website (reference only, do not iframe): " + website + ".");
    if (hours) parts.push("Hours: " + hours + ".");
    if (description) parts.push("About: " + description + ".");
    if (rating) parts.push("Google rating: " + rating + (reviews ? " (" + reviews + " reviews)" : "") + ".");
    parts.push(
      "Required page sections: sticky nav, hero with primary CTA, services, credibility/proof, about, testimonials, FAQ or pricing when relevant, contact form, and footer with phone + address.",
      "Mobile-first, conversion-focused, ready to publish."
    );
    return parts.join(" ");
  }

  function intakeFromQuery() {
    const p = params();
    if (!hasFreshLeadIntake(p)) {
      // Plain builder open - never reuse a leftover Finder pick.
      // Keep state when opening an existing project by id.
      if (!p.get("project_id")) clearBuilderForNextVisit();
      return false;
    }

    state.leadId = p.get("lead_id") || p.get("lead") || null;
    state.fromFinder =
      p.get("from_finder") === "1" ||
      p.get("auto_generate") === "1" ||
      !!(p.get("lead_id") || p.get("lead") || p.get("pick"));
    try {
      if (!state.fromFinder && sessionStorage.getItem("lpc_lead_pick_pending_v1") === "1") {
        state.fromFinder = true;
      }
    } catch (_) {
      /* ignore */
    }

    // Prefer sessionStorage / pick payload before query fields (more complete).
    applyPickFromStorageOrQuery(p, { retain: true });

    applyLeadIntake(
      {
        businessName: p.get("name") || "",
        category: p.get("category") || "",
        phone: p.get("phone") || "",
        address: p.get("address") || "",
        mapsUrl: p.get("maps") || "",
        website: p.get("website") || "",
        hours: p.get("hours") || "",
        description: p.get("description") || "",
        reviewQuote: p.get("reviewQuote") || p.get("review_quote") || "",
        imageUrl: p.get("imageUrl") || p.get("image_url") || "",
        rating: p.get("rating") || "",
        reviewCount: p.get("reviews") || p.get("reviewCount") || "",
        leadId: state.leadId,
      },
      { force: true }
    );

    // Always push state into Step 1 inputs so the form shows the lead.
    syncBusinessToOnboard(true);

    const bizName = businessValue("businessName");
    const maps = businessValue("mapsUrl");
    const filled =
      !!(state.leadId || bizName || maps || businessValue("phone") || businessValue("address"));
    if (filled) {
      updateOnboardContinue();
      if (maps && isLooseLink(maps)) state.mapsReady = true;
      if (isManualComplete() || isMapsPathReady()) {
        setScrapeStatus("Details loaded from Business Finder", "ok");
      }
    }

    if (state.fromFinder && (bizName || state.leadId)) {
      state.autoGeneratePending = p.get("auto_generate") !== "0";
    }
    return filled;
  }

  function applyPickFromStorageOrQuery(p, opts) {
    let pick = null;
    const pickParam = p.get("pick");
    if (pickParam) {
      try {
        const b64 = pickParam.replace(/-/g, "+").replace(/_/g, "/");
        const pad = b64.length % 4 === 0 ? "" : "=".repeat(4 - (b64.length % 4));
        const json = decodeURIComponent(escape(atob(b64 + pad)));
        pick = JSON.parse(json);
      } catch (_) {
        /* ignore */
      }
    }
    if (!pick) {
      try {
        const raw = sessionStorage.getItem("lpc_lead_pick_v1");
        if (raw) pick = JSON.parse(raw);
      } catch (_) {
        /* ignore */
      }
    }
    if (!pick || typeof pick !== "object") return false;

    applyLeadIntake(
      {
        leadId: pick.leadId,
        businessName: pick.businessName || pick.name,
        category: pick.category,
        phone: pick.phone,
        address: pick.address,
        mapsUrl: pick.mapsUrl || pick.maps,
        website: pick.website || pick.websiteUrl,
        hours: pick.hours,
        description: pick.description || pick.about,
        reviewQuote: pick.reviewQuote || pick.review_quote,
        imageUrl: pick.imageUrl || pick.image_url,
        rating: pick.rating,
        reviewCount: pick.reviewCount,
      },
      { force: true }
    );
    // Keep the pick until /generate is armed so retries still have lead facts.
    if (!opts?.retain) {
      try {
        sessionStorage.removeItem("lpc_lead_pick_pending_v1");
        sessionStorage.removeItem("lpc_lead_pick_v1");
      } catch (_) {
        /* ignore */
      }
    }
    return true;
  }

  function readBuilderShellHidden() {
    try {
      return localStorage.getItem(BUILDER_SHELL_NAV_KEY) === "0";
    } catch (_) {
      return false;
    }
  }

  function syncBuilderShellLayout() {
    if (isEditorPage()) {
      document.body.classList.add("ms-lb-hide-shell");
      return;
    }
    const hideShell =
      readBuilderShellHidden() && window.matchMedia("(min-width: 901px)").matches;
    document.body.classList.toggle("ms-lb-hide-shell", hideShell);
    window.dispatchEvent(new Event("resize"));
  }

  function setBuilderPhase(phase) {
    const setup = document.getElementById("builder-setup");
    const workspace = document.getElementById("builder-workspace");
    const isSetup = phase === "setup";
    if (setup) setup.hidden = !isSetup;
    if (workspace) workspace.hidden = isSetup;
    document.body.classList.toggle("ms-lb-setup", isSetup);
    document.body.classList.toggle("ms-lb-workspace", !isSetup);
    syncBuilderShellLayout();
    syncPromptActionUi();
  }

  function setOnboardOpen(open) {
    if (isEditorPage()) {
      if (!open) return;
      location.href = "builder";
      return;
    }
    if (
      !open &&
      !state.onboardDone &&
      !state.builderOnboarded &&
      !hasOpenProject() &&
      !hasFinderHandoff()
    ) {
      return;
    }
  }

  /** Send the user back to the page they opened from (Business Finder, Projects, Dashboard...). */
  function leaveBuilder() {
    if (isEditorPage()) {
      location.href = "builder";
      return;
    }
    const fallback = "dashboard";
    let target = fallback;
    try {
      const ref = document.referrer;
      if (ref) {
        const url = new URL(ref, location.href);
        const samePage = url.pathname === location.pathname;
        const leaf = (url.pathname.split("/").pop() || "").replace(/\.html?$/i, "");
        // Prefer the prior studio page (clean or legacy .html URLs).
        if (url.origin === location.origin && !samePage && leaf && !leaf.includes(".")) {
          target = leaf + url.search;
        }
      }
    } catch (_) {
      /* ignore malformed referrer */
    }
    location.href = target;
  }

  const BUILDER_ONBOARD_KEY = "ms_builder_onboard_done_v1";

  function userScopedKey(base) {
    return base + "_" + (state.userId || "anon");
  }

  function profileBranding(profile) {
    return profile?.branding_defaults &&
      typeof profile.branding_defaults === "object" &&
      !Array.isArray(profile.branding_defaults)
      ? profile.branding_defaults
      : {};
  }

  function profileHasBuilderOnboarded(profile) {
    const branding = profileBranding(profile);
    return !!(
      branding.builderOnboarded ||
      branding.builder_onboarded ||
      branding.builderOnboardingDone
    );
  }

  function localHasBuilderOnboarded() {
    try {
      return localStorage.getItem(userScopedKey(BUILDER_ONBOARD_KEY)) === "1";
    } catch (_) {
      return false;
    }
  }

  function syncBuilderOnboardedFromProfile(profile) {
    state.builderOnboarded = profileHasBuilderOnboarded(profile) || localHasBuilderOnboarded();
  }

  async function markBuilderOnboarded() {
    if (state.builderOnboarded) return;
    state.builderOnboarded = true;
    try {
      localStorage.setItem(userScopedKey(BUILDER_ONBOARD_KEY), "1");
    } catch (_) {
      /* ignore */
    }
    try {
      const user = await window.StudioAuth.getUser();
      if (!user) return;
      const nextBranding = {
        ...profileBranding(state.profile),
        builderOnboarded: true,
      };
      const { error } = await sb()
        .from("profiles")
        .update({ branding_defaults: nextBranding })
        .eq("id", user.id);
      if (!error) {
        state.profile = {
          ...(state.profile || {}),
          branding_defaults: nextBranding,
        };
      }
    } catch (_) {
      /* Local flag is enough if the profile update fails. */
    }
  }

  async function inferBuilderOnboardedFromProjects() {
    if (state.builderOnboarded || !state.userId) return;
    try {
      const { data, error } = await sb()
        .from("projects")
        .select("id")
        .eq("user_id", state.userId)
        .limit(1)
        .maybeSingle();
      if (!error && data?.id) {
        await markBuilderOnboarded();
      }
    } catch (_) {
      /* First-time users or network failures can continue through setup. */
    }
  }

  /**
   * Wipe everything the builder is holding so the page is a blank slate next
   * time it's opened. Runs on leave (pagehide), on bfcache restore, and at the
   * start of a fresh setup visit so the form is always ready for new paste-in.
   */
  function clearBuilderForNextVisit() {
    clearTimeout(editState.saveTimer);
    exitEditMode({ serialize: false });
    editState.history = [];
    editState.historyIndex = -1;
    editState.lastWrittenHtml = "";
    editState.saveGeneration = 0;
    setEditSaveStatus("idle");

    Object.values(BUSINESS_FIELDS).forEach((id) => {
      const input = document.getElementById(id);
      if (input) input.value = "";
    });
    state._pendingNotes = "";
    const codeEl = document.getElementById("code-editor");
    if (codeEl) codeEl.value = "";

    state.projectId = null;
    state.project = null;
    state.html = "";
    state.leadId = null;
    state.fromFinder = false;
    state.autoGeneratePending = false;
    state.onboardDone = false;
    state.onboardStep = 1;
    state.mapsReady = false;
    state.mapsScraping = false;
    state.mode = "preview";
    Object.keys(state.business).forEach((k) => (state.business[k] = ""));
    syncManualFieldsExpanded();
    Object.keys(state.linkBusiness).forEach((k) => (state.linkBusiness[k] = ""));

    try {
      sessionStorage.removeItem("lpc_lead_pick_v1");
      sessionStorage.removeItem("lpc_lead_pick_pending_v1");
    } catch (_) {
      /* ignore */
    }

    try {
      setScrapeStatus("");
    } catch (_) {
      /* ignore */
    }
  }

  /** True when the URL intentionally handed a lead into Builder (not a stale visit). */
  function hasFreshLeadIntake(p) {
    const q = p || params();
    return !!(
      q.get("from_finder") === "1" ||
      q.get("auto_generate") === "1" ||
      q.get("pick") ||
      q.get("lead_id") ||
      q.get("lead") ||
      q.get("name") ||
      q.get("maps") ||
      q.get("phone") ||
      q.get("address")
    );
  }

  /** True when opening / editing an existing project (not a blank create visit). */
  function hasOpenProject() {
    return !!(state.projectId || params().get("project_id"));
  }

  /** Finder swipe / lead handoff - must not be wiped or sent to blank setup. */
  function hasFinderHandoff() {
    return !!(state.fromFinder || hasFreshLeadIntake());
  }

  function ensureOnboardSurvey() {
    // Existing project / Finder handoff opens are never the create survey.
    if (state.onboardDone || state.builderOnboarded || hasOpenProject() || hasFinderHandoff()) {
      return false;
    }
    if (isEditorPage()) {
      location.href = "builder";
      return true;
    }
    showOnboardStep(1);
    updateOnboardContinue();
    return true;
  }

  function syncSetupStepIndicators() {
    /* single-step setup - no progress indicators */
  }

  function dismissOnboard() {
    return false;
  }

  function showOnboardStep(step) {
    state.onboardStep = 1;
    const s1 = document.getElementById("onboard-step-1");
    if (!s1) return;
    s1.hidden = false;
    s1.classList.add("is-active");
    updateOnboardContinue();
  }

  function isLooseLink(url) {
    const s = String(url || "").trim();
    if (!s || s.length < 4) return false;
    if (/^https?:\/\//i.test(s)) return true;
    if (/^www\./i.test(s)) return true;
    // bare domain / path
    if (/^[a-z0-9][a-z0-9.-]*\.[a-z]{2,}([/:?#]\S*)?$/i.test(s)) return true;
    return false;
  }

  function normalizeLink(url) {
    const s = String(url || "").trim();
    if (!s) return "";
    if (/^https?:\/\//i.test(s)) return s;
    if (/^www\./i.test(s) || /^[a-z0-9].*\.[a-z]{2,}/i.test(s)) return "https://" + s;
    return s;
  }

  function isGoogleMapsUrl(url) {
    try {
      const u = new URL(normalizeLink(url));
      if (u.protocol !== "http:" && u.protocol !== "https:") return false;
      const host = u.hostname.replace(/^www\./, "").toLowerCase();
      if (["maps.app.goo.gl", "goo.gl", "g.co", "g.page"].includes(host)) return true;
      if (host === "google.com" || host.startsWith("google.") || host.startsWith("maps.google.")) {
        return true;
      }
      if (host.includes(".google.")) return true;
      return false;
    } catch (_) {
      return false;
    }
  }

  function readOnboardFields() {
    return {
      name: sanitizeClientText(document.getElementById("onb-name")?.value || "", 120),
      category: sanitizeClientText(document.getElementById("onb-category")?.value || "", 80),
      phone: sanitizeClientText(document.getElementById("onb-phone")?.value || "", 40),
      address: sanitizeClientText(document.getElementById("onb-address")?.value || "", 200),
      maps: sanitizeClientText(document.getElementById("onb-maps")?.value || "", 900),
    };
  }

  function isManualComplete(fields) {
    const f = fields || readOnboardFields();
    return !!(f.name && f.category && f.phone && f.address);
  }

  function isMapsPathReady(fields) {
    const f = fields || readOnboardFields();
    // Any link is enough - no Google-only requirement
    return isLooseLink(f.maps);
  }

  function readGithubRepoSelection() {
    return String(document.getElementById("bs-gh-repo")?.value || "").trim();
  }

  function parseGithubRepoInput(raw) {
    const text = String(raw || "").trim();
    if (!text) return "";
    let path = text;
    try {
      if (/^https?:\/\//i.test(text)) {
        const url = new URL(text);
        if (!/(^|\.)github\.com$/i.test(url.hostname)) return "";
        path = url.pathname;
      }
    } catch (_) {
      return "";
    }
    path = path.replace(/\.git$/i, "").replace(/^\/+|\/+$/g, "");
    let parts = path.split("/").filter(Boolean);
    if (/^(www\.)?github\.com$/i.test(parts[0] || "")) parts = parts.slice(1);
    if (parts.length < 2) return "";
    if (!/^[\w.-]+$/.test(parts[0]) || !/^[\w.-]+$/.test(parts[1])) return "";
    return parts[0] + "/" + parts[1];
  }

  function readGithubRepoUrl() {
    return parseGithubRepoInput(document.getElementById("bs-gh-url")?.value || "");
  }

  function isUploadPathReady() {
    const step = Number(state.githubWizardStep) || 1;
    if (step === 1) return state.githubConnected;
    if (step === 2) return !!readGithubRepoSelection() || !!readGithubRepoUrl();
    return !!readGithubRepoSelection();
  }

  function renderGithubFolders(folders, suggested) {
    const select = document.getElementById("bs-gh-path");
    const hint = document.getElementById("bs-gh-path-hint");
    if (!select) return;
    const list = Array.isArray(folders) ? folders : [];
    state.githubFolders = list;
    state.githubFolderSuggested = suggested == null ? "" : String(suggested);
    select.innerHTML = "";
    if (!list.length) {
      const opt = document.createElement("option");
      opt.value = "";
      opt.textContent = "No HTML folders found";
      select.appendChild(opt);
      select.disabled = true;
      if (hint) hint.textContent = "This repo has no .html files Moonrise can import.";
      return;
    }
    list.forEach((folder) => {
      const opt = document.createElement("option");
      opt.value = folder.path || "";
      const mark = folder.hasIndex ? " · index.html" : "";
      opt.textContent = (folder.label || folder.path || "(repository root)") + mark;
      select.appendChild(opt);
    });
    const preferred = state.githubFolderSuggested;
    const hasPreferred = list.some((f) => String(f.path || "") === preferred);
    select.value = hasPreferred ? preferred : list[0].path || "";
    select.disabled = false;
    if (hint) {
      hint.textContent = select.value
        ? "Importing from " + select.value + "/"
        : "Importing from the repository root.";
    }
  }

  async function loadGithubSiteFolders() {
    const repo = readGithubRepoSelection();
    const select = document.getElementById("bs-gh-path");
    const hint = document.getElementById("bs-gh-path-hint");
    if (!repo) {
      renderGithubFolders([], "");
      return false;
    }
    if (select) {
      select.disabled = true;
      select.innerHTML = "<option value=\"\">Loading folders...</option>";
    }
    if (hint) hint.textContent = "Scanning repository for website folders...";
    try {
      const base = await pingWorker();
      const headers = await authHeaders();
      const res = await fetch(base + "/github/site-folders", {
        method: "POST",
        headers,
        body: JSON.stringify({ repo }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Could not list site folders (" + res.status + ")");
      renderGithubFolders(data.folders || [], data.suggested || "");
      return true;
    } catch (e) {
      renderGithubFolders([{ path: "", label: "(repository root)", htmlCount: 0, hasIndex: false }], "");
      if (hint) hint.textContent = e?.message || "Could not scan folders - importing from repo root.";
      return false;
    }
  }

  function setGithubWizardStep(step) {
    const next = Math.max(1, Math.min(3, Number(step) || 1));
    state.githubWizardStep = next;
    const root = document.getElementById("bs-gh");
    if (root) root.setAttribute("data-gh-step", String(next));

    document.querySelectorAll("[data-gh-step-panel]").forEach((panel) => {
      const on = Number(panel.getAttribute("data-gh-step-panel")) === next;
      panel.hidden = !on;
      panel.classList.toggle("is-active", on);
    });
    document.querySelectorAll("[data-gh-step-indicator]").forEach((el) => {
      const n = Number(el.getAttribute("data-gh-step-indicator"));
      el.classList.toggle("is-active", n === next);
      el.classList.toggle("is-done", n < next);
    });

    const lead = document.getElementById("bs-path-upload-lead");
    if (lead) {
      lead.textContent =
        next === 1
          ? "Connect your GitHub account."
          : next === 2
            ? "Choose one of your repositories, or paste a repository URL."
            : "Choose the site folder.";
    }

    const backBtn = document.getElementById("onboard-cancel");
    if (backBtn && state.builderMode === "upload") {
      backBtn.textContent = next > 1 ? "Back" : "Back";
    }

    closeGithubRepoMenu();
    setOnboardError("");
    updateOnboardContinue();
    if (next === 3) void loadGithubSiteFolders();
  }

  function setGithubStatus(msg, kind) {
    const el = document.getElementById("bs-gh-status");
    if (!el) return;
    const text = String(msg || "").trim();
    el.hidden = !text;
    el.textContent = text;
    el.classList.toggle("is-error", kind === "error");
    el.classList.toggle("is-ok", kind === "ok");
  }

  function setGithubRepoValue(value, labelText) {
    const hidden = document.getElementById("bs-gh-repo");
    const label = document.getElementById("bs-gh-repo-label-text");
    const next = String(value || "").trim();
    if (hidden) hidden.value = next;
    if (label) {
      label.textContent = next
        ? labelText || next
        : String(label.dataset.placeholder || "Select a repository...");
      label.classList.toggle("is-placeholder", !next);
    }
    document.querySelectorAll(".ms-bs-gh-select-option").forEach((btn) => {
      const on = btn.getAttribute("data-value") === next;
      btn.classList.toggle("is-selected", on);
      btn.setAttribute("aria-selected", on ? "true" : "false");
    });
  }

  function closeGithubRepoMenu() {
    const wrap = document.getElementById("bs-gh-select");
    const trigger = document.getElementById("bs-gh-repo-trigger");
    const menu = document.getElementById("bs-gh-repo-menu");
    wrap?.classList.remove("is-open");
    if (trigger) trigger.setAttribute("aria-expanded", "false");
    if (menu) menu.hidden = true;
  }

  function openGithubRepoMenu() {
    const wrap = document.getElementById("bs-gh-select");
    const trigger = document.getElementById("bs-gh-repo-trigger");
    const menu = document.getElementById("bs-gh-repo-menu");
    if (!wrap || wrap.classList.contains("is-disabled") || trigger?.disabled) return;
    wrap.classList.add("is-open");
    if (trigger) trigger.setAttribute("aria-expanded", "true");
    if (menu) menu.hidden = false;
  }

  function toggleGithubRepoMenu() {
    const wrap = document.getElementById("bs-gh-select");
    if (wrap?.classList.contains("is-open")) closeGithubRepoMenu();
    else openGithubRepoMenu();
  }

  function onGithubRepoPicked(value, labelText) {
    setGithubRepoValue(value, labelText);
    closeGithubRepoMenu();
    const hint = document.getElementById("bs-gh-repo-hint");
    if (hint) {
      hint.textContent = value
        ? "Selected " + value
        : "Choose one of your repositories.";
    }
    const nameInput = document.getElementById("onb-upload-name");
    if (nameInput && !String(nameInput.value || "").trim() && value) {
      nameInput.placeholder = value.split("/").pop() || "Uploaded site";
    }
    updateOnboardContinue();
  }

  function renderGithubRepos(repos) {
    const wrap = document.getElementById("bs-gh-select");
    const trigger = document.getElementById("bs-gh-repo-trigger");
    const menu = document.getElementById("bs-gh-repo-menu");
    const label = document.getElementById("bs-gh-repo-label-text");
    if (!menu || !trigger) return;
    const list = Array.isArray(repos) ? repos : [];
    state.githubRepos = list;
    const placeholder =
      list.length
        ? "Select a repository..."
        : state.githubConnected
          ? "No repositories found"
          : "Connect GitHub first...";
    if (label) label.dataset.placeholder = placeholder;

    menu.innerHTML = "";
    if (!list.length) {
      const empty = document.createElement("p");
      empty.className = "ms-bs-gh-select-empty";
      empty.textContent = state.githubConnected
        ? "No repositories found on this GitHub account."
        : "Connect GitHub to see your repositories.";
      menu.appendChild(empty);
    } else {
      list.forEach((repo) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "ms-bs-gh-select-option";
        btn.setAttribute("role", "option");
        btn.setAttribute("data-value", repo.fullName);
        btn.setAttribute("aria-selected", "false");
        const name = document.createElement("span");
        name.className = "ms-bs-gh-select-option-name";
        name.textContent = repo.fullName;
        btn.appendChild(name);
        if (repo.private) {
          const badge = document.createElement("span");
          badge.className = "ms-bs-gh-select-option-badge";
          badge.textContent = "Private";
          btn.appendChild(badge);
        }
        btn.addEventListener("click", () => {
          onGithubRepoPicked(repo.fullName, repo.fullName);
        });
        menu.appendChild(btn);
      });
    }

    const enabled = list.length > 0;
    wrap?.classList.toggle("is-disabled", !enabled);
    trigger.disabled = !enabled;
    setGithubRepoValue("");
    closeGithubRepoMenu();
    updateOnboardContinue();
  }

  function renderGithubAccount() {
    const account = document.getElementById("bs-gh-account");
    const name = document.getElementById("bs-gh-account-name");
    const connect = document.getElementById("bs-gh-connect");
    const connected = !!state.githubConnected;
    if (account) account.hidden = !connected;
    if (connect) connect.hidden = connected;
    if (name) {
      name.textContent = state.githubLogin
        ? "Connected as " + state.githubLogin
        : "GitHub connected";
    }
  }

  async function refreshGithubAccount() {
    try {
      const base = await pingWorker();
      const headers = await authHeaders();
      const res = await fetch(base + "/github/connection", { headers, cache: "no-store" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Could not load GitHub");
      state.githubConfigured = data.configured !== false;
      state.githubConnected = !!data.connected;
      state.githubLogin = String(data.login || "").trim();
      renderGithubAccount();
      if ((Number(state.githubWizardStep) || 1) === 1) {
        const lead = document.getElementById("bs-path-upload-lead");
        if (lead) {
          lead.textContent = "Connect your GitHub account.";
        }
      }
      updateOnboardContinue();
      return true;
    } catch (e) {
      renderGithubAccount();
      return false;
    }
  }

  async function loadGithubRepos({ advance = true } = {}) {
    if (!state.githubConnected) {
      setGithubStatus("Connect GitHub to see your repositories.", "error");
      updateOnboardContinue();
      return false;
    }
    state.githubListing = true;
    setGithubStatus("Loading repositories...");
    updateOnboardContinue();
    try {
      const base = await pingWorker();
      const headers = await authHeaders();
      const res = await fetch(base + "/github/repos", {
        method: "POST",
        headers,
        body: JSON.stringify({}),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Could not list GitHub repos (" + res.status + ")");
      const repos = Array.isArray(data.repos) ? data.repos : [];
      renderGithubRepos(repos);
      if (!repos.length) {
        setGithubStatus("Connected, but this GitHub account has no repositories.", "error");
        return false;
      }
      setGithubStatus("");
      if (advance) setGithubWizardStep(2);
      return true;
    } catch (e) {
      renderGithubRepos([]);
      setGithubStatus(e?.message || "Could not list repositories.", "error");
      return false;
    } finally {
      state.githubListing = false;
      updateOnboardContinue();
    }
  }

  async function startGithubConnect() {
    setGithubStatus("");
    setOnboardError("");
    state.githubListing = true;
    updateOnboardContinue();
    try {
      const base = await pingWorker();
      const headers = await authHeaders();
      const res = await fetch(base + "/github/connect", { headers, cache: "no-store" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Could not start GitHub");
      let dest;
      try {
        dest = new URL(String(data.url || ""));
      } catch (_) {
        throw new Error("Could not start GitHub");
      }
      if (dest.protocol !== "https:" || dest.hostname !== "github.com") {
        throw new Error("Could not start GitHub");
      }
      location.assign(dest.toString());
    } catch (e) {
      setGithubStatus(e?.message || "Could not connect GitHub.", "error");
      state.githubListing = false;
      updateOnboardContinue();
    }
  }

  async function disconnectGithub() {
    state.githubListing = true;
    updateOnboardContinue();
    try {
      const base = await pingWorker();
      const headers = await authHeaders();
      const res = await fetch(base + "/github/connection", { method: "DELETE", headers });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Could not disconnect GitHub");
      state.githubConnected = false;
      state.githubLogin = "";
      state.githubRepos = [];
      renderGithubAccount();
      renderGithubRepos([]);
      setGithubRepoValue("");
      const urlInput = document.getElementById("bs-gh-url");
      if (urlInput) urlInput.value = "";
      setGithubStatus("");
      setGithubWizardStep(1);
    } catch (e) {
      setGithubStatus(e?.message || "Could not disconnect GitHub.", "error");
    } finally {
      state.githubListing = false;
      updateOnboardContinue();
    }
  }

  function githubReturnMessage(code) {
    if (code === "cancelled") return "GitHub connect was cancelled.";
    if (code === "not_configured") {
      return "GitHub connect is not set up on this site yet.";
    }
    if (code === "connected") return "";
    return "Could not connect GitHub.";
  }

  async function resumeGithubConnect(query) {
    const code = String(query?.get?.("github") || "").trim();
    if (!code) return;
    try {
      const url = new URL(location.href);
      url.searchParams.delete("github");
      history.replaceState(null, "", url.pathname + url.search + url.hash);
    } catch (_) {
      /* keep */
    }
    setBuilderMode("upload");
    if (code === "connected") {
      const ok = await refreshGithubAccount();
      if (ok && state.githubConnected) await loadGithubRepos({ advance: true });
      return;
    }
    await refreshGithubAccount();
    setGithubStatus(githubReturnMessage(code), "error");
  }

  async function importGithubSite() {
    const repo = readGithubRepoSelection();
    if (!repo) throw new Error("Select a GitHub repository to continue.");
    const pathPrefix = sanitizeClientText(document.getElementById("bs-gh-path")?.value || "", 200);
    const businessName =
      sanitizeClientText(document.getElementById("onb-upload-name")?.value || "", 120) ||
      repo.split("/").pop() ||
      "Uploaded site";
    const base = await pingWorker();
    const headers = await authHeaders();
    const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timeoutMs = 150000;
    const timer = controller
      ? window.setTimeout(() => {
          try {
            controller.abort();
          } catch (_) {
            /* ignore */
          }
        }, timeoutMs)
      : null;
    let res;
    try {
      res = await fetch(base + "/github/import-site", {
        method: "POST",
        headers,
        body: JSON.stringify({
          repo,
          path: pathPrefix,
          businessName,
          watermark_enabled: true,
        }),
        signal: controller?.signal,
      });
    } catch (e) {
      if (e?.name === "AbortError") {
        throw new Error(
          "Import timed out. Try a smaller site folder, or set Site folder to the HTML directory."
        );
      }
      throw new Error(e?.message || "Could not reach import service.");
    } finally {
      if (timer) window.clearTimeout(timer);
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(
        data.error ||
          (res.status === 504 || res.status === 502
            ? "Import timed out on the server. Use Site folder if the site isn't at the repo root."
            : "Could not import from GitHub (" + res.status + ")")
      );
    }
    const projectId = data.projectId || data.id;
    if (!projectId) throw new Error("Import succeeded but no project id was returned.");
    return projectId;
  }

  function canContinueOnboard() {
    if (state.uploadBusy || state.githubListing) return false;
    if (state.builderMode === "upload") return isUploadPathReady();
    // Wait until Maps lookup finishes so Generate uses resolved details.
    if (state.mapsScraping) return false;
    const fields = readOnboardFields();
    if (state.builderMode === "google") {
      if (isMapsPathReady(fields)) return true;
    } else if (state.builderMode === "manual") {
      if (isManualComplete(fields)) return true;
    } else if (isMapsPathReady(fields) || isManualComplete(fields)) {
      return true;
    }
    // Business Finder handoff may omit phone - still let them continue with the rest.
    if (
      state.leadId &&
      fields.name &&
      (fields.maps || fields.category || fields.address || fields.phone)
    ) {
      return true;
    }
    return false;
  }

  function onboardCtaLabel() {
    if (state.builderMode !== "upload") return "Generate site";
    const step = Number(state.githubWizardStep) || 1;
    if (step === 1) return "Continue";
    if (step === 2) return "Continue";
    return "Open in Editor";
  }

  const ONBOARD_GENERATE_LABEL = "Generate site";

  function setOnboardGenerateLoading(busy, label) {
    const btn = document.getElementById("onboard-generate");
    if (!btn) return;
    btn.classList.toggle("is-busy", !!busy);
    btn.setAttribute("aria-busy", busy ? "true" : "false");
    if (busy) {
      btn.disabled = true;
      btn.textContent = label || "Loading...";
    } else {
      btn.textContent = onboardCtaLabel();
    }
  }

  function updateOnboardContinue() {
    const btn = document.getElementById("onboard-generate");
    if (!btn) return;
    // Keep Generate in a loading state while Maps lookup or /generate is in flight.
    if (state.uploadBusy) {
      setOnboardGenerateLoading(
        true,
        state.builderMode === "upload" && (Number(state.githubWizardStep) || 1) < 3
          ? "Connecting..."
          : "Importing..."
      );
      return;
    }
    if (state.githubListing) {
      setOnboardGenerateLoading(true, "Connecting...");
      return;
    }
    if (state.builderMode !== "upload" && state.mapsScraping) {
      setOnboardGenerateLoading(true, "Looking up...");
      window.StudioShell?.setChannelGenerating?.(shellChannelId(), true, { cancellable: false });
      return;
    }
    if (state.builderMode !== "upload" && (generateAbort || generateInFlight || genProgressActive)) {
      setOnboardGenerateLoading(true, "Generating...");
      syncBuilderChannelGenerating();
      return;
    }
    setOnboardGenerateLoading(false);
    btn.disabled = !canContinueOnboard();
  }

  function setBuilderMode(mode) {
    const next = mode === "manual" || mode === "upload" ? mode : "google";
    const prev = state.builderMode;
    state.builderMode = next;
    document.querySelectorAll("[data-builder-mode]").forEach((btn) => {
      const on = btn.getAttribute("data-builder-mode") === next;
      btn.classList.toggle("is-active", on);
      btn.setAttribute("aria-selected", on ? "true" : "false");
    });
    document.querySelectorAll("[data-builder-panel]").forEach((panel) => {
      const on = panel.getAttribute("data-builder-panel") === next;
      panel.hidden = !on;
      panel.classList.toggle("is-active", on);
      panel.setAttribute("aria-hidden", on ? "false" : "true");
      if (on && prev && prev !== next) {
        panel.classList.remove("is-enter");
        void panel.offsetWidth;
        panel.classList.add("is-enter");
      }
    });
    if (next === "upload") {
      setGithubWizardStep(state.githubWizardStep || 1);
      void refreshGithubAccount();
    } else {
      const backBtn = document.getElementById("onboard-cancel");
      if (backBtn) backBtn.textContent = "Back";
    }
    setOnboardError("");
    updateOnboardContinue();
    window.SegmentSwitch?.refresh?.(document.querySelector(".ms-bs-mode-tabs"), true);
  }

  function formatUploadBytes(n) {
    const num = Number(n) || 0;
    if (num < 1024) return num + " B";
    if (num < 1024 * 1024) return (num / 1024).toFixed(num < 10 * 1024 ? 1 : 0) + " KB";
    return (num / (1024 * 1024)).toFixed(1) + " MB";
  }

  function setUploadFiles(fileList) {
    const files = Array.from(fileList || []).filter((f) => f && f.name);
    state.uploadFiles = files;
    const list = document.getElementById("bs-upload-list");
    const meta = document.getElementById("bs-upload-meta");
    const nameInput = document.getElementById("onb-upload-name");
    if (!files.length) {
      if (list) {
        list.hidden = true;
        list.innerHTML = "";
      }
      if (meta) {
        meta.hidden = true;
        meta.textContent = "";
      }
      updateOnboardContinue();
      return;
    }
    const entry =
      files.find((f) => /^index\.html?$/i.test(f.name.split(/[/\\]/).pop() || "")) ||
      files.find((f) => /\.html?$/i.test(f.name));
    if (list) {
      list.hidden = false;
      list.innerHTML = files
        .slice(0, 40)
        .map((f) => {
          const base = f.webkitRelativePath || f.name;
          const isEntry = entry && f === entry;
          return (
            '<li' +
            (isEntry ? ' class="is-entry"' : "") +
            "><span>" +
            escHtmlLite(base) +
            (isEntry ? " · entry" : "") +
            '</span><span class="ms-bs-upload-file-size">' +
            formatUploadBytes(f.size) +
            "</span></li>"
          );
        })
        .join("");
      if (files.length > 40) {
        list.innerHTML +=
          "<li><span>+" + (files.length - 40) + " more files</span><span></span></li>";
      }
    }
    if (meta) {
      meta.hidden = false;
      meta.textContent = entry
        ? files.length + " file" + (files.length === 1 ? "" : "s") + " · entry " + (entry.webkitRelativePath || entry.name)
        : "Add at least one .html file to continue.";
    }
    if (nameInput && !String(nameInput.value || "").trim() && entry) {
      const stem = String(entry.name || "")
        .replace(/\.html?$/i, "")
        .replace(/[_-]+/g, " ")
        .trim();
      if (stem && stem.toLowerCase() !== "index") nameInput.placeholder = stem;
    }
    updateOnboardContinue();
  }

  function escHtmlLite(s) {
    return String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function normalizeAssetPath(p) {
    return String(p || "")
      .replace(/\\/g, "/")
      .replace(/^\.\//, "")
      .replace(/^\/+/, "");
  }

  function fileKey(file) {
    return normalizeAssetPath(file.webkitRelativePath || file.name);
  }

  function readFileAsText(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ""));
      reader.onerror = () => reject(new Error("Could not read " + (file.name || "file")));
      reader.readAsText(file);
    });
  }

  function readFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ""));
      reader.onerror = () => reject(new Error("Could not read " + (file.name || "file")));
      reader.readAsDataURL(file);
    });
  }

  function guessMime(name) {
    const lower = String(name || "").toLowerCase();
    if (lower.endsWith(".png")) return "image/png";
    if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return "image/jpeg";
    if (lower.endsWith(".webp")) return "image/webp";
    if (lower.endsWith(".gif")) return "image/gif";
    if (lower.endsWith(".svg")) return "image/svg+xml";
    if (lower.endsWith(".ico")) return "image/x-icon";
    if (lower.endsWith(".woff2")) return "font/woff2";
    if (lower.endsWith(".woff")) return "font/woff";
    if (lower.endsWith(".ttf")) return "font/ttf";
    if (lower.endsWith(".otf")) return "font/otf";
    return "";
  }

  async function assembleUploadedSite(files) {
    const list = Array.from(files || []);
    if (!list.length) throw new Error("Choose website files to upload.");
    const byKey = new Map();
    list.forEach((f) => byKey.set(fileKey(f), f));
    const htmlFiles = list.filter((f) => /\.html?$/i.test(f.name));
    if (!htmlFiles.length) throw new Error("Upload needs at least one .html file.");
    const entry =
      htmlFiles.find((f) => /^index\.html?$/i.test(f.name.split(/[/\\]/).pop() || "")) ||
      htmlFiles[0];
    const entryDir = normalizeAssetPath(fileKey(entry).replace(/[^/]+$/, ""));
    let html = await readFileAsText(entry);
    // Text assets can be larger; binary assets stay small so the single HTML payload fits.
    const MAX_INLINE_TEXT = 700 * 1024;
    const MAX_INLINE_IMAGE = 120 * 1024;
    const MAX_INLINE_FONT = 48 * 1024;
    const MAX_HTML = 5.5 * 1024 * 1024;

    const resolveFile = (ref) => {
      const raw = String(ref || "").trim();
      if (!raw || /^(https?:|data:|blob:|mailto:|tel:|#|\/\/)/i.test(raw)) return null;
      const clean = normalizeAssetPath(raw.split("?")[0].split("#")[0]);
      if (!clean) return null;
      const candidates = [
        normalizeAssetPath(entryDir + clean),
        clean,
        normalizeAssetPath(clean.replace(/^\.\.\//, "")),
      ];
      for (const key of candidates) {
        if (byKey.has(key)) return byKey.get(key);
      }
      const base = clean.split("/").pop();
      if (!base) return null;
      return list.find((f) => (f.webkitRelativePath || f.name).split(/[/\\]/).pop() === base) || null;
    };

    const linkRe = /<link\b[^>]*rel=["']stylesheet["'][^>]*>/gi;
    const links = [...html.matchAll(linkRe)].map((m) => m[0]);
    for (const tag of links) {
      const href = (tag.match(/href=["']([^"']+)["']/i) || [])[1];
      const file = resolveFile(href);
      if (!file || file.size > MAX_INLINE_TEXT) continue;
      try {
        const css = await readFileAsText(file);
        html = html.replace(tag, "<style>\n" + css + "\n</style>");
      } catch (_) {
        /* keep original link */
      }
    }

    const scriptRe = /<script\b[^>]*src=["']([^"']+)["'][^>]*>\s*<\/script>/gi;
    const scripts = [...html.matchAll(scriptRe)].map((m) => ({ full: m[0], src: m[1] }));
    for (const item of scripts) {
      const file = resolveFile(item.src);
      if (!file || file.size > MAX_INLINE_TEXT) continue;
      try {
        const js = await readFileAsText(file);
        html = html.replace(item.full, "<script>\n" + js + "\n</script>");
      } catch (_) {
        /* keep original */
      }
    }

    const attrRe = /\b(src|href)=["']([^"']+)["']/gi;
    const attrs = [...html.matchAll(attrRe)].map((m) => ({ full: m[0], attr: m[1], val: m[2] }));
    for (const item of attrs) {
      const pathOnly = item.val.split("?")[0];
      const isFont = /\.(woff2?|ttf|otf)$/i.test(pathOnly);
      const isImage = /\.(png|jpe?g|gif|webp|svg|ico)$/i.test(pathOnly);
      if (!isFont && !isImage) continue;
      const file = resolveFile(item.val);
      const cap = isFont ? MAX_INLINE_FONT : MAX_INLINE_IMAGE;
      if (!file || file.size > cap) continue;
      try {
        let dataUrl = await readFileAsDataUrl(file);
        const mime = guessMime(file.name);
        if (mime && dataUrl.startsWith("data:application/octet-stream")) {
          dataUrl = dataUrl.replace("data:application/octet-stream", "data:" + mime);
        }
        html = html.replace(item.full, item.attr + '="' + dataUrl + '"');
      } catch (_) {
        /* keep original */
      }
    }

    // If still oversized, drop largest inlined data URLs (images/fonts) until it fits.
    if (html.length > MAX_HTML) {
      const dataAttrRe = /\b(src|href)=["'](data:[^"']+)["']/gi;
      const embedded = [...html.matchAll(dataAttrRe)]
        .map((m) => ({ full: m[0], attr: m[1], data: m[2], len: m[2].length }))
        .filter((m) => m.data.startsWith("data:image/") || m.data.startsWith("data:font/") || m.data.includes("font/"))
        .sort((a, b) => b.len - a.len);
      for (const item of embedded) {
        if (html.length <= MAX_HTML) break;
        html = html.replace(item.full, item.attr + '=""');
      }
    }

    if (html.length > MAX_HTML) {
      throw new Error(
        "Assembled site is still too large (max about 5.5 MB). Try fewer/smaller images, or upload a leaner HTML build."
      );
    }
    return { html, entryName: entry.webkitRelativePath || entry.name };
  }

  async function importUploadedSite() {
    return importGithubSite();
  }

  function shouldExpandManualFields() {
    const name = String(document.getElementById("onb-name")?.value || "").trim();
    const category = String(document.getElementById("onb-category")?.value || "").trim();
    const phone = String(document.getElementById("onb-phone")?.value || "").trim();
    const address = String(document.getElementById("onb-address")?.value || "").trim();
    const description = String(document.getElementById("onb-description")?.value || "").trim();
    const active = document.activeElement?.id;
    const primaryFocused =
      active === "onb-name" ||
      active === "onb-phone" ||
      active === "onb-category" ||
      active === "onb-address" ||
      active === "onb-description";
    return !!(name || category || phone || address || description || primaryFocused);
  }

  function syncManualFieldsExpanded() {
    const section = document.querySelector(".ms-bs-path--manual");
    if (!section) return;
    section.classList.toggle("is-manual-expanded", shouldExpandManualFields());
  }

  function setScrapeStatus(msg, tone) {
    const el = document.getElementById("onboard-scrape-status");
    const shell = document.querySelector(".ms-lb-onboard-maps-shell");
    if (shell) {
      shell.classList.toggle("is-ok", tone === "ok");
      shell.classList.toggle("is-busy", tone === "busy");
      shell.classList.toggle("is-err", tone === "err");
    }
    if (!el) return;
    // Busy/success are shown on the input shell - no status line text.
    if (tone === "ok" || tone === "busy" || !msg) {
      el.hidden = true;
      el.textContent = "";
      el.className = "ms-lb-onboard-scrape";
      return;
    }
    el.hidden = false;
    el.textContent = msg;
    el.className = "ms-lb-onboard-scrape" + (tone ? " is-" + tone : "");
  }

  function normalizeResolvedDetails(data) {
    if (!data || typeof data !== "object") return null;
    const businessName = String(
      data.businessName || data.business_name || data.name || ""
    ).trim();
    const category = String(data.category || "").trim();
    const phone = String(data.phone || data.telephone || "").trim();
    const address = String(
      data.address || data.formatted_address || data.city_state_zip || ""
    ).trim();
    const mapsUrl = String(data.mapsUrl || data.maps_url || data.url || "").trim();
    const website = String(data.website || data.websiteUrl || data.website_url || "").trim();
    const hours = String(data.hours || data.full_hours || "").trim();
    const description = String(data.description || data.about || "").trim();
    const reviewQuote = String(data.reviewQuote || data.review_quote || "").trim();
    const imageUrl = String(data.imageUrl || data.image_url || "").trim();
    const rating =
      data.rating != null && data.rating !== "" ? String(data.rating).trim() : "";
    const reviewCount =
      data.reviewCount != null && data.reviewCount !== ""
        ? String(data.reviewCount).trim()
        : data.review_count != null && data.review_count !== ""
          ? String(data.review_count).trim()
          : "";
    if (!businessName && !category && !phone && !address && !mapsUrl) return null;
    return {
      businessName,
      category,
      phone,
      address,
      mapsUrl,
      website,
      hours,
      description,
      reviewQuote,
      imageUrl,
      rating,
      reviewCount,
    };
  }

  /** Store resolved Google / lead details without changing manual input fields. */
  function applyLinkDetails(data) {
    const d = normalizeResolvedDetails(data);
    if (!d) return false;
    let filled = false;
    const keys = [
      "businessName",
      "category",
      "phone",
      "address",
      "mapsUrl",
      "website",
      "hours",
      "description",
      "reviewQuote",
      "imageUrl",
      "rating",
      "reviewCount",
    ];
    keys.forEach((key) => {
      if (d[key]) {
        state.linkBusiness[key] = d[key];
        filled = true;
      }
    });
    state.mapsReady = true;
    updateOnboardContinue();
    return filled;
  }

  /** Push explicit lead/project details into the manual fields. */
  function applyScrapedDetails(data) {
    const d = normalizeResolvedDetails(data);
    if (!d) return false;
    let filled = false;
    const keys = [
      "businessName",
      "category",
      "phone",
      "address",
      "mapsUrl",
      "website",
      "hours",
      "description",
      "reviewQuote",
      "imageUrl",
      "rating",
      "reviewCount",
    ];
    keys.forEach((key) => {
      if (d[key]) {
        setBusinessValue(key, d[key]);
        filled = true;
      }
    });
    state.mapsReady = true;
    syncBusinessToOnboard(true);
    captureOnboardDetails();
    updateOnboardContinue();
    return filled;
  }

  function placeIdFromMapsUrl(mapsUrl) {
    const raw = String(mapsUrl || "");
    const m =
      raw.match(/!1s(0x[0-9a-f]+:0x[0-9a-f]+)/i) ||
      raw.match(/!19s(ChIJ[\w-]+)/) ||
      raw.match(/place_id[=:](ChIJ[\w-]+)/i) ||
      raw.match(/[?&]query_place_id=(ChIJ[\w-]+)/i) ||
      raw.match(/\/g\/([\w]+)/);
    return m ? m[1] : "";
  }

  function sameMapsPlace(a, b) {
    const left = String(a || "").trim();
    const right = String(b || "").trim();
    if (!left || !right) return false;
    if (left === right) return true;
    const strip = (u) => u.split("#")[0].replace(/\/$/, "");
    if (strip(left) === strip(right)) return true;
    const idA = placeIdFromMapsUrl(left);
    const idB = placeIdFromMapsUrl(right);
    return !!(idA && idB && idA === idB);
  }

  function mapLeadRowToDetails(data, mapsUrl, opts) {
    if (!data?.business_name) return null;
    const options = opts && typeof opts === "object" ? opts : {};
    const callerMaps = String(mapsUrl || "").trim();
    const leadMaps = String(data.maps_url || "").trim();
    const samePlace = !callerMaps || !leadMaps || sameMapsPlace(callerMaps, leadMaps);
    const base = {
      businessName: String(data.business_name || "").trim(),
      phone: String(data.phone || "").trim(),
      address: String(data.address || data.city_state_zip || "").trim(),
      category: String(data.category || "").trim(),
      mapsUrl: callerMaps || leadMaps,
      website: String(data.website_url || "").trim(),
      hours: String(data.hours || data.full_hours || "").trim(),
      description: "",
      reviewQuote: "",
      imageUrl: "",
      rating: "",
      reviewCount: "",
    };
    if (samePlace) {
      base.description = String(data.review_quote || "").trim();
      base.reviewQuote = String(data.review_quote || "").trim();
      base.imageUrl = String(data.image_url || "").trim();
      base.rating = data.rating != null ? data.rating : "";
      base.reviewCount = data.review_count != null ? data.review_count : "";
    } else if (options.nameOnly) {
      base.website = "";
    }
    return base;
  }

  async function lookupLeadDetailsClient(mapsUrl, businessName) {
    try {
      const client = sb();
      if (!client) return null;
      const leadSelect =
        "business_name,phone,address,category,maps_url,city_state_zip,website_url,hours,full_hours,rating,review_count,review_quote,image_url";
      const urls = [...new Set([mapsUrl, String(mapsUrl || "").split("?")[0]].filter(Boolean))];
      for (const u of urls) {
        const { data } = await client
          .from("leads")
          .select(leadSelect)
          .eq("maps_url", u)
          .limit(1)
          .maybeSingle();
        const mapped = mapLeadRowToDetails(data, mapsUrl, { nameOnly: false });
        if (mapped) return mapped;
      }
      const name = String(businessName || nameFromMapsUrl(mapsUrl) || "").trim();
      if (name.length >= 4) {
        const { data } = await client
          .from("leads")
          .select(leadSelect)
          .ilike("business_name", name)
          .limit(1)
          .maybeSingle();
        const mapped = mapLeadRowToDetails(data, mapsUrl, { nameOnly: true });
        if (mapped) return mapped;
      }
    } catch (_) {
      /* ignore - optional enrichment */
    }
    return null;
  }

  async function scrapeMapsLink() {
    const raw = String(document.getElementById("onb-maps")?.value || "").trim();
    if (!raw) {
      state.mapsReady = false;
      setScrapeStatus("");
      updateOnboardContinue();
      return;
    }

    if (!isLooseLink(raw)) {
      state.mapsReady = false;
      setScrapeStatus("Paste any business link to continue", "err");
      updateOnboardContinue();
      return;
    }

    const maps = normalizeLink(sanitizeClientText(raw, 900));
    const mapsEl = document.getElementById("onb-maps");
    if (mapsEl && mapsEl.value.trim() !== maps) mapsEl.value = maps;
    setBusinessValue("mapsUrl", maps);

    // Link alone unlocks Continue - scrape fills manual fields best-effort
    state.mapsReady = true;
    updateOnboardContinue();

    if (!isGoogleMapsUrl(maps)) {
      setScrapeStatus("", "ok");
      return;
    }

    // Prefill name/category from the URL while we resolve the rest
    const guessedName = nameFromMapsUrl(maps);
    if (guessedName) {
      applyLinkDetails({
        businessName: guessedName,
        category: inferCategoryFromName(guessedName),
        mapsUrl: maps,
      });
    }

    state.mapsScraping = true;
    setScrapeStatus("", "busy");
    updateOnboardContinue();
    setOnboardError("");
    try {
      const base = workerUrl();
      if (!base) throw new Error("Worker URL is not configured");
      const headers = await authHeaders();
      const res = await fetch(base + "/resolve-maps", {
        method: "POST",
        headers,
        body: JSON.stringify({ mapsUrl: maps }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "lookup failed");
      applyLinkDetails(data);
      // If the worker returned a thin payload, try leads as a second source
      if (!isManualComplete()) {
        const fromLead = await lookupLeadDetailsClient(
          data.mapsUrl || maps,
          data.businessName || guessedName
        );
        if (fromLead) applyLinkDetails(fromLead);
      }
      setScrapeStatus("", "ok");
    } catch (err) {
      const fromLead = await lookupLeadDetailsClient(maps, guessedName);
      if (fromLead) {
        applyLinkDetails(fromLead);
        setScrapeStatus("", "ok");
      } else if (guessedName) {
        applyLinkDetails({
          businessName: guessedName,
          category: inferCategoryFromName(guessedName),
          mapsUrl: maps,
        });
        setScrapeStatus("", "ok");
      } else {
        state.mapsReady = true;
        setScrapeStatus(err?.message || "Could not read that Maps link", "err");
      }
    } finally {
      state.mapsScraping = false;
      // Clear lookup progress on the Builder channel unless /generate is already running.
      if (!generateAbort) {
        window.StudioShell?.setChannelGenerating?.(null, false);
      }
      updateOnboardContinue();
    }
  }

  function validateOnboardDetails() {
    const fields = readOnboardFields();
    const mapsOk = isMapsPathReady(fields);
    const manualOk = isManualComplete(fields);

    if (!mapsOk && !manualOk) {
      return "Paste a link or fill every manual field.";
    }
    if (fields.maps && !isLooseLink(fields.maps) && !manualOk) {
      return "Paste a link to continue.";
    }
    // Normalize + keep whatever they pasted
    if (fields.maps) {
      const normalized = normalizeLink(fields.maps);
      document.getElementById("onb-maps").value = normalized;
      fields.maps = normalized;
    }
    if (!fields.name && mapsOk) {
      const guessed = nameFromMapsUrl(fields.maps);
      if (guessed) {
        state.linkBusiness.businessName = state.linkBusiness.businessName || guessed;
        state.linkBusiness.category =
          state.linkBusiness.category || inferCategoryFromName(guessed);
        state.linkBusiness.mapsUrl = state.linkBusiness.mapsUrl || fields.maps;
        fields.name = guessed;
      } else if (!fields.name) {
        // Link-only path: keep a soft internal placeholder so generation can proceed.
        state.linkBusiness.businessName = state.linkBusiness.businessName || "Local Business";
        state.linkBusiness.mapsUrl = state.linkBusiness.mapsUrl || fields.maps;
        fields.name = "Local Business";
      }
    }
    if (!fields.name && !mapsOk) {
      return "Business name is required.";
    }
    return "";
  }

  function updateEmptyCopy(fromFinder) {
    const empty = document.getElementById("preview-empty");
    const copy = empty?.querySelector("p");
    if (!copy) return;
    if (state.html && state.html.trim()) {
      syncEmptyState();
      return;
    }
    if (genProgressActive) {
      syncEmptyState();
      return;
    }
    const name = businessValue("businessName");
    if (fromFinder && name && !state.onboardDone) {
      copy.textContent = "Add a Google link or manual details, then generate your site";
    } else if (!state.onboardDone && !state.projectId && isEditorPage()) {
      copy.textContent = "Open Builder to gather business details, then generate your site here";
    } else if (!state.onboardDone) {
      copy.textContent = "Add a Google link or manual details, then generate your site";
    } else if (fromFinder && name) {
      copy.textContent = "Website ready for " + name;
    } else {
      copy.textContent = "Your website is ready";
    }
    syncEmptyState();
  }

  function isOwnerHandle() {
    const handle = String(state.profile?.handle || "")
      .toLowerCase()
      .replace(/^@/, "");
    if (!handle) return false;
    const owners = window.SITE_CONFIG?.ownerHandles || [];
    return owners.some((h) => String(h || "").toLowerCase() === handle);
  }

  function hasActiveSubscription() {
    return !!(state.hasActiveSubscription || isOwnerHandle());
  }

  function hasPaidPlan() {
    return hasActiveSubscription();
  }

  function syncMvpAccessUi() {
    const codeBtn = document.querySelector('.is-mode[data-mode="code"]');
    const downloadBtn = document.getElementById("btn-download-html");
    if (codeBtn) {
      codeBtn.classList.remove("is-mvp-locked");
      codeBtn.removeAttribute("aria-disabled");
      codeBtn.title = "Code";
      codeBtn.setAttribute("aria-label", "Code");
      codeBtn.querySelector(".ms-mvp-star")?.remove();
    }
    if (downloadBtn) {
      downloadBtn.classList.remove("is-mvp-locked");
      downloadBtn.removeAttribute("aria-disabled");
      downloadBtn.title = "Download HTML";
      downloadBtn.setAttribute("aria-label", "Download HTML");
      downloadBtn.querySelector(".ms-mvp-star")?.remove();
    }
  }

  function applySubscriptionFromBalance(data) {
    if (!data || typeof data !== "object") return;
    state.planStatus = String(data.planStatus || "none");
    state.hasActiveSubscription =
      data.hasActiveSubscription === true ||
      state.planStatus === "active" ||
      isOwnerHandle();
    state.mvpPlus = !!(data.mvpPlus || isOwnerHandle());
    state.paidPlan = state.hasActiveSubscription;
    state.pro = state.hasActiveSubscription;
    if (data.totalCredits != null) {
      state.totalCredits = Number(data.totalCredits) || 0;
    }
    syncMvpAccessUi();
  }

  async function syncCreditsFromWorker() {
    try {
      const base = workerUrl();
      if (!base) return false;
      const headers = await Promise.race([
        authHeaders(),
        new Promise((_, reject) =>
          window.setTimeout(() => reject(new Error("Sign in timed out")), 8000)
        ),
      ]);
      const controller = new AbortController();
      const timer = window.setTimeout(() => controller.abort(), 10000);
      let res;
      try {
        res = await fetch(base + "/credits/balance", {
          headers,
          signal: controller.signal,
        });
      } finally {
        window.clearTimeout(timer);
      }
      const data = await res.json().catch(() => ({}));
      if (!res.ok) return false;
      applySubscriptionFromBalance(data);
      state.generationCost = Number(data.generationCost) || 0;
      document.dispatchEvent(new CustomEvent("ms:credits-changed", { detail: data }));
      return true;
    } catch (_) {
      return false;
    }
  }

  function syncMvpFromProfile(profile) {
    if (profile?.mvp_plus || isOwnerHandle()) {
      state.mvpPlus = true;
    }
    return syncCreditsFromWorker().finally(() => {
      syncMvpAccessUi();
    });
  }

  function releaseFinderLeadHold() {
    const id = String(state.leadId || "").trim();
    if (!id || !state.fromFinder) return;
    if (window.LeadHandoff?.release?.(id)) return;
    try {
      const key = "ms_lf_claimed_v1";
      const raw = JSON.parse(localStorage.getItem(key) || "{}");
      if (raw && typeof raw === "object" && !Array.isArray(raw) && raw[id] && raw[id].from !== "project") {
        delete raw[id];
        localStorage.setItem(key, JSON.stringify(raw));
      }
    } catch (_) {
      /* ignore */
    }
  }

  async function ensureCreditsForGeneration() {
    return true;
  }

  function readIntake() {
    captureOnboardDetails();
    const notes = readUserGenerationPrompt();
    const mapsUrl = sanitizeClientText(businessValue("mapsUrl"), 500);
    const businessName =
      sanitizeClientText(businessValue("businessName"), 120) ||
      guessNameFromPrompt(notes) ||
      nameFromMapsUrl(mapsUrl) ||
      "Untitled business";
    let category = sanitizeClientText(businessValue("category"), 80);
    if (/^(uncategorized|category not listed)$/i.test(category)) category = "";
    if (!category) category = inferCategoryFromName(businessName);
    const rating = sanitizeClientText(businessValue("rating") || params().get("rating") || "", 12);
    const reviewCount = sanitizeClientText(
      businessValue("reviewCount") || params().get("reviews") || params().get("reviewCount") || "",
      12
    );
    return {
      businessName,
      category,
      phone: sanitizeClientText(businessValue("phone"), 40),
      address: sanitizeClientText(businessValue("address"), 200),
      description: sanitizeClientText(businessValue("description"), 500),
      mapsUrl,
      website: sanitizeClientText(businessValue("website"), 500),
      hours: sanitizeClientText(businessValue("hours"), 200),
      imageUrl: sanitizeClientText(businessValue("imageUrl"), 800),
      reviewQuote: sanitizeClientText(businessValue("reviewQuote"), 500),
      rating,
      reviewCount,
      notes,
      leadId: state.leadId,
      templateId: state.templateId || DEFAULT_TEMPLATE_ID || "local-service",
      usePresets: true,
      fromFinder: !!state.fromFinder,
      aiImages: state.aiImages,
      pro: hasPaidPlan(),
    };
  }

  function guessNameFromPrompt(notes) {
    const m = String(notes || "").match(/for\s+([A-Z][\w&''.\-\s]{1,40})/i);
    return m ? m[1].trim() : "";
  }

  function nameFromMapsUrl(mapsUrl) {
    const m = String(mapsUrl || "").match(/\/place\/([^/@?#]+)/i);
    if (!m) return "";
    try {
      return decodeURIComponent(m[1].replace(/\+/g, " ")).replace(/-/g, " ").trim();
    } catch (_) {
      return m[1].replace(/[-+]/g, " ").trim();
    }
  }

  function inferCategoryFromName(name) {
    const n = String(name || "").toLowerCase();
    if (/plumb|drain|septic|pipe/.test(n)) return "Plumbing";
    if (/electr/.test(n)) return "Electrical";
    if (/hvac|heating|cooling|air\s*cond/.test(n)) return "HVAC";
    if (/roof/.test(n)) return "Roofing";
    if (/landscap|lawn|garden/.test(n)) return "Landscaping";
    if (/clean/.test(n)) return "Cleaning";
    if (/dentist|dental/.test(n)) return "Dental";
    if (/barber|salon|hair/.test(n)) return "Beauty";
    if (/restaurant|cafe|pizza|grill|kitchen/.test(n)) return "Restaurant";
    if (/auto|mechanic|tire/.test(n)) return "Auto";
    if (/gym|fitness|yoga/.test(n)) return "Fitness";
    if (/\bpet(?:s)?\b|\bdogs?\b|\bcats?\b|\bgroom|\bveterinar|\banimal\b/.test(n)) return "Pet care";
    if (/board\s*(?:&|and)\s*care|assisted living|home health|senior care/.test(n)) return "Home care";
    if (/business\s*services|consult|bookkeep|virtual\s*assist|admin\s*support/.test(n)) return "Business services";
    if (/law|attorney|legal/.test(n)) return "Legal";
    if (/photo|studio/.test(n)) return "Photography";
    if (/real\s*estate|realtor/.test(n)) return "Real estate";
    return "";
  }

  function setPreviewFrameViewportClass(frame, vp) {
    if (!frame) return;
    frame.classList.add("ms-preview-frame");
    frame.classList.toggle("is-desktop", vp === "desktop");
    frame.classList.toggle("is-tablet", vp === "tablet");
    frame.classList.toggle("is-phone", vp === "phone");
    frame.classList.toggle("is-fullscreen", vp === "fullscreen");
  }

  function syncEmptyState() {
    const empty = document.getElementById("preview-empty");
    const loading = document.getElementById("preview-loading");
    const genError = document.getElementById("preview-gen-error");
    const frame = document.getElementById("preview-frame");
    const hasHtml = !!(state.html && state.html.trim());
    const showCode = state.mode === "code";
    const projectLoading = document.body.classList.contains("ms-lb-project-loading");
    // Overlay only while a real generate/load is active - never a fake "Generating..." state.
    const showLoading = (genProgressActive || projectLoading) && !showCode;
    const showGenError =
      !!(genError && !genError.hidden) && !showLoading && !hasHtml && !showCode;
    if (loading) {
      if (showLoading) {
        loading.hidden = false;
        loading.removeAttribute("hidden");
      } else {
        loading.hidden = true;
        loading.setAttribute("hidden", "");
      }
    }
    if (showLoading && projectLoading && !genProgressActive) {
      const fill = document.getElementById("preview-progress-fill");
      const pctEl = document.getElementById("preview-progress-pct");
      const thoughtEl = document.getElementById("preview-agent-thought");
      if (fill) fill.style.width = "35%";
      if (pctEl) pctEl.textContent = "";
      if (thoughtEl) thoughtEl.textContent = "Loading project";
      if (loading) loading.setAttribute("aria-label", "Loading project");
    }
    if (empty) empty.hidden = showLoading || showGenError || hasHtml || showCode;
    // Never use display:none on the preview iframe - Safari/Firefox can drop
    // written documents, leaving a blank preview when opening a project.
    if (frame) {
      frame.hidden = false;
      frame.removeAttribute("hidden");
      // Keep the frame visible whenever we have HTML - parking after generate
      // was leaving a blank gray preview with a 1×1 invisible iframe.
      const park = !hasHtml || showCode || ((genProgressActive || projectLoading) && !hasHtml);
      frame.classList.toggle("is-parked", park);
      if (!park) setPreviewFrameViewportClass(frame, state.viewport);
    }
  }

  function syncFullscreenUi() {
    const isFs = state.viewport === "fullscreen";
    document.body.classList.toggle("ms-lb-fullscreen", isFs);
    document.documentElement.classList.toggle("ms-lb-fullscreen", isFs);

    const exitBtn = document.getElementById("lb-exit-fullscreen");
    const browser = document.getElementById("preview-browser");
    if (browser) browser.classList.toggle("is-fullscreen", isFs);

    if (exitBtn) {
      // Keep the exit control on <body> so it is never trapped under mobile
      // overflow / stacking contexts inside the builder stage.
      if (isFs) {
        if (exitBtn.parentElement !== document.body) {
          if (!exitBtn.dataset.msFsHome) {
            const home = exitBtn.parentElement;
            if (home?.id) exitBtn.dataset.msFsHome = "#" + home.id;
            else exitBtn.dataset.msFsHome = "preview-browser";
          }
          document.body.appendChild(exitBtn);
        }
        exitBtn.hidden = false;
        exitBtn.removeAttribute("hidden");
      } else {
        exitBtn.hidden = true;
        exitBtn.setAttribute("hidden", "");
        const homeSel = exitBtn.dataset.msFsHome;
        let home = null;
        if (homeSel && homeSel.startsWith("#")) home = document.getElementById(homeSel.slice(1));
        if (!home) home = document.getElementById("preview-browser") || browser;
        if (home && exitBtn.parentElement !== home) home.appendChild(exitBtn);
      }
    }

    // Nudge layout after class changes so mobile browsers recompute the
    // fixed fullscreen stage (especially after scroll-container traps).
    if (isFs) {
      requestAnimationFrame(() => {
        applyPreviewViewportSize();
        try {
          window.scrollTo(0, 0);
        } catch (_) {
          /* ignore */
        }
      });
    }
  }

  const VIEWPORT_WIDTH_LIMITS = {
    desktop: { min: 480, defaultWidth: null },
    tablet: { min: 560, defaultWidth: 768 },
    phone: { min: 280, defaultWidth: 390 },
  };

  const VIEWPORT_HEIGHT_LIMITS = {
    desktop: { min: 360, defaultHeight: null },
    tablet: { min: 360, defaultHeight: null },
    phone: { min: 360, defaultHeight: null },
  };

  function isResizableViewport(vp) {
    return vp === "desktop" || vp === "tablet" || vp === "phone";
  }

  function previewWrapPadding(vp) {
    return vp === "desktop" ? 0 : 16;
  }

  function getViewportMaxWidth(vp) {
    const wrap = document.getElementById("preview-wrap");
    if (!wrap) return VIEWPORT_WIDTH_LIMITS[vp]?.defaultWidth || 1200;
    return Math.max(VIEWPORT_WIDTH_LIMITS[vp]?.min || 280, wrap.clientWidth - previewWrapPadding(vp));
  }

  function getViewportMaxHeight(vp) {
    const wrap = document.getElementById("preview-wrap");
    if (!wrap) return 900;
    const pad = vp === "desktop" ? 0 : 12;
    return Math.max(VIEWPORT_HEIGHT_LIMITS[vp]?.min || 360, wrap.clientHeight - pad);
  }

  function clampViewportWidth(vp, width) {
    const limits = VIEWPORT_WIDTH_LIMITS[vp];
    if (!limits) return width;
    const max = getViewportMaxWidth(vp);
    return Math.max(limits.min, Math.min(max, Math.round(width)));
  }

  function clampViewportHeight(vp, height) {
    const limits = VIEWPORT_HEIGHT_LIMITS[vp];
    if (!limits) return height;
    const max = getViewportMaxHeight(vp);
    return Math.max(limits.min, Math.min(max, Math.round(height)));
  }

  function ensureViewportWidth(vp) {
    if (!isResizableViewport(vp)) return null;
    if (state.viewportWidths[vp] != null) return state.viewportWidths[vp];
    const shell = document.getElementById("preview-frame-shell");
    if (shell) {
      const measured = Math.round(shell.getBoundingClientRect().width);
      if (measured > 0) {
        if (vp === "desktop" && measured >= getViewportMaxWidth(vp) - 2) {
          state.viewportWidths.desktop = null;
          return null;
        }
        state.viewportWidths[vp] = measured;
        return measured;
      }
    }
    state.viewportWidths[vp] = limitsDefaultWidth(vp);
    return state.viewportWidths[vp];
  }

  function ensureViewportHeight(vp) {
    if (!isResizableViewport(vp)) return null;
    if (state.viewportHeights[vp] != null) return state.viewportHeights[vp];
    const shell = document.getElementById("preview-frame-shell");
    if (shell) {
      const measured = Math.round(shell.getBoundingClientRect().height);
      if (measured > 0) {
        if (measured >= getViewportMaxHeight(vp) - 2) {
          state.viewportHeights[vp] = null;
          return null;
        }
        state.viewportHeights[vp] = measured;
        return measured;
      }
    }
    state.viewportHeights[vp] = limitsDefaultHeight(vp);
    return state.viewportHeights[vp];
  }

  function limitsDefaultWidth(vp) {
    return VIEWPORT_WIDTH_LIMITS[vp]?.defaultWidth ?? null;
  }

  function limitsDefaultHeight(vp) {
    return VIEWPORT_HEIGHT_LIMITS[vp]?.defaultHeight ?? null;
  }

  function resolveViewportWidthPx(vp) {
    const stored = state.viewportWidths[vp];
    if (stored != null) return clampViewportWidth(vp, stored);
    return getViewportMaxWidth(vp);
  }

  function resolveViewportHeightPx(vp) {
    const stored = state.viewportHeights[vp];
    if (stored != null) return clampViewportHeight(vp, stored);
    return getViewportMaxHeight(vp);
  }

  function pinShellSizeForTransition(shell) {
    if (!shell) return;
    const rect = shell.getBoundingClientRect();
    if (rect.width > 0) shell.style.width = Math.round(rect.width) + "px";
    if (rect.height > 0) shell.style.height = Math.round(rect.height) + "px";
  }

  function beginViewportEase(shell) {
    if (!shell) return;
    pinShellSizeForTransition(shell);
    shell.classList.add("is-vp-easing");
    shell.addEventListener(
      "transitionend",
      (event) => {
        if (event.target !== shell) return;
        if (event.propertyName !== "width" && event.propertyName !== "height") return;
        shell.classList.remove("is-vp-easing");
        syncPreviewSizeLabel(
          Math.round(shell.getBoundingClientRect().width),
          Math.round(shell.getBoundingClientRect().height)
        );
        if (state.mode === "edit") positionEditToolbar();
      },
      { once: true }
    );
  }

  function scheduleViewportSizeApply() {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => applyPreviewViewportSize());
    });
  }

  function resetViewportSize(vp) {
    if (!isResizableViewport(vp)) return;
    const shell = document.getElementById("preview-frame-shell");
    const shouldEase = shell && state.viewport === vp && state.mode !== "code";
    if (shouldEase) beginViewportEase(shell);
    state.viewportWidths[vp] = limitsDefaultWidth(vp);
    state.viewportHeights[vp] = limitsDefaultHeight(vp);
    state.viewportCustomized[vp] = false;
    if (shouldEase) scheduleViewportSizeApply();
    else applyPreviewViewportSize();
  }

  function hidePreviewSizeLabel(immediate) {
    const label = document.getElementById("preview-vp-size");
    if (!label) return;
    clearTimeout(previewSizeLabelHideTimer);
    clearTimeout(previewSizeLabelFadeTimer);
    previewSizeLabelHideTimer = null;
    previewSizeLabelFadeTimer = null;
    label.classList.remove("is-visible");
    if (immediate) {
      label.hidden = true;
      label.textContent = "";
      return;
    }
    previewSizeLabelFadeTimer = window.setTimeout(() => {
      label.hidden = true;
      previewSizeLabelFadeTimer = null;
    }, 460);
  }

  function syncPreviewSizeLabel(width, height) {
    const label = document.getElementById("preview-vp-size");
    if (!label) return;
    const show = isResizableViewport(state.viewport) && state.mode !== "code";
    if (!show) {
      hidePreviewSizeLabel(true);
      return;
    }
    const shell = document.getElementById("preview-frame-shell");
    const w = width ?? (shell ? Math.round(shell.getBoundingClientRect().width) : null);
    const h = height ?? (shell ? Math.round(shell.getBoundingClientRect().height) : null);
    if (!w || !h) {
      hidePreviewSizeLabel(true);
      return;
    }
    label.textContent = w + " × " + h;
    label.hidden = false;
    window.requestAnimationFrame(() => label.classList.add("is-visible"));
    clearTimeout(previewSizeLabelHideTimer);
    clearTimeout(previewSizeLabelFadeTimer);
    previewSizeLabelFadeTimer = null;
    previewSizeLabelHideTimer = window.setTimeout(() => {
      hidePreviewSizeLabel(false);
      previewSizeLabelHideTimer = null;
    }, PREVIEW_SIZE_LABEL_MS);
  }

  function applyPreviewViewportSize() {
    const shell = document.getElementById("preview-frame-shell");
    const wrap = document.getElementById("preview-wrap");
    const frame = document.getElementById("preview-frame");
    if (!shell || !wrap) return;

    const vp = state.viewport;
    // Desktop always fills the preview pane - resizing it collapses the shell
    // into a blank gray panel with a thin vertical resizer line in the center.
    const desktopFill = vp === "desktop" || vp === "fullscreen" || state.mode === "code";
    const canResize =
      !desktopFill &&
      isResizableViewport(vp) &&
      state.mode !== "code" &&
      state.viewport !== "fullscreen";
    const resizable = canResize;
    wrap.classList.toggle("is-vp-resizable", resizable);
    shell.className =
      "ms-preview-frame-shell" +
      (vp && vp !== "fullscreen" ? " is-" + vp : "") +
      (resizable ? " is-resizable" : "");

    if (!resizable) {
      // Clear any leftover drag sizing so the iframe can fill edge-to-edge.
      shell.style.width = "";
      shell.style.height = "";
      shell.style.maxWidth = "";
      shell.style.maxHeight = "";
      state.viewportCustomized.desktop = false;
      state.viewportWidths.desktop = null;
      state.viewportHeights.desktop = null;
      syncPreviewSizeLabel(null, null);
      setPreviewFrameViewportClass(frame, vp);
      if (state.mode === "edit") positionEditToolbar();
      return;
    }

    let width = resolveViewportWidthPx(vp);
    let height = resolveViewportHeightPx(vp);
    if (state.viewportWidths[vp] == null && vp !== "desktop") {
      state.viewportWidths[vp] = width;
    }
    // Prefer measured wrap size; fall back after layout if wrap was still 0×0.
    if ((wrap.clientWidth < 40 || wrap.clientHeight < 40) && wrap.dataset.msVpRetry !== "1") {
      wrap.dataset.msVpRetry = "1";
      requestAnimationFrame(() => {
        delete wrap.dataset.msVpRetry;
        applyPreviewViewportSize();
      });
    }
    shell.style.width = Math.max(width, VIEWPORT_WIDTH_LIMITS[vp]?.min || 280) + "px";
    shell.style.height = Math.max(height, VIEWPORT_HEIGHT_LIMITS[vp]?.min || 360) + "px";

    syncPreviewSizeLabel(width, height);

    setPreviewFrameViewportClass(frame, vp);
    if (state.mode === "edit") positionEditToolbar();
  }

  function applyPreviewViewportWidth() {
    applyPreviewViewportSize();
  }

  function applyViewportFrameClass() {
    const frame = document.getElementById("preview-frame");
    setPreviewFrameViewportClass(frame, state.viewport);
    syncFullscreenUi();
    setModeUi();
    applyPreviewViewportSize();
  }

  function setViewport(vp) {
    const prev = state.viewport;
    const shell = document.getElementById("preview-frame-shell");

    if (vp === "fullscreen") {
      if (state.viewport !== "fullscreen") {
        state.viewportBeforeFullscreen =
          state.viewport && state.viewport !== "fullscreen" ? state.viewport : state.viewportBeforeFullscreen;
      }
    } else {
      state.viewportBeforeFullscreen = vp;
    }

    // Switching back to desktop always restores full-bleed preview.
    if (vp === "desktop") {
      state.viewportCustomized.desktop = false;
      state.viewportWidths.desktop = null;
      state.viewportHeights.desktop = null;
      if (shell) {
        shell.style.width = "";
        shell.style.height = "";
      }
    }

    const shouldEase =
      shell &&
      prev !== vp &&
      isResizableViewport(prev) &&
      isResizableViewport(vp) &&
      prev !== "desktop" &&
      vp !== "desktop" &&
      state.mode !== "code";

    if (shouldEase) beginViewportEase(shell);

    state.viewport = vp;
    syncFullscreenUi();
    setModeUi();
    const frame = document.getElementById("preview-frame");
    if (vp === "fullscreen" && frame) {
      frame.classList.remove("is-parked");
      frame.hidden = false;
      frame.removeAttribute("hidden");
    }
    setPreviewFrameViewportClass(frame, vp);

    if (shouldEase) scheduleViewportSizeApply();
    else applyPreviewViewportSize();
  }

  function bindPreviewViewportResizer() {
    const shell = document.getElementById("preview-frame-shell");
    const wrap = document.getElementById("preview-wrap");
    const left = document.getElementById("preview-vp-resizer-left");
    const right = document.getElementById("preview-vp-resizer-right");
    const top = document.getElementById("preview-vp-resizer-top");
    const bottom = document.getElementById("preview-vp-resizer-bottom");
    if (!shell || !wrap || !left || !right || !top || !bottom) return;

    let dragging = false;
    let axis = "x";
    let startX = 0;
    let startY = 0;
    let startWidth = 0;
    let startHeight = 0;
    let edge = "right";

    const applyDragSize = (width, height) => {
      const vp = state.viewport;
      if (width != null) {
        state.viewportWidths[vp] = width;
        state.viewportCustomized[vp] = true;
        shell.style.width = width + "px";
      }
      if (height != null) {
        state.viewportHeights[vp] = height;
        state.viewportCustomized[vp] = true;
        shell.style.height = height + "px";
      }
      syncPreviewSizeLabel(
        width ?? state.viewportWidths[vp] ?? Math.round(shell.getBoundingClientRect().width),
        height ?? state.viewportHeights[vp] ?? Math.round(shell.getBoundingClientRect().height)
      );
      if (state.mode === "edit") positionEditToolbar();
    };

    const onPointerMove = (event) => {
      if (!dragging || !isResizableViewport(state.viewport)) return;
      const vp = state.viewport;
      if (axis === "x") {
        const delta = event.clientX - startX;
        const widthDelta = edge === "right" ? delta * 2 : -delta * 2;
        applyDragSize(clampViewportWidth(vp, startWidth + widthDelta), null);
      } else {
        const delta = event.clientY - startY;
        const heightDelta = edge === "bottom" ? delta * 2 : -delta * 2;
        applyDragSize(null, clampViewportHeight(vp, startHeight + heightDelta));
      }
      event.preventDefault();
    };

    const stopDrag = () => {
      if (!dragging) return;
      dragging = false;
      document.body.classList.remove("ms-lb-vp-resizing");
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", stopDrag);
      window.removeEventListener("pointercancel", stopDrag);
    };

    const startDrag = (event, nextAxis, side) => {
      // Desktop fills the pane - never enter resize mode (collapses the preview).
      if (state.viewport === "desktop" || state.viewport === "fullscreen") return;
      if (!isResizableViewport(state.viewport) || state.mode === "code") return;
      if (event.button != null && event.button !== 0) return;
      const vp = state.viewport;
      ensureViewportWidth(vp);
      ensureViewportHeight(vp);
      dragging = true;
      axis = nextAxis;
      edge = side;
      startX = event.clientX;
      startY = event.clientY;
      startWidth = shell.getBoundingClientRect().width;
      startHeight = shell.getBoundingClientRect().height;
      document.body.classList.add("ms-lb-vp-resizing");
      event.currentTarget.setPointerCapture?.(event.pointerId);
      window.addEventListener("pointermove", onPointerMove);
      window.addEventListener("pointerup", stopDrag);
      window.addEventListener("pointercancel", stopDrag);
      event.preventDefault();
    };

    left.addEventListener("pointerdown", (event) => startDrag(event, "x", "left"));
    right.addEventListener("pointerdown", (event) => startDrag(event, "x", "right"));
    top.addEventListener("pointerdown", (event) => startDrag(event, "y", "top"));
    bottom.addEventListener("pointerdown", (event) => startDrag(event, "y", "bottom"));

    const nudgeWidth = (side, step) => {
      if (!isResizableViewport(state.viewport) || state.mode === "code") return;
      const vp = state.viewport;
      ensureViewportWidth(vp);
      const current = state.viewportWidths[vp] ?? shell.getBoundingClientRect().width;
      applyDragSize(clampViewportWidth(vp, current + (side === "right" ? step : -step)), null);
    };

    const nudgeHeight = (side, step) => {
      if (!isResizableViewport(state.viewport) || state.mode === "code") return;
      const vp = state.viewport;
      ensureViewportHeight(vp);
      const current = state.viewportHeights[vp] ?? shell.getBoundingClientRect().height;
      applyDragSize(null, clampViewportHeight(vp, current + (side === "bottom" ? step : -step)));
    };

    left.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      const step = event.shiftKey ? 24 : 12;
      nudgeWidth(event.key === "ArrowRight" ? "right" : "left", step);
      event.preventDefault();
    });
    right.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      const step = event.shiftKey ? 24 : 12;
      nudgeWidth(event.key === "ArrowRight" ? "right" : "left", step);
      event.preventDefault();
    });
    top.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
      const step = event.shiftKey ? 24 : 12;
      nudgeHeight(event.key === "ArrowDown" ? "top" : "bottom", step);
      event.preventDefault();
    });
    bottom.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
      const step = event.shiftKey ? 24 : 12;
      nudgeHeight(event.key === "ArrowDown" ? "bottom" : "top", step);
      event.preventDefault();
    });

    window.addEventListener("resize", () => {
      if (!isResizableViewport(state.viewport)) return;
      applyPreviewViewportSize();
    });
  }

  function exitFullscreen() {
    if (state.viewport !== "fullscreen") return;
    const restore = state.viewportBeforeFullscreen || "desktop";
    setViewport(restore);
    if (state.mode === "edit") {
      positionEditToolbar();
      return;
    }
    if (state.mode !== "code") {
      updatePreview();
    }
  }

  function setModeUi() {
    document.querySelectorAll(".is-mode").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.mode === state.mode);
    });
    document.querySelectorAll(".is-vp").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.vp === state.viewport);
    });
    const browser = document.getElementById("preview-browser");
    if (browser) {
      browser.classList.toggle("is-code", state.mode === "code");
      browser.classList.toggle("is-edit", state.mode === "edit");
    }
  }

  const EDIT_STYLE_ID = "ms-lb-edit-style";
  const EDIT_HOVER_ATTR = "data-ms-edit-hover";
  const EDIT_SELECT_ATTR = "data-ms-edit-selected";
  const EDIT_DRAG_ATTR = "data-ms-edit-dragging";
  const EDIT_DROP_ATTR = "data-ms-edit-drop";
  const EDIT_AXIS_ATTR = "data-ms-edit-axis";
  const EDIT_REORDERABLE_ATTR = "data-ms-edit-reorderable";
  const EDIT_DROP_IMAGE_ATTR = "data-ms-edit-drop-image";
  const EDIT_DRAG_THRESHOLD_PX = 6;
  // Preview may run site scripts, but never with allow-same-origin (that combo escapes the sandbox).
  // Edit mode needs same-origin DOM access and strips scripts instead.
  const PREVIEW_SANDBOX_PREVIEW = "allow-scripts allow-forms";
  const PREVIEW_SANDBOX_EDIT = "allow-same-origin";

  /** Remove scripts/handlers so edit-mode sandbox="" does not flood the console. */
  function stripExecutableForEditSandbox(html) {
    const raw = String(html || "");
    if (!raw.trim()) return raw;
    try {
      const doc = new DOMParser().parseFromString(raw, "text/html");
      doc
        .querySelectorAll(
          "script, iframe, object, embed, applet, frame, frameset, " +
            "link[rel='preload'], link[rel='modulepreload'], link[rel='import'], " +
            "link[as='script'], link[rel='prefetch'], link[rel='prerender']"
        )
        .forEach((node) => node.remove());
      doc.querySelectorAll("*").forEach((el) => {
        if (!el.attributes) return;
        const drop = [];
        for (let i = 0; i < el.attributes.length; i++) {
          const attr = el.attributes[i];
          const name = String(attr.name || "");
          const value = String(attr.value || "");
          if (/^on/i.test(name)) drop.push(name);
          else if (
            /^(href|src|xlink:href|action|formaction)$/i.test(name) &&
            /^\s*(javascript|vbscript):/i.test(value)
          ) {
            drop.push(name);
          }
        }
        drop.forEach((n) => el.removeAttribute(n));
      });
      const root = doc.documentElement;
      return root ? "<!DOCTYPE html>\n" + root.outerHTML : raw;
    } catch (_) {
      return raw
        .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "")
        .replace(/<script\b[^>]*\/?>/gi, "")
        .replace(/\s+on[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "");
    }
  }

  function previewSandboxAllowsScripts(frame) {
    const sb = String(frame?.getAttribute("sandbox") || "");
    // Empty sandbox attribute means all restrictions (no scripts).
    if (frame?.hasAttribute("sandbox") && sb.trim() === "") return false;
    return /\ballow-scripts\b/i.test(sb);
  }
  const EDITABLE_TAGS = new Set([
    "img",
    "a",
    "button",
    "h1",
    "h2",
    "h3",
    "h4",
    "h5",
    "h6",
    "p",
    "li",
    "label",
    "span",
    "strong",
    "em",
    "small",
    "figcaption",
    "blockquote",
    "td",
    "th",
    "section",
    "header",
    "footer",
    "nav",
    "main",
    "article",
    "aside",
    "div",
  ]);
  const EDIT_SKIP_TAGS = new Set([
    "script",
    "style",
    "link",
    "meta",
    "title",
    "head",
    "html",
    "body",
    "svg",
    "path",
    "noscript",
    "iframe",
    "br",
    "hr",
  ]);

  const editState = {
    selected: null,
    hovered: null,
    history: [],
    historyIndex: -1,
    saveTimer: null,
    saveStatus: "idle",
    saveGeneration: 0,
    boundDoc: null,
    listeners: null,
    lastWrittenHtml: "",
    lastSandboxMode: "",
    skipRewrite: false,
    toolbarTab: "style",
    drag: null,
    didDrag: false,
    dropImageEl: null,
    previewObjectUrl: "",
    previewAssetUrls: [],
    previewPainted: false,
    previewRepaintTries: 0,
    uploadNavDoc: null,
    uploadNavHandler: null,
    previewPagePath: "",
  };

  function rgbToHex(color) {
    const raw = String(color || "").trim();
    if (/^#[0-9a-f]{6}$/i.test(raw)) return raw.toLowerCase();
    const m = raw.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/i);
    if (!m) return "#000000";
    return (
      "#" +
      [m[1], m[2], m[3]]
        .map((n) => Number(n).toString(16).padStart(2, "0"))
        .join("")
    );
  }

  function setEditSaveStatus(status, message) {
    editState.saveStatus = status;
    const el = document.getElementById("lb-edit-save-status");
    if (!el) return;
    const labels = {
      idle: "",
      unsaved: "Unsaved changes",
      saving: "Saving...",
      saved: "Saved",
      error: message || "Save failed - retrying",
    };
    const text = labels[status] || "";
    el.hidden = !text;
    el.textContent = text;
    el.classList.remove("is-unsaved", "is-saving", "is-saved", "is-error", "is-hint");
    if (status === "unsaved" || status === "saving" || status === "saved" || status === "error") {
      el.classList.add("is-" + status);
    }
  }

  function getPreviewFrame() {
    return document.getElementById("preview-frame");
  }

  function getPreviewDoc() {
    return getPreviewFrame()?.contentDocument || null;
  }

  function applyPreviewSandbox(mode) {
    const frame = getPreviewFrame();
    if (!frame) return;
    const next = mode === "edit" ? PREVIEW_SANDBOX_EDIT : PREVIEW_SANDBOX_PREVIEW;
    const prev = frame.getAttribute("sandbox") || "";
    if (prev !== next) {
      frame.setAttribute("sandbox", next);
      // Changing sandbox resets the iframe document - force a rewrite next.
      editState.lastWrittenHtml = "";
    }
    editState.lastSandboxMode = mode;
  }

  /** Close dangling tags so truncated model output still paints in the iframe. */
  function closeIncompleteHtml(html) {
    let out = String(html || "");
    if (!out.trim()) return out;
    const openScript = (out.match(/<script\b(?![^>]*\/>)/gi) || []).length;
    const closeScript = (out.match(/<\/script>/gi) || []).length;
    if (openScript > closeScript) {
      out += "\n</script>".repeat(openScript - closeScript);
    }
    const openStyle = (out.match(/<style\b/gi) || []).length;
    const closeStyle = (out.match(/<\/style>/gi) || []).length;
    if (openStyle > closeStyle) {
      out += "\n</style>".repeat(openStyle - closeStyle);
    }
    if (/<body[\s>]/i.test(out) && !/<\/body>/i.test(out)) out += "\n</body>";
    if (/<html[\s>]/i.test(out) && !/<\/html>/i.test(out)) out += "\n</html>";
    return out;
  }

  function revokePreviewObjectUrl() {
    if (editState.previewObjectUrl) {
      try {
        URL.revokeObjectURL(editState.previewObjectUrl);
      } catch (_) {
        /* ignore */
      }
      editState.previewObjectUrl = "";
    }
    const assets = Array.isArray(editState.previewAssetUrls) ? editState.previewAssetUrls : [];
    for (const url of assets) {
      try {
        URL.revokeObjectURL(url);
      } catch (_) {
        /* ignore */
      }
    }
    editState.previewAssetUrls = [];
  }

  function projectBusinessContext() {
    let ctx = state.project?.business_context;
    if (typeof ctx === "string") {
      try {
        ctx = JSON.parse(ctx);
      } catch (_) {
        ctx = null;
      }
    }
    return ctx && typeof ctx === "object" ? ctx : {};
  }

  function isTemplateFillProject() {
    const ctx = projectBusinessContext();
    const files = ctx.siteFiles;
    if (!files || typeof files !== "object") return false;
    if (ctx.generationMode === "template-fill") return true;
    // Older rows may lack generationMode but still ship brochure css/* + js/*.
    return Object.keys(files).some((k) => /\.css$/i.test(String(k || "")));
  }

  function siteFileText(entry) {
    if (entry == null) return "";
    if (typeof entry === "string") return entry;
    if (entry.encoding === "base64" || entry.binary) return "";
    return String(entry.content || "");
  }

  function siteFileEntry(files, path) {
    if (!files || !path) return null;
    const key = String(path || "").replace(/^\.\//, "");
    return files[key] || files["./" + key] || null;
  }

  function mimeForSitePath(path) {
    const p = String(path || "").toLowerCase();
    if (p.endsWith(".woff2")) return "font/woff2";
    if (p.endsWith(".woff")) return "font/woff";
    if (p.endsWith(".ttf")) return "font/ttf";
    if (p.endsWith(".otf")) return "font/otf";
    if (p.endsWith(".png")) return "image/png";
    if (p.endsWith(".jpg") || p.endsWith(".jpeg")) return "image/jpeg";
    if (p.endsWith(".gif")) return "image/gif";
    if (p.endsWith(".webp")) return "image/webp";
    if (p.endsWith(".svg")) return "image/svg+xml";
    if (p.endsWith(".ico")) return "image/x-icon";
    if (p.endsWith(".css")) return "text/css";
    if (p.endsWith(".js") || p.endsWith(".mjs")) return "text/javascript";
    return "application/octet-stream";
  }

  function siteFileToDataUrl(path, entry) {
    if (entry == null) return "";
    const mime = mimeForSitePath(path);
    if (typeof entry === "string") {
      return "data:" + mime + ";charset=utf-8," + encodeURIComponent(entry);
    }
    if (entry.encoding === "base64" || entry.binary) {
      const b64 = String(entry.content || "").replace(/\s+/g, "");
      if (!b64) return "";
      return "data:" + (entry.contentType || mime) + ";base64," + b64;
    }
    const text = String(entry.content || "");
    if (!text) return "";
    return "data:" + mime + ";charset=utf-8," + encodeURIComponent(text);
  }

  function resolveSiteRelativePath(fromPath, rel) {
    const baseDir = String(fromPath || "")
      .replace(/\\/g, "/")
      .split("/")
      .slice(0, -1);
    const parts = [...baseDir, ...String(rel || "").replace(/\\/g, "/").split("/")];
    const out = [];
    for (const part of parts) {
      if (!part || part === ".") continue;
      if (part === "..") out.pop();
      else out.push(part);
    }
    return out.join("/");
  }

  function rewriteCssUrlsForPreview(cssText, cssPath, files) {
    return String(cssText || "").replace(/url\(\s*(['"]?)([^'")]+)\1\s*\)/gi, (full, _q, raw) => {
      const href = String(raw || "").trim();
      if (!href || /^https?:|^data:|^blob:|^#|^\/\//i.test(href)) return full;
      const clean = href.split("?")[0].split("#")[0];
      const resolved = resolveSiteRelativePath(cssPath, clean);
      const entry = siteFileEntry(files, resolved);
      if (!entry) return full;
      const dataUrl = siteFileToDataUrl(resolved, entry);
      if (!dataUrl) return full;
      return 'url("' + dataUrl.replace(/"/g, "%22") + '")';
    });
  }

  /**
   * Build a data: module URL with relative imports rewritten to nested data: URLs.
   * Avoids import maps, which are unreliable in opaque srcdoc sandboxes.
   */
  function buildPreviewModuleDataUrl(path, textFiles, cache, stack) {
    const key = String(path || "").replace(/^\.\//, "").replace(/^\//, "");
    if (cache[key]) return cache[key];
    if (!textFiles[key]) return "";
    if (stack.has(key)) {
      // Cycle: return the eventual URL once filled (same string identity).
      if (!cache[key]) {
        cache[key] =
          "data:text/javascript;charset=utf-8," +
          encodeURIComponent(`/* cycle ${key} */`);
      }
      return cache[key];
    }
    stack.add(key);
    let body = String(textFiles[key] || "").replace(
      /(from\s+|import\s*\(\s*|export\s+[^'";]*?\s+from\s+|import\s+)(["'])(\.[^"']+)\2/g,
      (full, lead, quote, rel) => {
        const resolved = resolveSiteRelativePath(key, rel);
        if (!textFiles[resolved]) return full;
        const nested = buildPreviewModuleDataUrl(resolved, textFiles, cache, stack);
        if (!nested) return full;
        return `${lead}${quote}${nested}${quote}`;
      }
    );
    const url = "data:text/javascript;charset=utf-8," + encodeURIComponent(body);
    cache[key] = url;
    stack.delete(key);
    return url;
  }

  /** Keep hash / home links inside the srcdoc preview (./#x and ./ leave the iframe). */
  function normalizePreviewInPageLinks(html) {
    let out = String(html || "");
    out = out.replace(/\bhref=(["'])\.\/#([^"']*)\1/gi, "href=$1#$2$1");
    out = out.replace(/\bhref=(["'])\/#([^"']*)\1/gi, "href=$1#$2$1");
    out = out.replace(
      /(<a\b[^>]*\bclass=["'][^"']*\blogo\b[^"']*["'][^>]*\bhref=["'])(?:\.\/|\/|index\.html|\.\/index\.html)(["'])/gi,
      "$1#$2"
    );
    out = out.replace(
      /(<a\b[^>]*\bhref=["'])(?:\.\/|\/|index\.html|\.\/index\.html)(["'][^>]*\bclass=["'][^"']*\blogo\b)/gi,
      "$1#$2"
    );
    out = out.replace(
      /(<a\b[^>]*data-ms-field=["']brand\.logoText["'][^>]*\bhref=["'])(?:\.\/|\/|index\.html|\.\/index\.html)(["'])/gi,
      "$1#$2"
    );
    return out;
  }

  /** Classic-script fallback: menu + in-page nav when module scripts fail to boot. */
  function injectPreviewNavShim(html) {
    let out = String(html || "");
    if (/data-ms-preview-nav-shim=/i.test(out)) return out;
    const shimBody = [
      "(function(){",
      "if (window.__msPreviewNavShim) return;",
      "window.__msPreviewNavShim = 1;",
      "function setMenuOpen(open){",
      "var toggle = document.querySelector('.nav-toggle');",
      "var nav = document.getElementById('mobile-nav');",
      "if (!toggle || !nav) return;",
      "var on = !!open;",
      "document.documentElement.classList.toggle('menu-open', on);",
      "toggle.setAttribute('aria-expanded', on ? 'true' : 'false');",
      "toggle.setAttribute('aria-label', on ? 'Close menu' : 'Open menu');",
      "document.body.classList.toggle('scroll-locked', on);",
      "if (!on) document.body.style.paddingRight = '';",
      "}",
      "function goHash(id){",
      "if (!id) { window.scrollTo({ top: 0, behavior: 'smooth' }); return; }",
      "var el = document.getElementById(id) || document.querySelector('[name=\"' + id + '\"]');",
      "if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });",
      "else window.scrollTo({ top: 0, behavior: 'smooth' });",
      "}",
      "document.addEventListener('click', function(e){",
      "var t = e.target && e.target.closest && e.target.closest('.nav-toggle');",
      "if (t) {",
      "e.preventDefault();",
      "e.stopImmediatePropagation();",
      "setMenuOpen(!document.documentElement.classList.contains('menu-open'));",
      "return;",
      "}",
      "var a = e.target && e.target.closest && e.target.closest('a[href]');",
      "if (!a) return;",
      "var href = a.getAttribute('href') || '';",
      "var inMenu = !!a.closest('#mobile-nav');",
      "var isLogo = a.classList.contains('logo') || a.getAttribute('data-ms-field') === 'brand.logoText';",
      "if (inMenu || isLogo) setMenuOpen(false);",
      "if (href === '#' || href === '#top' || href === './' || href === '/' || href === './index.html' || href === 'index.html') {",
      "e.preventDefault(); goHash(''); return;",
      "}",
      "var hashIdx = href.indexOf('#');",
      "if (hashIdx >= 0 && !/^(https?:|mailto:|tel:)/i.test(href)) {",
      "e.preventDefault();",
      "goHash(href.slice(hashIdx + 1));",
      "}",
      "}, true);",
      "document.addEventListener('keydown', function(e){",
      "if (e.key === 'Escape') setMenuOpen(false);",
      "});",
      "})();",
    ].join("");
    const shim = `<script data-ms-preview-nav-shim="1">${shimBody}</script>`;
    if (/<\/body>/i.test(out)) out = out.replace(/<\/body>/i, shim + "\n</body>");
    else out += shim;
    return out;
  }

  function injectPreviewMenuCssFix(html) {
    let out = String(html || "");
    if (/data-ms-preview-menu-fix=/i.test(out)) return out;
    const css =
      `<style data-ms-preview-menu-fix="1">` +
      `html.menu-open .hero{pointer-events:none!important}` +
      `html.menu-open .site-header,html.menu-open .menu-screen,html.menu-open .header-inner,html.menu-open .header-inner *{pointer-events:auto!important}` +
      `html.menu-open .menu-screen{z-index:5}` +
      `html.menu-open .header-inner{z-index:6}` +
      `</style>`;
    if (/<\/head>/i.test(out)) out = out.replace(/<\/head>/i, css + "\n</head>");
    else out = css + out;
    return out;
  }

  function previewResolveMediaDataUrl(rawHref, files, fromPath) {
    const href = String(rawHref || "").trim();
    if (!href || /^(https?:|data:|blob:|#|mailto:|tel:|javascript:)/i.test(href)) return "";
    const clean = href.split("?")[0].split("#")[0].replace(/^\.\//, "").replace(/^\//, "");
    if (!clean) return "";
    const resolved = fromPath ? resolveSiteRelativePath(fromPath, clean) : clean;
    const entry = siteFileEntry(files, resolved) || siteFileEntry(files, clean);
    if (!entry) return "";
    return siteFileToDataUrl(resolved || clean, entry);
  }

  /**
   * Opaque srcdoc cannot load relative assets/*. Rewrite media + icons to data: URLs,
   * and drop dead empty image tags (broken logo marks beside the wordmark).
   */
  function rewritePreviewHtmlMedia(html, files) {
    if (!files || typeof files !== "object") return String(html || "");
    let out = String(html || "");

    // Remove imgs with no usable src (broken icon next to text logo).
    out = out.replace(/<img\b([^>]*)>/gi, (full, attrs) => {
      const srcMatch = attrs.match(/\bsrc\s*=\s*(["'])([\s\S]*?)\1/i);
      const src = srcMatch ? String(srcMatch[2] || "").trim() : "";
      if (!src || src === "#" || /^javascript:/i.test(src)) return "";
      return full;
    });

    const rewriteAttr = (attrName) => {
      const re = new RegExp(
        `(\\s${attrName}\\s*=\\s*)(["'])(?!https?:|data:|blob:)([^"']+)\\2`,
        "gi"
      );
      out = out.replace(re, (full, lead, quote, raw) => {
        const dataUrl = previewResolveMediaDataUrl(raw, files, "index.html");
        if (!dataUrl) return full;
        return lead + quote + dataUrl.replace(/"/g, "%22") + quote;
      });
    };

    rewriteAttr("src");
    rewriteAttr("poster");
    rewriteAttr("data-src");

    // srcset: rewrite each relative candidate.
    out = out.replace(/\bsrcset\s*=\s*(["'])([\s\S]*?)\1/gi, (full, quote, value) => {
      const parts = String(value || "")
        .split(",")
        .map((part) => part.trim())
        .filter(Boolean);
      if (!parts.length) return full;
      let changed = false;
      const next = parts.map((part) => {
        const m = part.match(/^(\S+)(\s+.*)?$/);
        if (!m) return part;
        const url = m[1];
        const desc = m[2] || "";
        if (/^(https?:|data:|blob:)/i.test(url)) return part;
        const dataUrl = previewResolveMediaDataUrl(url, files, "index.html");
        if (!dataUrl) return part;
        changed = true;
        return dataUrl.replace(/"/g, "%22") + desc;
      });
      if (!changed) return full;
      return "srcset=" + quote + next.join(", ") + quote;
    });

    // Favicon / apple-touch / image preload links.
    out = out.replace(/<link\b([^>]*)>/gi, (full, attrs) => {
      if (!/\brel\s*=\s*["'][^"']*\b(icon|apple-touch-icon|shortcut icon)\b/i.test(attrs) &&
          !(/\brel\s*=\s*["']preload["']/i.test(attrs) && /\bas\s*=\s*["']image["']/i.test(attrs))) {
        return full;
      }
      return full.replace(/\bhref\s*=\s*(["'])(?!https?:|data:|blob:)([^"']+)\1/i, (m, q, raw) => {
        const dataUrl = previewResolveMediaDataUrl(raw, files, "index.html");
        if (!dataUrl) return m;
        return "href=" + q + dataUrl.replace(/"/g, "%22") + q;
      });
    });

    return out;
  }

  /**
   * Preview iframe is sandboxed WITHOUT allow-same-origin, so parent blob: URLs cannot load.
   * Inline CSS (with data: fonts/images) and point module scripts at nested data: URLs.
   */
  function rewriteTemplateFillPreviewAssets(html) {
    const ctx = projectBusinessContext();
    const files = ctx.siteFiles;
    if (!files || typeof files !== "object") return html;

    const textFiles = {};
    for (const [path, entry] of Object.entries(files)) {
      const key = String(path || "").replace(/^\.\//, "").replace(/^\//, "");
      if (!/\.(css|js|mjs)$/i.test(key)) continue;
      const text = siteFileText(entry);
      if (text) textFiles[key] = text;
    }

    const cssByPath = {};
    const moduleUrlCache = {};
    const escapeStyleText = (css) => String(css || "").replace(/<\/style/gi, "<\\/style");

    for (const [path, text] of Object.entries(textFiles)) {
      if (/\.css$/i.test(path)) {
        cssByPath[path] = escapeStyleText(rewriteCssUrlsForPreview(text, path, files));
      }
    }

    let out = String(html || "");
    out = rewritePreviewHtmlMedia(out, files);

    // Skip re-inlining when the saved HTML already carries preview/server styles.
    const alreadyInlined =
      /data-ms-preview-css=|data-ms-inline=|data-ms-inline-bundle=/i.test(out) &&
      !/<link\b[^>]*rel=["']stylesheet["'][^>]*href=["'](?!https?:|data:|blob:)[^"']+["']/i.test(
        out
      );

    if (Object.keys(cssByPath).length && !alreadyInlined) {
      const replaceStylesheetLink = (full, href) => {
        const path = String(href || "")
          .replace(/^\.\//, "")
          .replace(/^\//, "")
          .split("?")[0];
        if (!path || /^(https?:|data:|blob:)/i.test(path)) return full;
        const css = cssByPath[path];
        if (!css) return full;
        const safePath = path.replace(/"/g, "");
        return `<style data-ms-preview-css="${safePath}">\n${css}\n</style>`;
      };
      out = out.replace(
        /<link\b[^>]*rel=["']stylesheet["'][^>]*href=["']([^"']+)["'][^>]*>/gi,
        replaceStylesheetLink
      );
      out = out.replace(
        /<link\b[^>]*href=["']([^"']+)["'][^>]*rel=["']stylesheet["'][^>]*>/gi,
        replaceStylesheetLink
      );

      // Nuclear fallback when links remain or nothing was inlined.
      const stillLinked =
        /<link\b[^>]*rel=["']stylesheet["'][^>]*href=["'](?!https?:|data:|blob:)[^"']+["']/i.test(
          out
        );
      const hasPreviewCss = /data-ms-preview-css=|data-ms-inline=/i.test(out);
      if (stillLinked || !hasPreviewCss) {
        const chunks = Object.keys(cssByPath)
          .sort()
          .map((path) => `/* ${path} */\n${cssByPath[path]}`);
        if (chunks.length) {
          const bundle =
            `<style data-ms-preview-css-bundle="1">\n${chunks.join("\n\n")}\n</style>`;
          if (/<\/head>/i.test(out)) out = out.replace(/<\/head>/i, bundle + "\n</head>");
          else out = bundle + out;
          out = out.replace(
            /<link\b[^>]*rel=["']stylesheet["'][^>]*href=["'](?!https?:|data:|blob:)[^"']+["'][^>]*>/gi,
            ""
          );
        }
      }
    }

    // Drop any prior importmap — nested data: module URLs do not need one, and stale maps break boots.
    out = out.replace(/<script\b[^>]*type=["']importmap["'][^>]*>[\s\S]*?<\/script>/gi, "");

    if (Object.keys(textFiles).length) {
      out = out.replace(
        /(<script\b[^>]*\bsrc=["'])([^"']+)(["'][^>]*>\s*<\/script>)/gi,
        (full, pre, src, post) => {
          const path = String(src || "")
            .replace(/^\.\//, "")
            .replace(/^\//, "")
            .split("?")[0];
          if (!path || /^(https?:|data:|blob:)/i.test(path)) return full;
          if (!textFiles[path]) return full;
          const dataUrl = buildPreviewModuleDataUrl(path, textFiles, moduleUrlCache, new Set());
          if (!dataUrl) return full;
          return `${pre}${dataUrl}${post}`;
        }
      );
    }

    out = normalizePreviewInPageLinks(out);
    out = injectPreviewMenuCssFix(out);
    out = injectPreviewNavShim(out);
    return out;
  }

  /**
   * Keep preview (and eventually saved HTML) scrollable on phones:
   * unlock body height locks, strip catastrophic div{overflow:hidden}, tame wide fixed nav docks.
   */
  function ensureMobileFriendlyHtml(html) {
    let out = String(html || "");
    if (!out.trim()) return out;

    if (!/<meta[^>]+name=["']viewport["']/i.test(out)) {
      out = out.replace(
        /<head([^>]*)>/i,
        '<head$1>\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">'
      );
    } else {
      out = out.replace(
        /<meta[^>]+name=["']viewport["'][^>]*>/i,
        '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">'
      );
    }

    // Brochure template-fill already owns sticky hero + gallery framing.
    if (isTemplateFillProject()) {
      out = out.replace(/<style[^>]*data-ms-mobile-fit=["']1["'][^>]*>[\s\S]*?<\/style>/gi, "");
      return out;
    }

    // AI sometimes emits `div { overflow: hidden }` which traps scroll on wrappers.
    out = out.replace(/\bdiv\s*\{([^{}]*)\}/gi, function (full, body, offset, source) {
      const before = String(source || "").slice(Math.max(0, Number(offset) - 48), offset);
      if (/faq/i.test(before)) return full;
      if (!/overflow\s*:\s*hidden/i.test(body)) return full;
      if (/^\s*overflow\s*:\s*hidden\s*;?\s*$/i.test(body)) {
        return "/* site: stripped-universal-div-overflow */";
      }
      const next = body
        .replace(/overflow\s*:\s*hidden\s*!important\s*;?/gi, "")
        .replace(/overflow\s*:\s*hidden\s*;?/gi, "");
      return "div{" + next + "}";
    });
    out = out.replace(
      /\b(html|body)\s*\{([^}]*?)overflow\s*:\s*hidden(\s*!important)?([^}]*)\}/gi,
      function (_full, sel, before, _imp, after) {
        return sel + "{" + before + "overflow: visible" + after + "}";
      }
    );

    const css = [
      "/* Mobile-fit - one scroll root (html), body must not trap scroll */",
      "html{max-width:100%!important;overflow-x:hidden!important;overflow-y:scroll!important;height:auto!important;max-height:none!important;-webkit-overflow-scrolling:touch}",
      "body{max-width:100%!important;overflow-x:hidden!important;overflow-y:visible!important;height:auto!important;max-height:none!important;min-height:100%;position:relative!important}",
      "img,video,canvas,svg{max-width:100%}",
      "iframe{max-width:100%}",
      ".nav,.dock,nav[class],header .dock,header nav{max-width:100%}",
      "body > div, main, .page, .wrapper, .site, .layout, .site-wrap, .app, #app, #root, #__next{overflow-x:hidden!important;overflow-y:visible!important;max-height:none!important;height:auto!important}",
      "@media (max-width:767px){",
      ".nav{padding:.65rem!important;left:0;right:0}",
      ".dock,header .dock,nav.dock{max-width:calc(100vw - 1.25rem);width:max-content;margin-left:auto;margin-right:auto;overflow-x:auto;-webkit-overflow-scrolling:touch;scrollbar-width:none;flex-wrap:nowrap}",
      ".dock::-webkit-scrollbar,header .dock::-webkit-scrollbar{display:none}",
      ".dock a,header .dock a{white-space:nowrap;flex:0 0 auto}",
      ".hero,.hero-content,section,.container{max-width:100vw;box-sizing:border-box}",
      ".hero{min-height:70svh;max-height:none;overflow:hidden}",
      ".hero-stage{width:100%;min-height:70svh;overflow:hidden;background-position:center;background-size:cover}",
      ".about-badge{right:.75rem!important;bottom:.75rem!important}",
      ".cred-strip,.hero-btns,.cta-btns{gap:.75rem}",
      "}",
      ".about-media,.media-slot,figure:has(> img){position:relative;overflow:hidden;min-height:180px;background:#e7e5e4}",
      ".about-media,.media-slot{aspect-ratio:4/5}",
      "body:not(.svc-list):not(.svc-feature) .card:has(> img){position:relative;overflow:hidden;aspect-ratio:3/4;min-height:220px;background:#e7e5e4}",
      ".card:has(> img) > img,.about-media img,.media-slot img,.hero-stage img,figure:has(> img) > img{display:block;width:100%;max-width:100%;height:100%;object-fit:cover}",
      ".gallery{display:grid;gap:.75rem}",
      ".gallery img{display:block;width:100%;max-width:100%;height:auto;aspect-ratio:4/3;min-height:160px;object-fit:cover;background:#e7e5e4}",
    ].join("");

    const styleTag = '<style data-ms-mobile-fit="1">' + css + "</style>";
    // Always refresh so older broken mobile-fit CSS gets replaced.
    if (/<style[^>]*data-ms-mobile-fit=["']1["'][^>]*>[\s\S]*?<\/style>/i.test(out)) {
      return out.replace(/<style[^>]*data-ms-mobile-fit=["']1["'][^>]*>[\s\S]*?<\/style>/i, styleTag);
    }
    if (/<\/head>/i.test(out)) return out.replace(/<\/head>/i, styleTag + "\n</head>");
    if (/<body[^>]*>/i.test(out)) return out.replace(/<body([^>]*)>/i, "<body$1>\n" + styleTag);
    return styleTag + out;
  }

  function markPreviewPainted(ok) {
    editState.previewPainted = !!ok;
    syncEmptyState();
  }

  function previewDocLooksPainted(doc) {
    if (!doc?.body) return false;
    const bodyHtml = String(doc.body.innerHTML || "").trim();
    if (!bodyHtml || bodyHtml === "<br>" || bodyHtml === "<br/>") return false;
    return !!doc.querySelector("h1, h2, nav, header, main, section, .hero, footer, .nav, p, a");
  }

  function getUploadSiteFilesMap() {
    const project = state.project || {};
    const ctx =
      project.business_context && typeof project.business_context === "object"
        ? project.business_context
        : {};
    const isUpload =
      project.template_id === "upload" ||
      ctx.source === "upload" ||
      !!ctx.siteFiles;
    if (!isUpload) return null;
    const files = ctx.siteFiles && typeof ctx.siteFiles === "object" ? ctx.siteFiles : null;
    if (!files || !Object.keys(files).length) return null;
    return { files, ctx };
  }

  function uploadEntryPath(ctx) {
    return String(ctx?.uploadEntry || "index.html").replace(/^\/+/, "") || "index.html";
  }

  function isUploadEntryPath(path, ctx) {
    const p = String(path || "")
      .replace(/^\/+/, "")
      .trim();
    if (!p || /^index\.html?$/i.test(p)) return true;
    return p === uploadEntryPath(ctx || state.project?.business_context);
  }

  function normalizeUploadHrefPath(href, ctx, files) {
    let raw = String(href || "").trim();
    if (!raw || /^(https?:|mailto:|tel:|javascript:|data:|blob:)/i.test(raw)) return "";
    if (raw.startsWith("#")) return "";
    try {
      const base = "https://preview.local/";
      const url = new URL(raw, base);
      if (url.origin !== "https://preview.local") return "";
      raw = decodeURIComponent(url.pathname || "");
    } catch (_) {
      raw = raw.split("#")[0].split("?")[0];
    }
    raw = String(raw || "")
      .replace(/\\/g, "/")
      .replace(/^\/+/, "");

    const prefixes = [ctx?.githubPath, String(ctx?.githubRepo || "").split("/").pop()]
      .map((p) => String(p || "").replace(/^\/+|\/+$/g, ""))
      .filter(Boolean);
    // Also strip leading folders that aren't themselves known pages.
    if (files && typeof files === "object") {
      for (const key of Object.keys(files)) {
        const parts = String(key).split("/").filter(Boolean);
        if (parts.length > 1) prefixes.push(parts.slice(0, -1).join("/"));
      }
    }
    const uniquePrefixes = [...new Set(prefixes)].sort((a, b) => b.length - a.length);
    for (const prefix of uniquePrefixes) {
      if (raw === prefix || raw === prefix + "/") return "index.html";
      if (raw.startsWith(prefix + "/")) raw = raw.slice(prefix.length + 1);
    }
    // Keep peeling unknown leading segments until a file match is possible.
    if (files && typeof files === "object") {
      let cur = raw;
      while (cur.includes("/")) {
        if (files[cur]) break;
        const next = cur.replace(/^[^/]+\//, "");
        if (!next || next === cur) break;
        cur = next;
      }
      raw = cur;
    }
    if (!raw || raw.endsWith("/")) raw = (raw || "") + "index.html";
    return raw.replace(/^\/+/, "");
  }

  function pickUploadFileHtml(files, ctx, key) {
    if (!key || !files) return null;
    if (isUploadEntryPath(key, ctx)) {
      return { path: key, html: state.html || files[key] || "" };
    }
    return { path: key, html: files[key] || "" };
  }

  function resolveUploadPreviewHtml(href) {
    const pack = getUploadSiteFilesMap();
    if (!pack) return null;
    const { files, ctx } = pack;
    const path = normalizeUploadHrefPath(href, ctx, files);
    if (!path) return null;
    const candidates = [
      path,
      path.replace(/^\.\//, ""),
      path.split("/").pop(),
    ].filter(Boolean);
    for (const key of candidates) {
      if (files[key]) return pickUploadFileHtml(files, ctx, key);
    }
    const lower = path.toLowerCase();
    const base = String(path.split("/").pop() || "").toLowerCase();
    for (const [key, html] of Object.entries(files)) {
      const keyLower = String(key).toLowerCase();
      const keyBase = String(key).split("/").pop()?.toLowerCase() || "";
      if (keyLower === lower || keyBase === lower || (base && keyBase === base)) {
        return pickUploadFileHtml(files, ctx, key) || { path: key, html };
      }
    }
    return null;
  }

  function currentUploadPreviewPath() {
    const pack = getUploadSiteFilesMap();
    const entry = uploadEntryPath(pack?.ctx);
    return String(editState.previewPagePath || entry).replace(/^\/+/, "") || entry;
  }

  /** Persist the HTML currently shown in the preview to entry html or siteFiles. */
  function commitPreviewHtmlToProject(rawHtml) {
    const html = String(rawHtml || "").trim();
    if (!html) return;
    const pack = getUploadSiteFilesMap();
    const path = currentUploadPreviewPath();
    if (!pack || isUploadEntryPath(path, pack.ctx)) {
      state.html = html;
      editState.lastWrittenHtml = html;
      return;
    }
    const ctx = { ...(state.project?.business_context || {}) };
    const siteFiles = { ...(ctx.siteFiles || {}) };
    siteFiles[path] = html;
    // Keep index/entry mirrors in sync when those keys exist.
    ctx.siteFiles = siteFiles;
    state.project = { ...(state.project || {}), business_context: ctx };
    editState.lastWrittenHtml = state.html;
  }

  function navigateUploadPreviewPage(resolved) {
    if (!resolved?.html) return false;
    // Save whatever page we are leaving before swapping.
    if (state.mode === "edit" && editState.boundDoc) {
      try {
        commitPreviewHtmlToProject(serializePreviewHtml());
      } catch (_) {
        /* ignore */
      }
      detachEditMode();
    }
    editState.skipRewrite = true;
    editState.previewPagePath = resolved.path;
    writePreviewDocument(resolved.html);
    // Keep rewrite gate tied to entry html so updatePreview doesn't thrash.
    editState.lastWrittenHtml = state.html;
    syncPreviewChromeUrl();
    if (state.mode === "edit") {
      const doc = getPreviewDoc();
      if (doc) attachEditMode(doc);
    }
    return true;
  }

  function bindUploadSitePreviewNav(doc) {
    if (!doc) return;
    // document.open/write clears listeners but keeps the same Document object,
    // so we must always re-attach (never skip on doc identity).
    if (editState.uploadNavHandler && editState.uploadNavDoc) {
      try {
        editState.uploadNavDoc.removeEventListener("click", editState.uploadNavHandler, true);
      } catch (_) {
        /* ignore */
      }
    }
    const handler = (e) => {
      const a = e.target?.closest?.("a[href]");
      if (!a) return;
      const href = a.getAttribute("href");
      if (!href || href.startsWith("#")) return;
      if (/^(mailto:|tel:|javascript:)/i.test(href)) return;
      if (/^https?:\/\//i.test(href) || href.startsWith("//")) return;
      if (!getUploadSiteFilesMap()) return;
      const resolved = resolveUploadPreviewHtml(href);
      if (!resolved?.html) {
        // Stop iframe from navigating to parent-origin 404 ("Cannot GET /...").
        if (/\.html?(?:[?#]|$)/i.test(href) || href.startsWith("/") || !/^[a-z]+:/i.test(href)) {
          e.preventDefault();
          e.stopPropagation();
        }
        return;
      }
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation?.();
      navigateUploadPreviewPage(resolved);
    };
    editState.uploadNavHandler = handler;
    editState.uploadNavDoc = doc;
    doc.addEventListener("click", handler, true);
  }

  function writePreviewDocument(html) {
    let frame = getPreviewFrame();
    if (!frame || !html) return null;
    // Keep the frame in the layout tree - never display:none / parked while painting.
    frame.hidden = false;
    frame.removeAttribute("hidden");
    frame.classList.remove("is-parked");
    markPreviewPainted(false);
    void frame.offsetWidth;
    setPreviewFrameViewportClass(frame, state.viewport);
    applyPreviewViewportSize();
    revokePreviewObjectUrl();
    let preparedHtml = html;
    // Brochure / template-fill sites need CSS inlined for the opaque preview sandbox.
    if (
      isTemplateFillProject() ||
      /<link\b[^>]*rel=["']stylesheet["'][^>]*href=["'](?!https?:|data:|blob:)[^"']+["']/i.test(
        String(preparedHtml || "")
      )
    ) {
      preparedHtml = rewriteTemplateFillPreviewAssets(preparedHtml);
    }
    const safeHtmlRaw = closeIncompleteHtml(
      ensureMobileFriendlyHtml(injectContactFormPreviewHtml(injectSiteFeaturesPreviewHtml(preparedHtml)))
    );
    const safeHtml = previewSandboxAllowsScripts(frame)
      ? safeHtmlRaw
      : stripExecutableForEditSandbox(safeHtmlRaw);
    // Force nav rebind after a fresh document load.
    editState.uploadNavDoc = null;

    const finishPaint = () => {
      const live = getPreviewFrame();
      if (!live) return;
      bindPreviewScrollBridge();
      let doc = null;
      try {
        doc = live.contentDocument;
      } catch (_) {
        doc = null;
      }
      // Preview sandbox omits allow-same-origin, so contentDocument is often opaque.
      if (doc) {
        try {
          bindUploadSitePreviewNav(doc);
        } catch (_) {
          /* ignore */
        }
      }
      live.classList.remove("is-parked");
      applyPreviewViewportSize();
      let painted = false;
      try {
        painted = doc ? previewDocLooksPainted(doc) : false;
      } catch (_) {
        painted = false;
      }
      if (!painted && live.clientWidth > 80 && live.clientHeight > 80) {
        painted = !live.classList.contains("is-parked");
      }
      markPreviewPainted(painted);
      if (!painted) {
        window.setTimeout(() => {
          try {
            const retry = getPreviewFrame()?.contentDocument;
            markPreviewPainted(retry ? previewDocLooksPainted(retry) : true);
          } catch (_) {
            markPreviewPainted(true);
          }
        }, 200);
      }
    };

    // Replace the iframe node so each paint gets a fresh JS realm.
    // Re-using document.write on the same frame redeclares const/let (pill, player, ...).
    try {
      const parent = frame.parentNode;
      if (parent) {
        const next = frame.cloneNode(false);
        next.removeAttribute("src");
        next.removeAttribute("srcdoc");
        next.className = frame.className;
        next.id = "preview-frame";
        next.title = frame.title || "Site preview";
        next.setAttribute(
          "sandbox",
          frame.getAttribute("sandbox") || PREVIEW_SANDBOX_PREVIEW
        );
        next.hidden = false;
        next.classList.remove("is-parked");
        parent.replaceChild(next, frame);
        frame = next;
        setPreviewFrameViewportClass(frame, state.viewport);
        applyPreviewViewportSize();
      }
    } catch (_) {
      /* keep existing frame */
      frame = getPreviewFrame() || frame;
    }

    let paintedSync = false;
    try {
      frame.srcdoc = safeHtml;
    } catch (_) {
      try {
        const blob = new Blob([safeHtml], { type: "text/html;charset=utf-8" });
        editState.previewObjectUrl = URL.createObjectURL(blob);
        frame.src = editState.previewObjectUrl;
      } catch (__) {
        /* last resort: document.write on blank frame */
        try {
          const doc = frame.contentDocument;
          if (doc) {
            doc.open("text/html", "replace");
            doc.write(safeHtml);
            doc.close();
            paintedSync = previewDocLooksPainted(doc);
            bindUploadSitePreviewNav(doc);
          }
        } catch (___) {
          paintedSync = false;
        }
      }
    }

    editState.lastWrittenHtml = html;
    frame.addEventListener("load", finishPaint, { once: true });
    window.setTimeout(finishPaint, 0);
    window.setTimeout(finishPaint, 120);
    if (paintedSync) finishPaint();
    try {
      return frame.contentDocument;
    } catch (_) {
      return null;
    }
  }

  /** Re-paint preview after layout - fixes blank iframe when opening a project in a new tab. */
  function ensurePreviewPainted() {
    if (!(state.html && String(state.html).trim())) return;
    if (state.mode === "code") return;
    const frame = getPreviewFrame();
    if (!frame) return;
    frame.classList.remove("is-parked");
    applyPreviewViewportSize();
    if (editState.lastWrittenHtml !== state.html) {
      editState.previewRepaintTries = 0;
      writePreviewDocument(state.html);
      return;
    }
    const doc = getPreviewDoc();
    // The preview sandbox often hides the document. A matching srcdoc is already painted.
    if (!doc || !doc.body) {
      markPreviewPainted(true);
      return;
    }
    if (doc.readyState !== "complete") return;
    if (previewDocLooksPainted(doc)) {
      editState.previewRepaintTries = 0;
      markPreviewPainted(true);
      return;
    }
    if ((editState.previewRepaintTries || 0) >= 1) {
      markPreviewPainted(true);
      return;
    }
    editState.previewRepaintTries = (editState.previewRepaintTries || 0) + 1;
    writePreviewDocument(state.html);
  }

  /** Schedule several paints - Finder swipe often finishes before the preview grid has height. */
  function schedulePreviewRepaint() {
    if (!(state.html && String(state.html).trim()) || state.mode === "code") return;
    markPreviewPainted(false);
    [0, 50, 150, 400, 900, 1800].forEach((ms) => {
      window.setTimeout(() => {
        if (!(state.html && String(state.html).trim()) || state.mode === "code") return;
        // Only rewrite when content is missing - avoid redeclaring preview scripts.
        ensurePreviewPainted();
      }, ms);
    });
    // Never leave the spinner up forever if paint detection is flaky.
    window.setTimeout(() => {
      if (!editState.previewPainted && state.html) markPreviewPainted(true);
    }, 4000);
  }

  /** Forward wheel/trackpad scroll into the preview iframe when chrome/overlays steal the event. */
  function bindPreviewScrollBridge() {
    const wrap = document.getElementById("preview-wrap");
    const frame = getPreviewFrame();
    if (!wrap || !frame || wrap.dataset.msScrollBridge === "1") return;
    wrap.dataset.msScrollBridge = "1";

    wrap.addEventListener(
      "wheel",
      (event) => {
        if (state.mode === "code") return;
        if (state.viewport === "fullscreen") return;
        const doc = frame.contentDocument;
        const win = frame.contentWindow;
        if (!doc || !win) return;

        // Let the iframe handle its own wheel when the pointer is over it.
        const path = typeof event.composedPath === "function" ? event.composedPath() : [];
        if (path.includes(frame)) return;

        const scrollingEl =
          doc.scrollingElement || doc.documentElement || doc.body;
        if (!scrollingEl) return;

        const maxScroll = Math.max(0, scrollingEl.scrollHeight - win.innerHeight);
        if (maxScroll <= 0) return;

        const next = Math.min(maxScroll, Math.max(0, scrollingEl.scrollTop + event.deltaY));
        if (next === scrollingEl.scrollTop) return;
        event.preventDefault();
        scrollingEl.scrollTop = next;
      },
      { passive: false }
    );
  }

  function setEditHint(msg) {
    const el = document.getElementById("lb-edit-save-status");
    if (!el || editState.saveStatus !== "idle") return;
    if (!msg) {
      el.hidden = true;
      el.textContent = "";
      el.classList.remove("is-hint");
      return;
    }
    el.hidden = false;
    el.textContent = msg;
    el.classList.add("is-hint");
  }

  function clearDragMarks(doc) {
    if (!doc) return;
    doc.querySelectorAll("[" + EDIT_DRAG_ATTR + "]").forEach((el) => {
      el.removeAttribute(EDIT_DRAG_ATTR);
    });
    doc.querySelectorAll("[" + EDIT_DROP_ATTR + "]").forEach((el) => {
      el.removeAttribute(EDIT_DROP_ATTR);
      el.removeAttribute(EDIT_AXIS_ATTR);
    });
    doc.querySelectorAll("[" + EDIT_REORDERABLE_ATTR + "]").forEach((el) => {
      el.removeAttribute(EDIT_REORDERABLE_ATTR);
    });
    doc.querySelectorAll("[" + EDIT_DROP_IMAGE_ATTR + "]").forEach((el) => {
      el.removeAttribute(EDIT_DROP_IMAGE_ATTR);
    });
    editState.dropImageEl = null;
  }

  function clearEditMarks(doc) {
    if (!doc) return;
    clearDragMarks(doc);
    doc.querySelectorAll("[" + EDIT_HOVER_ATTR + "]").forEach((el) => {
      el.removeAttribute(EDIT_HOVER_ATTR);
    });
    doc.querySelectorAll("[" + EDIT_SELECT_ATTR + "]").forEach((el) => {
      el.removeAttribute(EDIT_SELECT_ATTR);
    });
  }

  function serializePreviewHtml() {
    const doc = getPreviewDoc();
    if (!doc || !doc.documentElement) return state.html || "";
    clearEditMarks(doc);
    doc.getElementById(EDIT_STYLE_ID)?.remove();
    doc.querySelectorAll("[contenteditable]").forEach((el) => {
      el.removeAttribute("contenteditable");
      el.removeAttribute("spellcheck");
    });
    const html = "<!DOCTYPE html>\n" + doc.documentElement.outerHTML;
    ensureEditStyles(doc);
    if (editState.selected?.isConnected) {
      editState.selected.setAttribute(EDIT_SELECT_ATTR, "1");
      if (getReorderContext(editState.selected)) {
        editState.selected.setAttribute(EDIT_REORDERABLE_ATTR, "1");
      }
    }
    return html;
  }

  function ensureEditStyles(doc) {
    if (!doc) return;
    let style = doc.getElementById(EDIT_STYLE_ID);
    if (!style) {
      style = doc.createElement("style");
      style.id = EDIT_STYLE_ID;
      (doc.head || doc.documentElement).appendChild(style);
    }
    style.textContent =
      "[" +
      EDIT_HOVER_ATTR +
      "]{outline:2px dashed rgba(37,99,235,.75)!important;outline-offset:3px!important;cursor:pointer!important}" +
      "[" +
      EDIT_SELECT_ATTR +
      "]{outline:3px solid #2563eb!important;outline-offset:3px!important;box-shadow:0 0 0 4px rgba(37,99,235,.18)!important}" +
      "[" +
      EDIT_REORDERABLE_ATTR +
      "]{cursor:grab!important}" +
      "[" +
      EDIT_DRAG_ATTR +
      "]{opacity:.55!important;cursor:grabbing!important;outline:3px solid #2563eb!important;outline-offset:3px!important;user-select:none!important;-webkit-user-select:none!important}" +
      "[" +
      EDIT_DROP_ATTR +
      '="before"][' +
      EDIT_AXIS_ATTR +
      '="y"]{box-shadow:0 -3px 0 0 #2563eb!important}' +
      "[" +
      EDIT_DROP_ATTR +
      '="after"][' +
      EDIT_AXIS_ATTR +
      '="y"]{box-shadow:0 3px 0 0 #2563eb!important}' +
      "[" +
      EDIT_DROP_ATTR +
      '="before"][' +
      EDIT_AXIS_ATTR +
      '="x"]{box-shadow:-3px 0 0 0 #2563eb!important}' +
      "[" +
      EDIT_DROP_ATTR +
      '="after"][' +
      EDIT_AXIS_ATTR +
      '="x"]{box-shadow:3px 0 0 0 #2563eb!important}' +
      "[" +
      EDIT_DROP_IMAGE_ATTR +
      "]{outline:3px dashed #059669!important;outline-offset:4px!important;box-shadow:0 0 0 4px rgba(5,150,105,.2)!important}" +
      "[contenteditable=true]{outline:2px solid #60a5fa!important;outline-offset:3px!important;cursor:text!important}" +
      "*{scroll-behavior:auto!important}";
  }

  function isSkippedEditElement(el) {
    if (!el || el.nodeType !== 1) return true;
    return EDIT_SKIP_TAGS.has(el.tagName.toLowerCase());
  }

  function resolveEditableTarget(node) {
    let el = node;
    if (el && el.nodeType === 3) el = el.parentElement;
    while (el && el.nodeType === 1) {
      if (el === el.ownerDocument?.body || el === el.ownerDocument?.documentElement) {
        return null;
      }
      const tag = el.tagName.toLowerCase();
      if (!isSkippedEditElement(el) && EDITABLE_TAGS.has(tag)) {
        return el;
      }
      el = el.parentElement;
    }
    return null;
  }

  function targetFromFramePoint(clientX, clientY) {
    const frame = getPreviewFrame();
    const doc = frame?.contentDocument;
    if (!frame || !doc) return null;
    const rect = frame.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    const x = ((clientX - rect.left) / rect.width) * frame.clientWidth;
    const y = ((clientY - rect.top) / rect.height) * frame.clientHeight;
    return resolveEditableTarget(doc.elementFromPoint(x, y));
  }

  const TEXT_TAGS = new Set([
    "h1", "h2", "h3", "h4", "h5", "h6",
    "p", "li", "label", "span", "strong", "em", "small",
    "figcaption", "blockquote", "td", "th",
  ]);
  const SECTION_TAGS = new Set([
    "section", "header", "footer", "nav", "main", "article", "aside",
  ]);

  function classifyEditable(el) {
    if (!el) return "block";
    const tag = el.tagName.toLowerCase();
    if (tag === "img") return "image";
    if (tag === "a" || tag === "button") return "link";
    if (TEXT_TAGS.has(tag)) return "text";
    if (SECTION_TAGS.has(tag)) return "section";
    return "block";
  }

  function isPageSectionPeer(el) {
    if (!el || el.nodeType !== 1 || isSkippedEditElement(el)) return false;
    const tag = el.tagName.toLowerCase();
    return SECTION_TAGS.has(tag) || tag === "div";
  }

  /** Repeated siblings in the same container, or top-level page sections. */
  function getReorderContext(el) {
    if (!el?.parentElement) return null;
    const parent = el.parentElement;
    const doc = parent.ownerDocument;
    if (parent === doc?.documentElement) return null;
    const tag = el.tagName;
    const kind = classifyEditable(el);
    let peers;
    if (parent === doc?.body) {
      if (!isPageSectionPeer(el)) return null;
      peers = Array.from(parent.children).filter(isPageSectionPeer);
    } else if (kind === "section") {
      peers = Array.from(parent.children).filter(isPageSectionPeer);
    } else {
      peers = Array.from(parent.children).filter(
        (child) => child.nodeType === 1 && child.tagName === tag
      );
    }
    if (peers.length < 2 || !peers.includes(el)) return null;
    const index = peers.indexOf(el);
    return {
      canPrev: index > 0,
      canNext: index < peers.length - 1,
      index,
      total: peers.length,
      parent,
      peers,
    };
  }

  function moveElementAmongPeers(el, direction) {
    const ctx = getReorderContext(el);
    if (!ctx) return;
    const peers = ctx.peers || [];
    const index = peers.indexOf(el);
    if (index < 0) return;
    if (direction === "prev" && ctx.canPrev) {
      ctx.parent.insertBefore(el, peers[index - 1]);
    } else if (direction === "next" && ctx.canNext) {
      const after = peers[index + 1];
      ctx.parent.insertBefore(el, after.nextElementSibling);
    }
  }

  function isHorizontalReorderParent(parent) {
    if (!parent) return false;
    const win = parent.ownerDocument?.defaultView;
    const cs = win?.getComputedStyle(parent);
    if (!cs) return false;
    const display = cs.display || "";
    if (display.includes("grid")) {
      const cols = cs.gridTemplateColumns || "";
      if (cols && cols !== "none" && cols.split(" ").filter(Boolean).length > 1) return true;
    }
    if (display.includes("flex")) {
      const dir = cs.flexDirection || "row";
      return dir === "row" || dir === "row-reverse";
    }
    return false;
  }

  function getReorderPeers(el) {
    const ctx = getReorderContext(el);
    if (!ctx) return null;
    return { parent: ctx.parent, peers: ctx.peers || [], horizontal: isHorizontalReorderParent(ctx.parent) };
  }

  function clearDropIndicators(doc) {
    if (!doc) return;
    doc.querySelectorAll("[" + EDIT_DROP_ATTR + "]").forEach((node) => {
      node.removeAttribute(EDIT_DROP_ATTR);
      node.removeAttribute(EDIT_AXIS_ATTR);
    });
  }

  function resolveDropSlot(dragEl, clientX, clientY) {
    const info = getReorderPeers(dragEl);
    if (!info) return null;
    const { peers, horizontal } = info;
    let insertBefore = null;
    for (let i = 0; i < peers.length; i++) {
      const peer = peers[i];
      if (peer === dragEl) continue;
      const r = peer.getBoundingClientRect();
      const before = horizontal
        ? clientX < r.left + r.width / 2
        : clientY < r.top + r.height / 2;
      if (before) {
        insertBefore = peer;
        break;
      }
    }
    return { insertBefore, horizontal, peers, parent: info.parent };
  }

  function paintDropIndicator(dragEl, slot) {
    const doc = dragEl?.ownerDocument;
    if (!doc) return;
    clearDropIndicators(doc);
    if (!slot) return;
    const axis = slot.horizontal ? "x" : "y";
    const { insertBefore, peers } = slot;
    let markEl = null;
    let side = "before";
    if (insertBefore) {
      markEl = insertBefore;
      side = "before";
    } else {
      const last = peers.filter((p) => p !== dragEl).pop() || peers[peers.length - 1];
      markEl = last;
      side = "after";
    }
    if (!markEl || markEl === dragEl) return;
    markEl.setAttribute(EDIT_DROP_ATTR, side);
    markEl.setAttribute(EDIT_AXIS_ATTR, axis);
  }

  function applyReorderDrop(dragEl, slot) {
    if (!dragEl || !slot || !dragEl.parentNode) return false;
    const { insertBefore, parent } = slot;
    if (insertBefore === dragEl) return false;
    if (insertBefore) {
      if (dragEl.nextElementSibling === insertBefore) return false;
      if (insertBefore.parentNode !== parent) return false;
      parent.insertBefore(dragEl, insertBefore);
      return true;
    }
    if (parent.lastElementChild === dragEl) return false;
    parent.appendChild(dragEl);
    return true;
  }

  function endPointerDrag(commit) {
    const drag = editState.drag;
    const doc = editState.boundDoc;
    editState.drag = null;

    if (doc) {
      clearDropIndicators(doc);
      doc.querySelectorAll("[" + EDIT_DRAG_ATTR + "]").forEach((node) => {
        node.removeAttribute(EDIT_DRAG_ATTR);
      });
    }

    if (drag?.active && drag.el?.isConnected) {
      editState.didDrag = true;
      const el = drag.el;
      if (commit && drag.slot) {
        editState.selected = el;
        el.setAttribute(EDIT_SELECT_ATTR, "1");
        commitEditChange((node) => {
          applyReorderDrop(node, drag.slot);
        });
      } else {
        selectEditable(el, { keepTab: true });
      }
    }

    window.setTimeout(() => {
      editState.didDrag = false;
    }, 0);
  }

  function pushEditHistory() {
    const snap = serializePreviewHtml();
    if (!snap) return;
    if (editState.historyIndex >= 0 && editState.history[editState.historyIndex] === snap) {
      return;
    }
    editState.history = editState.history.slice(0, editState.historyIndex + 1);
    editState.history.push(snap);
    if (editState.history.length > 40) editState.history.shift();
    editState.historyIndex = editState.history.length - 1;
  }

  function restoreEditSnapshot(html) {
    state.html = html;
    editState.lastWrittenHtml = "";
    editState.selected = null;
    editState.hovered = null;
    hideEditToolbar();
    editState.skipRewrite = false;
    const doc = writePreviewDocument(html);
    if (doc) attachEditMode(doc);
    scheduleEditAutosave();
  }

  function undoEdit() {
    if (editState.historyIndex <= 0) return;
    editState.historyIndex -= 1;
    restoreEditSnapshot(editState.history[editState.historyIndex]);
  }

  function redoEdit() {
    if (editState.historyIndex >= editState.history.length - 1) return;
    editState.historyIndex += 1;
    restoreEditSnapshot(editState.history[editState.historyIndex]);
  }

  function hideEditToolbar() {
    const toolbar = document.getElementById("lb-edit-toolbar");
    if (toolbar) toolbar.hidden = true;
  }

  function positionEditToolbar() {
    const toolbar = document.getElementById("lb-edit-toolbar");
    const wrap = document.getElementById("preview-wrap");
    const frame = document.getElementById("preview-frame");
    const el = editState.selected;
    if (!toolbar || !wrap || !frame || !el || !el.isConnected) {
      hideEditToolbar();
      return;
    }
    toolbar.hidden = false;

    const place = () => {
      if (!el.isConnected) return;
      const wrapRect = wrap.getBoundingClientRect();
      const frameRect = frame.getBoundingClientRect();
      const elRect = el.getBoundingClientRect();
      const gap = 14;
      const pad = 10;
      const tbW = Math.min(toolbar.offsetWidth || 300, wrap.clientWidth - pad * 2);
      const tbH = toolbar.offsetHeight || 140;

      const elTop = frameRect.top - wrapRect.top + elRect.top;
      const elBottom = frameRect.top - wrapRect.top + elRect.bottom;
      const elMidX = frameRect.left - wrapRect.left + elRect.left + elRect.width / 2;

      const spaceAbove = elTop - pad;
      const spaceBelow = wrap.clientHeight - elBottom - pad;
      const need = tbH + gap;

      let top;
      let placeSide = "above";
      if (spaceAbove >= need || (spaceAbove >= spaceBelow && spaceAbove >= tbH * 0.55)) {
        top = elTop - tbH - gap;
        placeSide = "above";
        if (top < pad) {
          top = elBottom + gap;
          placeSide = "below";
        }
      } else {
        top = elBottom + gap;
        placeSide = "below";
      }

      if (placeSide === "below" && top + tbH > wrap.clientHeight - pad && spaceAbove > spaceBelow) {
        top = Math.max(pad, elTop - tbH - gap);
        placeSide = "above";
      }

      top = Math.max(pad, Math.min(top, wrap.clientHeight - tbH - pad));

      // Keep clear of the selection when possible (avoid covering mid-element).
      if (placeSide === "above" && top + tbH + 4 > elTop) {
        const below = elBottom + gap;
        if (below + tbH <= wrap.clientHeight - pad) {
          top = below;
          placeSide = "below";
        }
      }
      if (placeSide === "below" && top < elBottom - 4) {
        const above = elTop - tbH - gap;
        if (above >= pad) {
          top = above;
          placeSide = "above";
        }
      }

      let left = elMidX - tbW / 2;
      left = Math.max(pad, Math.min(left, wrap.clientWidth - tbW - pad));

      toolbar.style.top = top + "px";
      toolbar.style.left = left + "px";
      toolbar.dataset.place = placeSide;
    };

    place();
    requestAnimationFrame(place);
  }

  function editBtn(action, label, opts) {
    opts = opts || {};
    return (
      '<button type="button" class="ms-lb-edit-btn' +
      (opts.danger ? " is-danger" : "") +
      (opts.primary ? " is-primary" : "") +
      (opts.icon ? " is-icon" : "") +
      '" data-edit-action="' +
      action +
      '"' +
      (opts.title ? ' title="' + String(opts.title).replace(/"/g, "&quot;") + '"' : "") +
      (opts.disabled ? " disabled" : "") +
      ">" +
      label +
      "</button>"
    );
  }

  function editGroup(inner) {
    return '<div class="ms-lb-edit-group">' + inner + "</div>";
  }

  function editSection(label, inner) {
    return (
      '<div class="ms-lb-edit-section">' +
      '<span class="ms-lb-edit-section-label">' +
      label +
      "</span>" +
      '<div class="ms-lb-edit-section-body">' +
      inner +
      "</div></div>"
    );
  }

  const SITE_IMAGES_BUCKET = "site-images";
  const SITE_IMAGE_MAX_BYTES = 5 * 1024 * 1024;
  const SITE_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);

  function siteImageExt(type) {
    if (type === "image/png") return "png";
    if (type === "image/webp") return "webp";
    if (type === "image/gif") return "gif";
    return "jpg";
  }

  function sanitizeSiteImageName(name) {
    return String(name || "image")
      .replace(/\.[^.]+$/, "")
      .replace(/[^a-zA-Z0-9_-]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 48) || "image";
  }

  function siteImageScopeId() {
    return (
      String(state.leadId || state.project?.lead_id || "").trim() ||
      String(state.projectId || "").trim() ||
      "draft"
    );
  }

  function setEditUploadStatus(msg, kind) {
    const el = document.getElementById("lb-edit-upload-status");
    if (!el) return;
    el.textContent = msg || "";
    el.classList.remove("is-error", "is-ok");
    if (kind === "error") el.classList.add("is-error");
    if (kind === "ok") el.classList.add("is-ok");
  }

  async function uploadSiteImage(file) {
    if (!file) throw new Error("Choose an image first.");
    if (!SITE_IMAGE_TYPES.has(file.type)) throw new Error("Use JPG, PNG, WebP, or GIF.");
    if (file.size > SITE_IMAGE_MAX_BYTES) throw new Error("Image must be 5 MB or smaller.");
    if (!state.projectId) throw new Error("Save or generate a site before uploading images.");

    const user = await window.StudioAuth.getUser();
    if (!user?.id) throw new Error("Sign in required to upload images.");

    const client = window.SiteSupabase?.getClient?.();
    if (!client) throw new Error("Storage is not configured.");

    const scope = siteImageScopeId().replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 80) || "draft";
    const path =
      user.id +
      "/" +
      scope +
      "/" +
      Date.now() +
      "-" +
      sanitizeSiteImageName(file.name) +
      "." +
      siteImageExt(file.type);

    const { error } = await client.storage.from(SITE_IMAGES_BUCKET).upload(path, file, {
      cacheControl: "3600",
      upsert: false,
      contentType: file.type,
    });
    if (error) throw error;

    const { data } = client.storage.from(SITE_IMAGES_BUCKET).getPublicUrl(path);
    const url = String(data?.publicUrl || "").trim();
    if (!url) throw new Error("Upload succeeded but URL is missing.");
    return url + (url.includes("?") ? "&" : "?") + "t=" + Date.now();
  }

  async function handleSiteImageUpload(file, imageEl) {
    const btn = document.getElementById("lb-edit-upload-btn");
    const input = document.getElementById("lb-edit-file");
    const target = imageEl || editState.selected;
    if (!target || classifyEditable(target) !== "image") return;
    if (editState.selected !== target) selectEditable(target);
    try {
      if (btn) btn.disabled = true;
      setEditUploadStatus("Uploading...");
      const url = await uploadSiteImage(file);
      commitEditChange((node) => {
        node.setAttribute("src", url);
      });
      const srcInput = document.getElementById("lb-edit-src");
      if (srcInput) srcInput.value = url;
      const thumb = document.getElementById("lb-edit-thumb");
      if (thumb) {
        thumb.src = url;
        thumb.classList.remove("is-empty");
        thumb.alt = "";
      }
      setEditUploadStatus("Uploaded", "ok");
      window.StudioToast?.success?.("Image uploaded");
    } catch (e) {
      setEditUploadStatus(e.message || "Upload failed", "error");
      window.StudioToast?.error?.(e.message || "Upload failed");
    } finally {
      if (btn) btn.disabled = false;
      if (input) input.value = "";
    }
  }

  function defaultEditToolbarTab(kind) {
    if (kind === "image") return "media";
    if (kind === "section") return "layout";
    return "style";
  }

  function editToolbarTabsFor(kind, el) {
    const tabs = [];
    if (kind === "text" || kind === "link" || kind === "block" || kind === "section") {
      tabs.push({ id: "style", label: "Style" });
    }
    tabs.push({ id: "layout", label: "Layout" });
    if (kind === "image") tabs.push({ id: "media", label: "Media" });
    if (kind === "link" || el?.tagName?.toLowerCase() === "a") {
      tabs.push({ id: "content", label: "Link" });
    }
    return tabs;
  }

  function renderEditToolbar() {
    const el = editState.selected;
    const tabsEl = document.getElementById("lb-edit-tabs");
    const main = document.getElementById("lb-edit-toolbar-main");
    const foot = document.getElementById("lb-edit-toolbar-foot");
    if (!tabsEl || !main || !foot || !el) {
      hideEditToolbar();
      return;
    }
    const kind = classifyEditable(el);
    const doc = el.ownerDocument;
    const computed = doc.defaultView?.getComputedStyle(el);
    const textColor = rgbToHex(computed?.color || "#000000");
    const bgColor = rgbToHex(computed?.backgroundColor || "#ffffff");
    const tabs = editToolbarTabsFor(kind, el);
    if (!tabs.some((t) => t.id === editState.toolbarTab)) {
      editState.toolbarTab = tabs[0]?.id || "style";
    }
    const tab = editState.toolbarTab;

    tabsEl.innerHTML = tabs
      .map(
        (t) =>
          '<button type="button" class="ms-lb-edit-tab' +
          (t.id === tab ? " is-active" : "") +
          '" role="tab" aria-selected="' +
          (t.id === tab ? "true" : "false") +
          '" data-edit-tab="' +
          t.id +
          '">' +
          t.label +
          "</button>"
      )
      .join("");

    let body = "";
    if (tab === "style") {
      const chunks = [];
      if (kind === "text" || kind === "link" || kind === "block") {
        chunks.push(
          editSection(
            "Text",
            editGroup(editBtn("edit-text", "Edit text")) +
              editGroup(
                editBtn("align-left", "Left", { title: "Align left" }) +
                  editBtn("align-center", "Center", { title: "Align center" }) +
                  editBtn("align-right", "Right", { title: "Align right" })
              )
          )
        );
        chunks.push(
          editSection(
            "Size & color",
            editGroup(
              editBtn("size-down", "A−", { title: "Smaller" }) +
                editBtn("size-up", "A+", { title: "Larger" })
            ) +
              '<label class="ms-lb-edit-swatch" title="Text color">' +
              '<input class="ms-lb-edit-color" type="color" data-edit-action="text-color" value="' +
              textColor +
              '">' +
              '<span class="ms-lb-edit-swatch-label">Text</span>' +
              "</label>"
          )
        );
      }
      if (kind === "section" || kind === "block") {
        chunks.push(
          editSection(
            "Background",
            '<label class="ms-lb-edit-swatch" title="Background color">' +
              '<input class="ms-lb-edit-color" type="color" data-edit-action="bg-color" value="' +
              (bgColor === "#000000" ? "#ffffff" : bgColor) +
              '">' +
              '<span class="ms-lb-edit-swatch-label">Fill color</span>' +
              "</label>"
          )
        );
      }
      if (!chunks.length) {
        body = '<p class="ms-lb-edit-empty">No style options for this element.</p>';
      } else {
        body = '<div class="ms-lb-edit-panel">' + chunks.join("") + "</div>";
      }
    } else if (tab === "layout") {
      const chunks = [];
      if (kind === "section" || kind === "block") {
        chunks.push(
          editSection(
            "Spacing",
            editGroup(
              editBtn("pad-less", "− Space", { title: "Less padding" }) +
                editBtn("pad-more", "+ Space", { title: "More padding" })
            )
          )
        );
      }
      const reorder = getReorderContext(el);
      if (reorder) {
        const horizontalReorder = isHorizontalReorderParent(reorder.parent);
        const prevLabel = horizontalReorder ? "<-" : "↑";
        const nextLabel = horizontalReorder ? "->" : "↓";
        const prevTitle = horizontalReorder ? "Move earlier" : "Move up";
        const nextTitle = horizontalReorder ? "Move later" : "Move down";
        chunks.push(
          editSection(
            "Order",
            editGroup(
              editBtn("move-prev", prevLabel, {
                icon: true,
                title: prevTitle,
                disabled: !reorder.canPrev,
              }) +
                editBtn("move-next", nextLabel, {
                  icon: true,
                  title: nextTitle,
                  disabled: !reorder.canNext,
                })
            ) +
              '<span class="ms-lb-edit-count">' +
              (reorder.index + 1) +
              " of " +
              reorder.total +
              "</span>" +
              '<span class="ms-lb-edit-hint">Or drag to reorder</span>'
          )
        );
      }
      chunks.push(
        editSection(
          "Element",
          editGroup(editBtn("duplicate", "Duplicate") + editBtn("hide", "Hide"))
        )
      );
      body = '<div class="ms-lb-edit-panel">' + chunks.join("") + "</div>";
    } else if (tab === "media" && kind === "image") {
      const src = String(el.getAttribute("src") || "").trim();
      const alt = String(el.getAttribute("alt") || "");
      body =
        '<div class="ms-lb-edit-panel ms-lb-edit-panel-fields">' +
        '<p class="ms-lb-edit-hint">Drop an image onto the preview, or upload here</p>' +
        '<div class="ms-lb-edit-image-row">' +
        (src
          ? '<img class="ms-lb-edit-thumb" id="lb-edit-thumb" src="' +
            src.replace(/"/g, "&quot;") +
            '" alt="">'
          : '<div class="ms-lb-edit-thumb is-empty" id="lb-edit-thumb" aria-hidden="true">No image</div>') +
        '<div class="ms-lb-edit-upload">' +
        '<button type="button" class="ms-lb-edit-upload-btn" id="lb-edit-upload-btn">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>' +
        "Upload image</button>" +
        '<input class="ms-lb-edit-file" id="lb-edit-file" type="file" accept="image/jpeg,image/png,image/webp,image/gif">' +
        '<p class="ms-lb-edit-upload-status" id="lb-edit-upload-status"></p>' +
        "</div></div>" +
        '<div class="ms-lb-edit-field">' +
        '<span class="ms-lb-edit-label">Image URL</span>' +
        '<input class="ms-lb-edit-input" id="lb-edit-src" type="url" value="' +
        src.replace(/"/g, "&quot;") +
        '" placeholder="https://..."></div>' +
        '<div class="ms-lb-edit-field">' +
        '<span class="ms-lb-edit-label">Alt text</span>' +
        '<input class="ms-lb-edit-input" id="lb-edit-alt" type="text" value="' +
        alt.replace(/"/g, "&quot;") +
        '" placeholder="Describe the image"></div></div>';
    } else if (tab === "content") {
      body =
        '<div class="ms-lb-edit-panel ms-lb-edit-panel-fields">' +
        '<div class="ms-lb-edit-field">' +
        '<span class="ms-lb-edit-label">Link URL</span>' +
        '<input class="ms-lb-edit-input" id="lb-edit-href" type="url" value="' +
        String(el.getAttribute("href") || "").replace(/"/g, "&quot;") +
        '" placeholder="https://..."></div></div>';
    } else {
      body = '<p class="ms-lb-edit-empty">Nothing here for this element.</p>';
    }

    main.innerHTML = body;
    foot.innerHTML =
      editGroup(
        editBtn("undo", "Undo", { disabled: editState.historyIndex <= 0, title: "Undo" }) +
          editBtn("redo", "Redo", {
            disabled: editState.historyIndex >= editState.history.length - 1,
            title: "Redo",
          })
      ) + editGroup(editBtn("delete", "Delete", { danger: true }));

    positionEditToolbar();
  }

  function selectEditable(el, opts) {
    opts = opts || {};
    const doc = getPreviewDoc();
    if (!doc) return;
    clearEditMarks(doc);
    editState.hovered = null;
    editState.selected = el;
    if (el) {
      el.setAttribute(EDIT_SELECT_ATTR, "1");
      if (getReorderContext(el)) el.setAttribute(EDIT_REORDERABLE_ATTR, "1");
      if (!opts.keepTab) {
        editState.toolbarTab = defaultEditToolbarTab(classifyEditable(el));
      }
    }
    renderEditToolbar();
  }

  function commitEditChange(mutator, opts) {
    opts = opts || {};
    if (!editState.selected) return;
    pushEditHistory();
    mutator(editState.selected);
    commitPreviewHtmlToProject(serializePreviewHtml());
    if (opts.silentToolbar) positionEditToolbar();
    else renderEditToolbar();
    scheduleEditAutosave();
  }

  function startInlineTextEdit(el) {
    if (!el) return;
    pushEditHistory();
    el.setAttribute("contenteditable", "true");
    el.setAttribute("spellcheck", "false");
    el.focus();
    const finish = () => {
      el.removeAttribute("contenteditable");
      el.removeAttribute("spellcheck");
      el.removeEventListener("blur", finish);
      el.removeEventListener("keydown", onKey);
      commitPreviewHtmlToProject(serializePreviewHtml());
      scheduleEditAutosave();
      renderEditToolbar();
    };
    const onKey = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        el.blur();
      }
      if (e.key === "Enter" && !e.shiftKey && el.tagName.toLowerCase() !== "p") {
        e.preventDefault();
        el.blur();
      }
    };
    el.addEventListener("blur", finish);
    el.addEventListener("keydown", onKey);
  }

  function handleEditToolbarAction(action, target) {
    const el = editState.selected;
    if (!el && action !== "undo" && action !== "redo") return;
    if (action === "undo") return undoEdit();
    if (action === "redo") return redoEdit();
    if (action === "close") {
      selectEditable(null);
      hideEditToolbar();
      return;
    }
    if (action === "edit-text") return startInlineTextEdit(el);
    if (action === "align-left") {
      return commitEditChange((node) => {
        node.style.textAlign = "left";
      });
    }
    if (action === "align-center") {
      return commitEditChange((node) => {
        node.style.textAlign = "center";
      });
    }
    if (action === "align-right") {
      return commitEditChange((node) => {
        node.style.textAlign = "right";
      });
    }
    if (action === "size-up" || action === "size-down") {
      return commitEditChange((node) => {
        const doc = node.ownerDocument;
        const current = parseFloat(doc.defaultView.getComputedStyle(node).fontSize) || 16;
        node.style.fontSize = Math.max(10, current + (action === "size-up" ? 2 : -2)) + "px";
      });
    }
    if (action === "text-color") {
      return commitEditChange((node) => {
        node.style.color = target.value;
      });
    }
    if (action === "bg-color") {
      return commitEditChange((node) => {
        node.style.backgroundColor = target.value;
      });
    }
    if (action === "pad-more" || action === "pad-less") {
      return commitEditChange((node) => {
        const doc = node.ownerDocument;
        const current = parseFloat(doc.defaultView.getComputedStyle(node).paddingTop) || 0;
        const next = Math.max(0, current + (action === "pad-more" ? 8 : -8));
        node.style.padding = next + "px";
      });
    }
    if (action === "hide") {
      return commitEditChange((node) => {
        node.style.display = "none";
        selectEditable(null);
        hideEditToolbar();
      });
    }
    if (action === "move-prev" || action === "move-next") {
      return commitEditChange((node) => {
        moveElementAmongPeers(node, action === "move-prev" ? "prev" : "next");
        selectEditable(node);
      });
    }
    if (action === "duplicate") {
      return commitEditChange((node) => {
        const clone = node.cloneNode(true);
        clone.removeAttribute(EDIT_SELECT_ATTR);
        clone.removeAttribute(EDIT_HOVER_ATTR);
        node.parentNode?.insertBefore(clone, node.nextSibling);
        selectEditable(clone);
      });
    }
    if (action === "delete") {
      return commitEditChange((node) => {
        const parent = node.parentNode;
        node.remove();
        selectEditable(null);
        hideEditToolbar();
        if (parent && parent !== parent.ownerDocument?.body) {
          /* keep empty parents for layout */
        }
      });
    }
  }

  function bindEditToolbarUi() {
    const toolbar = document.getElementById("lb-edit-toolbar");
    if (!toolbar || toolbar.dataset.bound === "1") return;
    toolbar.dataset.bound = "1";
    toolbar.addEventListener("click", (e) => {
      const tabBtn = e.target.closest("[data-edit-tab]");
      if (tabBtn) {
        e.preventDefault();
        e.stopPropagation();
        const next = tabBtn.getAttribute("data-edit-tab");
        if (next && next !== editState.toolbarTab) {
          editState.toolbarTab = next;
          renderEditToolbar();
        }
        return;
      }
      const uploadBtn = e.target.closest("#lb-edit-upload-btn");
      if (uploadBtn) {
        e.preventDefault();
        e.stopPropagation();
        document.getElementById("lb-edit-file")?.click();
        return;
      }
      const btn = e.target.closest("[data-edit-action]");
      if (!btn || btn.tagName === "INPUT") return;
      e.preventDefault();
      e.stopPropagation();
      handleEditToolbarAction(btn.getAttribute("data-edit-action"), btn);
    });
    toolbar.addEventListener("change", (e) => {
      const el = e.target;
      if (!(el instanceof HTMLInputElement)) return;
      if (el.id === "lb-edit-file" && el.files?.[0]) {
        void handleSiteImageUpload(el.files[0]);
      }
    });
    toolbar.addEventListener("input", (e) => {
      const el = e.target;
      if (!(el instanceof HTMLInputElement)) return;
      if (el.dataset.editAction === "text-color" || el.dataset.editAction === "bg-color") {
        commitEditChange((node) => {
          if (el.dataset.editAction === "text-color") node.style.color = el.value;
          else node.style.backgroundColor = el.value;
        }, { silentToolbar: true });
        return;
      }
      if (el.id === "lb-edit-href") {
        commitEditChange((node) => node.setAttribute("href", el.value.trim()), {
          silentToolbar: true,
        });
      } else if (el.id === "lb-edit-src") {
        commitEditChange(
          (node) => {
            node.setAttribute("src", el.value.trim());
            const thumb = document.getElementById("lb-edit-thumb");
            if (thumb && thumb.tagName === "IMG") thumb.src = el.value.trim();
          },
          { silentToolbar: true }
        );
      } else if (el.id === "lb-edit-alt") {
        commitEditChange((node) => node.setAttribute("alt", el.value), { silentToolbar: true });
      }
    });
  }

  function dataTransferHasImage(dt) {
    if (!dt) return false;
    const files = dt.files;
    if (files && files.length) {
      for (let i = 0; i < files.length; i++) {
        if (SITE_IMAGE_TYPES.has(files[i].type)) return true;
      }
    }
    const items = dt.items;
    if (items && items.length) {
      for (let i = 0; i < items.length; i++) {
        if (items[i].kind === "file" && SITE_IMAGE_TYPES.has(items[i].type)) return true;
      }
    }
    const types = dt.types ? Array.from(dt.types) : [];
    return types.includes("Files");
  }

  function pickImageFileFromDataTransfer(dt) {
    if (!dt?.files?.length) return null;
    for (let i = 0; i < dt.files.length; i++) {
      const file = dt.files[i];
      if (SITE_IMAGE_TYPES.has(file.type)) return file;
    }
    return null;
  }

  function setImageDropHighlight(el) {
    const doc = editState.boundDoc;
    if (editState.dropImageEl && editState.dropImageEl !== el) {
      editState.dropImageEl.removeAttribute(EDIT_DROP_IMAGE_ATTR);
    }
    editState.dropImageEl = el && classifyEditable(el) === "image" ? el : null;
    if (editState.dropImageEl) {
      editState.dropImageEl.setAttribute(EDIT_DROP_IMAGE_ATTR, "1");
    } else if (doc) {
      doc.querySelectorAll("[" + EDIT_DROP_IMAGE_ATTR + "]").forEach((node) => {
        node.removeAttribute(EDIT_DROP_IMAGE_ATTR);
      });
    }
  }

  function detachEditMode() {
    const doc = editState.boundDoc;
    if (doc && editState.listeners) {
      const L = editState.listeners;
      doc.removeEventListener("pointermove", L.onPointerMove, true);
      doc.removeEventListener("pointerdown", L.onPointerDown, true);
      doc.removeEventListener("pointerup", L.onPointerUp, true);
      doc.removeEventListener("pointercancel", L.onPointerCancel, true);
      doc.removeEventListener("click", L.onClick, true);
      doc.removeEventListener("dblclick", L.onDblClick, true);
      doc.removeEventListener("submit", L.onSubmit, true);
      doc.removeEventListener("keydown", L.onKey, true);
      doc.removeEventListener("dragenter", L.onDragEnter, true);
      doc.removeEventListener("dragover", L.onDragOver, true);
      doc.removeEventListener("dragleave", L.onDragLeave, true);
      doc.removeEventListener("drop", L.onDrop, true);
    }
    if (doc) {
      clearEditMarks(doc);
      doc.getElementById(EDIT_STYLE_ID)?.remove();
      doc.querySelectorAll("[contenteditable]").forEach((el) => {
        el.removeAttribute("contenteditable");
      });
    }
    editState.boundDoc = null;
    editState.listeners = null;
    editState.selected = null;
    editState.hovered = null;
    editState.drag = null;
    editState.dropImageEl = null;
    hideEditToolbar();
  }

  function attachEditMode(doc) {
    detachEditMode();
    if (!doc) return;
    ensureEditStyles(doc);
    bindEditToolbarUi();

    const onPointerMove = (e) => {
      if (editState.drag?.el) {
        const drag = editState.drag;
        if (drag.pointerId != null && e.pointerId !== drag.pointerId) return;
        const dx = e.clientX - drag.startX;
        const dy = e.clientY - drag.startY;
        if (!drag.active && Math.hypot(dx, dy) >= EDIT_DRAG_THRESHOLD_PX) {
          if (!getReorderContext(drag.el)) {
            editState.drag = null;
          } else {
            drag.active = true;
            editState.didDrag = true;
            if (editState.hovered) {
              editState.hovered.removeAttribute(EDIT_HOVER_ATTR);
              editState.hovered = null;
            }
            drag.el.setAttribute(EDIT_DRAG_ATTR, "1");
            drag.el.setAttribute(EDIT_REORDERABLE_ATTR, "1");
            try {
              drag.el.setPointerCapture?.(e.pointerId);
            } catch (_) {
              /* ignore */
            }
          }
        }
        if (editState.drag?.active) {
          e.preventDefault();
          const slot = resolveDropSlot(editState.drag.el, e.clientX, e.clientY);
          editState.drag.slot = slot;
          paintDropIndicator(editState.drag.el, slot);
          return;
        }
      }

      if (editState.drag?.active) return;
      const target = resolveEditableTarget(e.target);
      if (editState.hovered && editState.hovered !== editState.selected) {
        editState.hovered.removeAttribute(EDIT_HOVER_ATTR);
        editState.hovered.removeAttribute(EDIT_REORDERABLE_ATTR);
      }
      editState.hovered = target && target !== editState.selected ? target : null;
      if (editState.hovered) {
        editState.hovered.setAttribute(EDIT_HOVER_ATTR, "1");
        if (getReorderContext(editState.hovered)) {
          editState.hovered.setAttribute(EDIT_REORDERABLE_ATTR, "1");
        }
      }
    };

    const onPointerDown = (e) => {
      if (e.button !== 0) return;
      if (e.target?.closest?.("[contenteditable=true]")) return;
      const target = resolveEditableTarget(e.target);
      if (!target) return;
      if (getReorderContext(target) || target.tagName.toLowerCase() === "img") {
        e.preventDefault();
      }
      editState.drag = {
        el: target,
        startX: e.clientX,
        startY: e.clientY,
        pointerId: e.pointerId,
        active: false,
        slot: null,
      };
    };

    const onPointerUp = (e) => {
      const drag = editState.drag;
      if (!drag) return;
      if (drag.pointerId != null && e.pointerId !== drag.pointerId) return;
      if (drag.active) {
        e.preventDefault();
        e.stopPropagation();
        endPointerDrag(true);
        return;
      }
      editState.drag = null;
    };

    const onPointerCancel = () => {
      if (editState.drag?.active) endPointerDrag(false);
      else editState.drag = null;
    };

    const onClick = (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (editState.didDrag) return;
      const target = resolveEditableTarget(e.target) || targetFromFramePoint(e.clientX, e.clientY);
      if (!target) {
        selectEditable(null);
        hideEditToolbar();
        return;
      }
      selectEditable(target);
    };

    const onDblClick = (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (editState.didDrag) return;
      const target = resolveEditableTarget(e.target);
      if (!target) return;
      selectEditable(target);
      const kind = classifyEditable(target);
      if (kind === "text" || kind === "link" || kind === "block") {
        startInlineTextEdit(target);
      }
    };

    const onSubmit = (e) => {
      e.preventDefault();
      e.stopPropagation();
    };

    const onKey = (e) => {
      const meta = e.metaKey || e.ctrlKey;
      if (meta && e.key.toLowerCase() === "z" && !e.shiftKey) {
        e.preventDefault();
        undoEdit();
      } else if (meta && (e.key.toLowerCase() === "y" || (e.key.toLowerCase() === "z" && e.shiftKey))) {
        e.preventDefault();
        redoEdit();
      } else if (e.key === "Escape") {
        if (editState.drag?.active) {
          endPointerDrag(false);
          return;
        }
        selectEditable(null);
        hideEditToolbar();
      } else if (
        editState.selected &&
        editState.selected.getAttribute("contenteditable") !== "true" &&
        e.altKey &&
        (e.key === "ArrowLeft" || e.key === "ArrowRight")
      ) {
        const reorder = getReorderContext(editState.selected);
        if (reorder) {
          e.preventDefault();
          handleEditToolbarAction(e.key === "ArrowLeft" ? "move-prev" : "move-next");
        }
      } else if (
        (e.key === "Delete" || e.key === "Backspace") &&
        editState.selected &&
        editState.selected.getAttribute("contenteditable") !== "true"
      ) {
        e.preventDefault();
        handleEditToolbarAction("delete");
      }
    };

    const onDragEnter = (e) => {
      if (!dataTransferHasImage(e.dataTransfer)) return;
      const target = resolveEditableTarget(e.target);
      if (target && classifyEditable(target) === "image") {
        e.preventDefault();
        setImageDropHighlight(target);
      }
    };

    const onDragOver = (e) => {
      if (!dataTransferHasImage(e.dataTransfer)) return;
      const target = resolveEditableTarget(e.target);
      if (target && classifyEditable(target) === "image") {
        e.preventDefault();
        e.dataTransfer.dropEffect = "copy";
        setImageDropHighlight(target);
      } else {
        setImageDropHighlight(null);
      }
    };

    const onDragLeave = (e) => {
      const related = e.relatedTarget;
      if (related && doc.contains(related)) return;
      setImageDropHighlight(null);
    };

    const onDrop = (e) => {
      const target = resolveEditableTarget(e.target);
      setImageDropHighlight(null);
      if (!target || classifyEditable(target) !== "image") return;
      const file = pickImageFileFromDataTransfer(e.dataTransfer);
      if (!file) return;
      e.preventDefault();
      e.stopPropagation();
      void handleSiteImageUpload(file, target);
    };

    editState.listeners = {
      onPointerMove,
      onPointerDown,
      onPointerUp,
      onPointerCancel,
      onClick,
      onDblClick,
      onSubmit,
      onKey,
      onDragEnter,
      onDragOver,
      onDragLeave,
      onDrop,
    };
    editState.boundDoc = doc;
    doc.addEventListener("pointermove", onPointerMove, true);
    doc.addEventListener("pointerdown", onPointerDown, true);
    doc.addEventListener("pointerup", onPointerUp, true);
    doc.addEventListener("pointercancel", onPointerCancel, true);
    doc.addEventListener("click", onClick, true);
    doc.addEventListener("dblclick", onDblClick, true);
    doc.addEventListener("submit", onSubmit, true);
    doc.addEventListener("keydown", onKey, true);
    doc.addEventListener("dragenter", onDragEnter, true);
    doc.addEventListener("dragover", onDragOver, true);
    doc.addEventListener("dragleave", onDragLeave, true);
    doc.addEventListener("drop", onDrop, true);

    if (!editState.history.length) {
      editState.history = [serializePreviewHtml()];
      editState.historyIndex = 0;
    }
  }

  function flushEditHtmlToState() {
    if (state.mode !== "edit") return state.html;
    const next = serializePreviewHtml();
    if (next) commitPreviewHtmlToProject(next);
    return state.html;
  }

  function stripRuntimeEmbedsFromStoredHtml(html) {
    return String(html || "")
      .replace(/<script\b[^>]*src=["'][^"']*\/embed\.js[^"']*["'][^>]*>\s*<\/script>/gi, "")
      .replace(/<script\b[^>]*src=["'][^"']*\/contact-form\.js[^"']*["'][^>]*>\s*<\/script>/gi, "")
      .replace(/<!--\s*(?:moonrise|site):watermark\s*-->/gi, "")
      .replace(
        /<!--\s*(?:moonrise|site):site-features\s*-->[\s\S]*?<!--\s*\/(?:moonrise|site):site-features\s*-->/gi,
        ""
      )
      .replace(
        /<!--\s*(?:moonrise|site):footer-social\s*-->[\s\S]*?<!--\s*\/(?:moonrise|site):footer-social\s*-->/gi,
        ""
      );
  }

  function escapePreviewAttr(value) {
    return String(value || "")
      .replace(/&/g, "&amp;")
      .replace(/"/g, "&quot;")
      .replace(/</g, "&lt;");
  }

  /** Inject contact-form.js for editor preview (published sites get this on deploy). */
  function injectContactFormPreviewHtml(html) {
    const cfg = readContactFormConfig();
    if (!cfg.enabled || !state.projectId) {
      return stripRuntimeEmbedsFromStoredHtml(html);
    }
    const workerBase = workerUrl();
    if (!workerBase) return stripRuntimeEmbedsFromStoredHtml(html);

    let attrs =
      `data-project-id="${escapePreviewAttr(state.projectId)}" ` +
      `data-worker="${escapePreviewAttr(workerBase)}"`;

    if (cfg.mode === "custom") {
      const detected = detectContactEndpoint(cfg.endpointUrl);
      if (!cfg.endpointUrl || detected.type === "invalid" || detected.needsChatId) {
        return stripRuntimeEmbedsFromStoredHtml(html);
      }
      attrs +=
        ` data-mode="custom"` +
        ` data-endpoint="${escapePreviewAttr(cfg.endpointUrl)}"` +
        ` data-endpoint-type="${escapePreviewAttr(detected.type)}"`;
    } else {
      if (!cfg.notificationEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cfg.notificationEmail)) {
        return stripRuntimeEmbedsFromStoredHtml(html);
      }
      attrs += ` data-mode="auto"`;
    }

    let out = stripRuntimeEmbedsFromStoredHtml(html);
    const tag = `\n<script src="${workerBase}/contact-form.js" ${attrs}></script>\n`;
    if (/<\/body>/i.test(out)) return out.replace(/<\/body>/i, `${tag}</body>`);
    return out + tag;
  }

  async function persistHtmlQuiet(html) {
    if (!state.projectId) return;
    const clean = stripRuntimeEmbedsFromStoredHtml(html);
    const user = await window.StudioAuth.getUser();
    const { error } = await sb()
      .from("projects")
      .update({
        html: clean,
        updated_at: new Date().toISOString(),
      })
      .eq("id", state.projectId)
      .eq("user_id", user.id);
    if (error) throw error;
    if (state.project) state.project.html = clean;
  }

  async function persistSiteFilesQuiet(siteFiles) {
    if (!state.projectId || !siteFiles) return;
    const user = await window.StudioAuth.getUser();
    const ctx = {
      ...(state.project?.business_context || {}),
      siteFiles,
    };
    const { error } = await sb()
      .from("projects")
      .update({
        business_context: ctx,
        updated_at: new Date().toISOString(),
      })
      .eq("id", state.projectId)
      .eq("user_id", user.id);
    if (error) throw error;
    if (state.project) state.project.business_context = ctx;
  }

  function scheduleEditAutosave() {
    if (!state.projectId) {
      setEditSaveStatus("unsaved");
      return;
    }
    setEditSaveStatus("unsaved");
    clearTimeout(editState.saveTimer);
    const gen = ++editState.saveGeneration;
    editState.saveTimer = setTimeout(() => {
      void runEditAutosave(gen);
    }, 800);
  }

  async function runEditAutosave(gen) {
    if (gen !== editState.saveGeneration) return;
    flushEditHtmlToState();
    if (!state.projectId || !state.html) return;
    setEditSaveStatus("saving");
    try {
      const pack = getUploadSiteFilesMap();
      const path = currentUploadPreviewPath();
      if (pack && !isUploadEntryPath(path, pack.ctx)) {
        await persistSiteFilesQuiet(pack.files);
      } else {
        await persistHtmlQuiet(state.html);
      }
      if (gen !== editState.saveGeneration) return;
      setEditSaveStatus("saved");
      setTimeout(() => {
        if (editState.saveStatus === "saved") setEditSaveStatus("idle");
      }, 1800);
    } catch (e) {
      if (gen !== editState.saveGeneration) return;
      setEditSaveStatus("error", e.message || "Save failed");
      clearTimeout(editState.saveTimer);
      editState.saveTimer = setTimeout(() => {
        void runEditAutosave(++editState.saveGeneration);
      }, 2000);
    }
  }

  async function flushEditAutosaveNow() {
    clearTimeout(editState.saveTimer);
    flushEditHtmlToState();
    if (!state.projectId || !state.html) return;
    if (editState.saveStatus === "idle" || editState.saveStatus === "saved") return;
    const gen = ++editState.saveGeneration;
    await runEditAutosave(gen);
  }

  function enterEditMode() {
    if (!state.html || !state.html.trim()) {
      setError("Generate a site first, then use Edit.");
      state.mode = "preview";
      return;
    }
    bindEditToolbarUi();
    // Re-render the site with scripts disabled so the generated page can't
    // intercept clicks or navigate while the user is editing.
    applyPreviewSandbox("edit");
    const doc = writePreviewDocument(state.html) || getPreviewDoc();
    if (doc) attachEditMode(doc);
    setEditSaveStatus(editState.saveStatus === "saved" ? "idle" : editState.saveStatus);
    setEditHint("Click any text, image, or section to edit it.");
  }

  function exitEditMode({ serialize } = { serialize: true }) {
    if (serialize && editState.boundDoc) {
      flushEditHtmlToState();
    }
    detachEditMode();
    setEditHint("");
  }

  function updatePreview() {
    const frame = document.getElementById("preview-frame");
    const editor = document.getElementById("code-editor");
    const wrap = document.getElementById("preview-wrap");
    setModeUi();
    syncPreviewChromeUrl();

    if (state.mode === "code") {
      exitEditMode({ serialize: true });
      if (wrap) wrap.hidden = true;
      if (editor) {
        editor.hidden = false;
        editor.value = state.html || "";
        editor.removeAttribute("hidden");
        editor.focus({ preventScroll: true });
      }
      syncEmptyState();
      return;
    }

    if (wrap) wrap.hidden = false;
    if (editor) {
      editor.hidden = true;
      editor.setAttribute("hidden", "");
    }
    setPreviewFrameViewportClass(frame, state.viewport);
    syncFullscreenUi();
    syncEmptyState();
    applyPreviewViewportSize();

    if (state.mode === "edit") {
      // enterEditMode re-renders with a script-free sandbox and binds editing.
      enterEditMode();
      editState.skipRewrite = false;
      refreshWatermark();
      return;
    }

    // Preview mode: make sure scripts are enabled again, then render if needed.
    const restoringFromEdit = editState.lastSandboxMode === "edit";
    if (restoringFromEdit) {
      exitEditMode({ serialize: false });
      applyPreviewSandbox("preview");
    }

    const bodyHtml = String(getPreviewDoc()?.body?.innerHTML || "").trim();
    const bodyLooksEmpty = !bodyHtml || bodyHtml === "<br>" || bodyHtml === "<br/>";
    const needsWrite =
      !!(state.html && frame) &&
      !editState.skipRewrite &&
      (restoringFromEdit ||
        editState.lastWrittenHtml !== state.html ||
        !frame.contentDocument?.body ||
        bodyLooksEmpty);

    if (needsWrite) {
      writePreviewDocument(state.html);
    } else {
      const existing = getPreviewDoc();
      if (existing && state.html && !existing.querySelector("[data-ms-mobile-fit]")) {
        writePreviewDocument(state.html);
      }
    }

    setEditSaveStatus("idle");
    editState.skipRewrite = false;
    refreshWatermark();
    if (state.html && state.mode !== "code") {
      frame?.classList.remove("is-parked");
      setPreviewFrameViewportClass(frame, state.viewport);
      requestAnimationFrame(() => {
        ensurePreviewPainted();
        requestAnimationFrame(() => ensurePreviewPainted());
      });
      window.setTimeout(() => ensurePreviewPainted(), 120);
      window.setTimeout(() => ensurePreviewPainted(), 400);
      window.setTimeout(() => {
        if (state.html) ensurePreviewPainted();
      }, 900);
    }
  }

  function setPublishEnabled() {
    const ready = canPublishSite();
    const isLive = !!liveSiteUrl();
    const hasUpdates = isLive && hasUnpublishedChanges();
    const btn = document.getElementById("btn-publish-top");
    if (btn) btn.disabled = !ready || (isLive && !hasUpdates);
    syncPublishLiveUi();
  }

  const PAYMENT_POLICY_AGREE_KEY = "ms_lb_payment_policy_v1";

  function paymentPolicyStorageKey() {
    if (!state.projectId) return "";
    return PAYMENT_POLICY_AGREE_KEY + "_" + (state.userId || "anon") + "_" + state.projectId;
  }

  function isPaymentPolicyAgreed() {
    const box = document.getElementById("lb-payment-policy-agree");
    if (box?.checked) return true;
    try {
      const key = paymentPolicyStorageKey();
      return !!(key && localStorage.getItem(key) === "1");
    } catch (_) {
      return false;
    }
  }

  function rememberPaymentPolicyAgreement() {
    try {
      const key = paymentPolicyStorageKey();
      if (key) localStorage.setItem(key, "1");
    } catch (_) {
      /* ignore */
    }
    const box = document.getElementById("lb-payment-policy-agree");
    if (box) box.checked = true;
  }

  function syncPaymentPolicyAgreeUi() {
    const box = document.getElementById("lb-payment-policy-agree");
    if (!box) return;
    let agreed = false;
    try {
      const key = paymentPolicyStorageKey();
      agreed = !!(key && localStorage.getItem(key) === "1");
    } catch (_) {
      agreed = false;
    }
    box.checked = agreed;
  }

  function canPublishSite() {
    return !!(state.projectId && state.html && isPaymentPolicyAgreed());
  }

  const PUBLISH_BTN_ICON =
    '<path d="M4 14v6a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-6"/><polyline points="12 3 12 15"/><path d="m7 8 5-5 5 5"/>';
  const LIVE_BTN_ICON =
    '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>';

  function liveBannerDismissKey() {
    return state.projectId ? "ms_live_banner_dismissed_" + state.projectId : "";
  }

  function isLiveBannerDismissed() {
    const key = liveBannerDismissKey();
    if (!key) return false;
    try {
      return localStorage.getItem(key) === "1";
    } catch (_) {
      return false;
    }
  }

  function dismissLiveBanner({ persist = true } = {}) {
    const banner = document.getElementById("lb-live-banner");
    if (banner) banner.hidden = true;
    if (persist && state.projectId) {
      try {
        localStorage.setItem(liveBannerDismissKey(), "1");
      } catch (_) {
        /* ignore */
      }
    }
  }

  function dismissOfflineBanner() {
    const banner = document.getElementById("lb-offline-banner");
    if (banner) banner.hidden = true;
  }

  function showOfflineBanner(url) {
    const banner = document.getElementById("lb-offline-banner");
    const urlEl = document.getElementById("lb-offline-banner-url");
    const raw = String(url || "").trim();
    if (!banner || !raw) return;
    dismissLiveBanner({ persist: false });
    if (urlEl) {
      urlEl.textContent = raw.replace(/^https?:\/\//i, "");
    }
    banner.hidden = true;
    void banner.offsetWidth;
    banner.hidden = false;
  }

  function syncPublishLiveUi({ showBanner = false } = {}) {
    const publishedUrl = liveSiteUrl();
    const url = publicSiteUrl() || publishedUrl;
    const isLive = !!publishedUrl;
    const hasUpdates = isLive && hasUnpublishedChanges();
    const paid = isPaidProject(state.project);
    syncPreviewChromeUrl();
    const publishBtn = document.getElementById("btn-publish-top");
    const unpublishBtn = document.getElementById("btn-unpublish-top");
    const deleteBtn = document.getElementById("btn-delete-top");
    const settingsDeleteBtn = document.getElementById("lb-set-delete");
    const settingsUnpublishBtn = document.getElementById("lb-set-unpublish");
    const label = publishBtn?.querySelector(".ms-lb-publish-label");
    const icon = publishBtn?.querySelector(".ms-lb-publish-icon");

    if (publishBtn) {
      publishBtn.classList.toggle("is-live", isLive && !hasUpdates);
      publishBtn.classList.toggle("needs-update", hasUpdates);
      publishBtn.setAttribute(
        "aria-label",
        !isLive
          ? "Publish site"
          : hasUpdates
            ? "Publish changes to live site"
            : "Site is live"
      );
      if (!canPublishSite()) {
        publishBtn.disabled = true;
      } else if (isLive) {
        publishBtn.disabled = !hasUpdates;
      } else {
        publishBtn.disabled = false;
      }
    }
    if (label) label.textContent = publishTopLabel();
    if (icon) icon.innerHTML = hasUpdates || !isLive ? PUBLISH_BTN_ICON : LIVE_BTN_ICON;
    const settingsPublish = document.getElementById("lb-set-publish");
    if (settingsPublish) {
      settingsPublish.textContent = settingsPublishLabel();
      settingsPublish.disabled = !canPublishSite() || (isLive && !hasUpdates);
    }
    if (unpublishBtn) unpublishBtn.hidden = !isLive;
    if (settingsUnpublishBtn) settingsUnpublishBtn.hidden = !isLive;
    const devUnlockBtn = document.getElementById("btn-dev-unlock-top");
    if (devUnlockBtn) {
      const showDevUnlock = isLive && !paid && !!state.projectId;
      devUnlockBtn.hidden = !showDevUnlock;
      devUnlockBtn.disabled = !showDevUnlock;
    }
    if (deleteBtn) deleteBtn.hidden = !state.projectId;
    if (settingsDeleteBtn) {
      settingsDeleteBtn.hidden = !state.projectId;
      settingsDeleteBtn.disabled = false;
      settingsDeleteBtn.title = "";
    }
    syncRedesignButtonUi();

    const offlineBanner = document.getElementById("lb-offline-banner");
    if (isLive && offlineBanner) offlineBanner.hidden = true;

    const banner = document.getElementById("lb-live-banner");
    const link = document.getElementById("lb-live-banner-link");
    if (link) {
      link.href = url || "#";
      link.textContent = url || "";
    }
    if (!banner) return;

    if (!isLive) {
      banner.hidden = true;
      return;
    }
    if (showBanner) {
      try {
        localStorage.removeItem(liveBannerDismissKey());
      } catch (_) {
        /* ignore */
      }
      dismissOfflineBanner();
      banner.hidden = true;
      void banner.offsetWidth;
      banner.hidden = false;
      return;
    }
    banner.hidden = isLiveBannerDismissed();
  }

  const MIN_PRICE_CENTS = 100;
  const MAX_PRICE_CENTS = 10000000;
  const DEFAULT_PRICE_CENTS = 50000;
  let priceCountUpToken = 0;
  let priceCountUpDone = false;

  function cancelPriceCountUp() {
    priceCountUpToken += 1;
    priceCountUpDone = true;
  }

  function hasPendingProjectLoad() {
    if (state.projectId) return true;
    try {
      return !!String(params().get("project_id") || "").trim();
    } catch (_) {
      return false;
    }
  }

  function formatPriceInputValue(cents) {
    const n = Number(cents) / 100;
    if (!Number.isFinite(n)) return "";
    const hasCents = Math.round(n * 100) % 100 !== 0;
    return n.toLocaleString("en-US", {
      minimumFractionDigits: hasCents ? 2 : 0,
      maximumFractionDigits: 2,
      useGrouping: true,
    });
  }

  function clampPriceCents(cents) {
    const n = Math.round(Number(cents));
    if (!Number.isFinite(n)) return DEFAULT_PRICE_CENTS;
    return Math.min(MAX_PRICE_CENTS, Math.max(MIN_PRICE_CENTS, n));
  }

  function parsePriceInput(raw) {
    let s = String(raw || "").trim().replace(/\$/g, "").replace(/,/g, "").toLowerCase();
    if (!s) return null;
    const kMatch = s.match(/^(\d+(?:\.\d+)?)\s*k$/);
    if (kMatch) {
      const dollars = Number(kMatch[1]) * 1000;
      if (!Number.isFinite(dollars)) return null;
      return clampPriceCents(dollars * 100);
    }
    if (!/^\d+(\.\d{1,2})?$/.test(s)) return null;
    const dollars = Number(s);
    if (!Number.isFinite(dollars)) return null;
    return clampPriceCents(Math.round(dollars * 100));
  }

  function prefersReducedMotion() {
    try {
      return !!window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    } catch (_) {
      return false;
    }
  }

  function animatePriceCountUp(targetCents) {
    const inputEl = document.getElementById("lb-price-input");
    if (!inputEl) return;
    const target = clampPriceCents(targetCents);
    if (priceCountUpDone || prefersReducedMotion() || document.activeElement === inputEl) {
      inputEl.value = formatPriceInputValue(target);
      priceCountUpDone = true;
      return;
    }

    const token = ++priceCountUpToken;
    const durationMs = 900;
    const start = performance.now();
    inputEl.value = "0";

    function easeOutCubic(t) {
      return 1 - Math.pow(1 - t, 3);
    }

    function frame(now) {
      if (token !== priceCountUpToken) return;
      if (document.activeElement === inputEl) {
        inputEl.value = formatPriceInputValue(target);
        priceCountUpDone = true;
        return;
      }
      const t = Math.min(1, (now - start) / durationMs);
      const cents = Math.round(target * easeOutCubic(t));
      inputEl.value = formatPriceInputValue(cents);
      if (t < 1) {
        requestAnimationFrame(frame);
        return;
      }
      inputEl.value = formatPriceInputValue(target);
      priceCountUpDone = true;
    }

    requestAnimationFrame(frame);
  }

  function setPriceCents(cents, { persist = false, syncInput = true } = {}) {
    state.priceCents = clampPriceCents(cents);
    syncPriceUi({ syncInput });
    if (persist) {
      void persistPrice().then(() => refreshWatermark());
    }
  }

  function syncPriceUi({ syncInput = true, animate = false } = {}) {
    const cents = clampPriceCents(state.priceCents);
    state.priceCents = cents;
    const inputEl = document.getElementById("lb-price-input");
    const statEl = inputEl?.closest(".ms-lb-price-stat");
    if (syncInput && inputEl && document.activeElement !== inputEl) {
      if (animate && !priceCountUpDone) {
        animatePriceCountUp(cents);
      } else {
        inputEl.value = formatPriceInputValue(cents);
      }
    }
    if (statEl) {
      const invalid =
        inputEl &&
        document.activeElement === inputEl &&
        String(inputEl.value || "").trim() !== "" &&
        parsePriceInput(inputEl.value) == null;
      statEl.classList.toggle("is-invalid", !!invalid);
    }
  }

  // Persist the seller-chosen price to the project row so the live watermark
  // checkout (an unauthenticated business owner) can charge the right amount.
  async function persistPrice() {
    if (!state.projectId) return;
    try {
      localStorage.setItem("ms_project_price_" + state.projectId, String(state.priceCents));
    } catch (_) {
      /* ignore */
    }
    try {
      const user = await window.StudioAuth.getUser();
      await sb()
        .from("projects")
        .update({ price_cents: state.priceCents })
        .eq("id", state.projectId)
        .eq("user_id", user.id);
      if (state.project) state.project.price_cents = state.priceCents;
    } catch (_) {
      /* non-fatal - price still applied locally */
    }
  }

  function refreshWatermark() {
    const host = document.getElementById("watermark-host");
    window.MoonriseWatermarkEmbed?.unmount?.();
    if (host) host.innerHTML = "";

    // Watermark preview is editor-only suppressed; live sites get embed.js on publish.
    if (document.body?.dataset?.page === "editor") {
      setPublishEnabled();
      return;
    }

    const unpaid = state.project?.watermark_enabled !== false;
    if (host && unpaid && state.projectId && window.MoonriseWatermarkEmbed?.mount) {
      const CC = window.MoonriseCreatorContact;
      const creatorContact =
        CC?.readStoredCreatorContact?.(state.project) ||
        CC?.creatorContactFromProfile?.(state.profile) ||
        null;
      window.MoonriseWatermarkEmbed.mount({
        host,
        projectId: state.projectId,
        workerUrl: workerUrl(),
        urgencyEndsAt: state.project?.urgency_ends_at || "",
        creatorContact,
        hqContact: CC?.HQ_CONTACT || null,
      });
    }
    setPublishEnabled();
  }

  function workerUnreachableMessage(base, cause) {
    const url = String(base || "").replace(/\/$/, "") || "the Moonrise worker";
    const detail = cause ? " (" + String(cause).replace(/^Error:\s*/i, "") + ")" : "";
    try {
      if (location.protocol === "file:") {
        return (
          "Generation needs the live Moonrise site. Open https://trymoonrise.com/editor instead of a file on your computer." +
          detail
        );
      }
    } catch (_) {
      /* ignore */
    }
    const isLocal = /localhost|127\.0\.0\.1|\[::1\]|:8787/i.test(url);
    if (isLocal) {
      return (
        "Can't reach the local Moonrise worker at " +
        url +
        ". Start it with: cd moonrise-studio/worker && npm start - or run localStorage.setItem('ms_use_local_worker','0') and refresh to use the cloud API." +
        detail
      );
    }
    return (
      "Can't reach the Moonrise API at " +
      url +
      ". Hard-refresh and try again. If you're on a VPN or flaky network, reconnect and retry." +
      detail
    );
  }

  async function pingWorker(_base, signal) {
    if (typeof window.pingMoonriseWorker === "function") {
      return window.pingMoonriseWorker(signal);
    }
    const base = workerUrl();
    const health = await fetch(base + "/health", { method: "GET", cache: "no-store", signal });
    if (!health.ok) throw new Error("Worker health check failed (" + health.status + ")");
    return base;
  }

  async function authHeaders() {
    const session = await window.StudioAuth.getSession();
    if (!session?.access_token) throw new Error("Sign in required");
    return {
      "Content-Type": "application/json",
      Authorization: "Bearer " + session.access_token,
    };
  }

  async function loadProject(id) {
    const user = await window.StudioAuth.getUser();
    if (!user?.id) throw new Error("Sign in required to open this project.");
    const { data, error } = await sb()
      .from("projects")
      .select("*")
      .eq("id", id)
      .eq("user_id", user.id)
      .maybeSingle();
    if (error) throw error;
    if (!data) throw new Error("Project not found");
    cancelPriceCountUp();
    state.projectId = data.id;
    state.project = data;
    state.html = ensureMobileFriendlyHtml(data.html || "");
    editState.lastWrittenHtml = "";
    editState.previewPainted = false;
    editState.previewPagePath = "";
    editState.uploadNavDoc = null;
    state.viewportCustomized.desktop = false;
    state.viewportWidths.desktop = null;
    state.viewportHeights.desktop = null;
    const dbPrice = Number(data.price_cents);
    const savedPrice = Number(localStorage.getItem("ms_project_price_" + data.id));
    if (Number.isFinite(dbPrice) && dbPrice >= MIN_PRICE_CENTS) {
      state.priceCents = clampPriceCents(dbPrice);
    } else if (Number.isFinite(savedPrice) && savedPrice >= MIN_PRICE_CENTS) {
      state.priceCents = clampPriceCents(savedPrice);
    } else {
      state.priceCents = DEFAULT_PRICE_CENTS;
    }
    syncPriceUi({ animate: false });
    state.templateId = data.template_id || state.templateId;
    state.leadId = data.lead_id || null;
    state.onboardDone = !!(state.html && state.html.trim());
    const ctx = data.business_context || {};
    if (ctx.notes) {
      setUserGenerationPrompt(ctx.notes);
    }
    setBusinessValue("businessName", data.business_name || ctx.businessName || "");
    setBusinessValue("category", ctx.category || "");
    setBusinessValue("phone", ctx.phone || "");
    setBusinessValue("address", ctx.address || "");
    setBusinessValue("description", ctx.description || "");
    setBusinessValue("mapsUrl", ctx.mapsUrl || "");
    syncBusinessToOnboard();
    syncOnboardTemplateSelection();
    syncPromptActionUi();
    syncMvpAccessUi();
    syncSiteSettingsUi();
    syncWatermarkWidgetUi();
    syncPaymentPolicyAgreeUi();
    updatePreview();
    schedulePreviewRepaint();
    requestAnimationFrame(() => {
      requestAnimationFrame(() => ensurePreviewPainted());
    });
    void ensureDetectedSiteFeatures();
  }

  function hydrateIntakeFromFinderUrl() {
    const p = params();
    const name = String(p.get("name") || "").trim();
    const category = String(p.get("category") || "").trim();
    const phone = String(p.get("phone") || "").trim();
    const address = String(p.get("address") || "").trim();
    const maps = String(p.get("maps") || "").trim();
    const website = String(p.get("website") || "").trim();
    const hours = String(p.get("hours") || "").trim();
    const description = String(p.get("description") || "").trim();
    const leadId = String(p.get("lead_id") || p.get("lead") || "").trim();
    // Finder swipe: always prefer URL/pick facts over empty onboard fields.
    if (leadId) state.leadId = leadId;
    if (name) setBusinessValue("businessName", name);
    if (category) setBusinessValue("category", category);
    if (phone) setBusinessValue("phone", phone);
    if (address) setBusinessValue("address", address);
    if (maps) {
      setBusinessValue("mapsUrl", maps);
      state.mapsReady = true;
    }
    if (website) setBusinessValue("website", website);
    if (hours) setBusinessValue("hours", hours);
    if (description) setBusinessValue("description", description);
    if (!state.fromFinder && hasFreshLeadIntake(p)) state.fromFinder = true;
    syncBusinessToOnboard(true);
  }

  function readGenInflight() {
    if (window.MsGenerationLock?.readInflight) return window.MsGenerationLock.readInflight();
    try {
      const raw = sessionStorage.getItem(GEN_INFLIGHT_KEY);
      if (!raw) return null;
      const data = JSON.parse(raw);
      if (!data || typeof data !== "object") return null;
      const age = Date.now() - Number(data.startedAt || 0);
      if (!data.requestId || age > GEN_INFLIGHT_MAX_MS) {
        sessionStorage.removeItem(GEN_INFLIGHT_KEY);
        return null;
      }
      return data;
    } catch (_) {
      return null;
    }
  }

  function writeGenInflight(payload) {
    if (window.MsGenerationLock?.writeInflight) {
      window.MsGenerationLock.writeInflight(payload);
      return;
    }
    try {
      sessionStorage.setItem(
        GEN_INFLIGHT_KEY,
        JSON.stringify({
          ...payload,
          startedAt: payload.startedAt || Date.now(),
        })
      );
    } catch (_) {
      /* ignore */
    }
  }

  function clearGenInflight() {
    if (window.MsGenerationLock?.clearInflight) {
      window.MsGenerationLock.clearInflight();
      return;
    }
    try {
      sessionStorage.removeItem(GEN_INFLIGHT_KEY);
    } catch (_) {
      /* ignore */
    }
  }

  function generationBlockedMessage() {
    return "A website is already being generated. Wait for it to finish before starting another.";
  }

  function currentGenerationLeadId() {
    const p = params();
    return String(state.leadId || p.get("lead_id") || p.get("lead") || "").trim() || null;
  }

  function canResumeInflightGeneration(inflight, opts) {
    if (!inflight?.requestId) return false;
    if (opts?.resume) return true;
    const leadId = currentGenerationLeadId();
    if (inflight.leadId && leadId && inflight.leadId === leadId) return true;
    if (inflight.projectId && state.projectId && inflight.projectId === state.projectId) return true;
    if (
      !inflight.leadId &&
      !leadId &&
      inflight.requestId &&
      (opts?.fromFinder || state.fromFinder || hasFreshLeadIntake())
    ) {
      return true;
    }
    return false;
  }

  function assertCanStartGeneration(opts, isRedesign) {
    const inflight = readGenInflight();
    const lockActive = window.MsGenerationLock?.isActive?.() || !!inflight?.requestId;
    if (!lockActive) return { ok: true, resume: false };
    if (generateInFlight) return { ok: false, reason: "in_tab" };
    if (!isRedesign && canResumeInflightGeneration(inflight, opts)) {
      return { ok: true, resume: true };
    }
    return { ok: false, reason: "blocked" };
  }

  function createGenerateRequestId(isRedesign, opts) {
    if (!isRedesign && opts?.resume) {
      const existing = readGenInflight();
      if (existing?.requestId) return existing.requestId;
    }
    return typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : "gen-" + Date.now() + "-" + Math.random().toString(36).slice(2);
  }

  function sleepMs(ms) {
    return new Promise((resolve) => window.setTimeout(resolve, ms));
  }

  async function pollGenerateUntilDone(base, requestId, headers, signal) {
    const deadline = Date.now() + GEN_INFLIGHT_MAX_MS;
    while (Date.now() < deadline) {
      if (signal?.aborted) {
        const err = new Error(
          generateCancelRequested
            ? "Generation cancelled."
            : "Generation is still running in the background."
        );
        err.name = "AbortError";
        err.code = generateCancelRequested ? "generation_cancelled" : "generation_detached";
        throw err;
      }
      let res;
      try {
        res = await fetch(
          base + "/generate/status?requestId=" + encodeURIComponent(requestId),
          { headers, signal }
        );
      } catch (e) {
        if (e?.name === "AbortError") throw e;
        // Transient network blip - keep polling; server job is durable.
        await sleepMs(3000);
        continue;
      }
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.html) return data;
      if (res.status === 404) break;
      if (res.status >= 500 && data.code === "generation_failed") {
        throw new Error(data.error || "Generation failed");
      }
      renderAgentActivity(data);
      if (Date.now() - (readGenInflight()?.startedAt || Date.now()) > 90000) {
        renderGenerateProgress(
          Math.max(genProgressPct, 88),
          "Still building, you can leave this page"
        );
      }
      await sleepMs((Number(data.retryAfterSec) || 3) * 1000);
    }
    throw new Error(
      "Generation is still running in the background. Open Builder again shortly to see the finished site."
    );
  }

  async function runGenerateRequest(base, requestId, intake, headers, signal) {
    const res = await fetch(base + "/generate", {
      method: "POST",
      headers: {
        ...headers,
        "X-Request-Id": requestId,
      },
      body: JSON.stringify({
        projectId: state.projectId,
        requestId,
        siteFeatures: window.MoonriseSiteFeatures
          ? window.MoonriseSiteFeatures.readConfig(state.project?.business_context)
          : undefined,
        ...intake,
      }),
      signal,
    });
    const data = await res.json().catch(() => ({}));
    if (res.status === 202 && data.inProgress) {
      return pollGenerateUntilDone(
        base,
        String(data.requestId || requestId),
        headers,
        signal
      );
    }
    if (res.status === 409 && data.code === "generation_in_progress") {
      const err = new Error(data.error || generationBlockedMessage());
      err.code = "generation_in_progress";
      throw err;
    }
    if (res.status === 429 || data.code === "rate_limited") {
      try {
        return await pollGenerateUntilDone(base, requestId, headers, signal);
      } catch (_) {
        throw new Error(
          data.error ||
            "Too many generation attempts. Your site may still be building - wait a moment and refresh."
        );
      }
    }
    if (!res.ok) throw new Error(data.error || "Generation failed");
    return data;
  }

  function beginFinderGenerateUi() {
    state.fromFinder = true;
    setBuilderPhase("workspace");
    clearPreviewGenError();
    editState.previewPainted = false;
    // Show preparing progress immediately so swipe never lands on "No code generated yet".
    if (!genProgressActive && !(state.html && String(state.html).trim())) {
      startGenerateProgress("Preparing facts...");
    } else {
      syncEmptyState();
    }
  }

  async function generate(opts) {
    const fromOnboard = !!(opts && opts.fromOnboard);
    const fromFinderFlow = !!(opts && opts.fromFinder) || !!state.fromFinder || hasFreshLeadIntake();
    const isRedesign = !!(opts && opts.redesign);
    if (generateInFlight && !isRedesign) return;

    const startCheck = assertCanStartGeneration(opts, isRedesign);
    if (!startCheck.ok) {
      if (startCheck.reason === "blocked") {
        const msg = generationBlockedMessage();
        if (fromOnboard) setOnboardError(msg);
        else setError(msg);
        window.StudioToast?.error?.(msg);
      }
      return;
    }
    if (startCheck.resume) {
      opts = { ...(opts || {}), resume: true };
    }

    generateInFlight = true;
    syncBuilderChannelGenerating({ cancellable: false });
    setError("");
    setOnboardError("");
    clearPreviewGenError();

    // Finder swipe: open workspace + preparing progress immediately.
    if (fromFinderFlow && !isRedesign) beginFinderGenerateUi();

    // Dock generate is blocked until the first site exists - unless this is setup Generate
    // or a Business Finder auto-generate handoff.
    if (!fromOnboard && !fromFinderFlow && !isRedesign && !state.onboardDone) {
      ensureOnboardSurvey();
      setError("Add a Google link or fill business details, then generate.");
      generateInFlight = false;
      syncBuilderChannelGenerating();
      return;
    }

    if (isRedesign) {
      if (!state.projectId || !(state.html && String(state.html).trim())) {
        setError("Generate a site first, then redesign.");
        generateInFlight = false;
        syncBuilderChannelGenerating();
        return;
      }
    }

    if (fromOnboard) captureOnboardDetails();
    if (fromFinderFlow) {
      applyPickFromStorageOrQuery(params(), { retain: true });
      hydrateIntakeFromFinderUrl();
      syncBusinessToOnboard(true);
    }

    const intake = readIntake();
    if (!intake.businessName || intake.businessName === "Untitled business") {
      if (fromFinderFlow) {
        const fallback =
          String(params().get("name") || "").trim() ||
          (state.leadId ? "Local Business" : "");
        if (fallback) {
          intake.businessName = sanitizeClientText(fallback, 120) || "Local Business";
          setBusinessValue("businessName", intake.businessName);
        }
      }
    }
    if (!intake.businessName || intake.businessName === "Untitled business") {
      const msg = "Business name is required.";
      if (fromOnboard) {
        setOnboardError(msg);
        updateOnboardContinue();
      } else setError(msg);
      generateInFlight = false;
      syncBuilderChannelGenerating();
      return;
    }

    // Guarantee Finder facts are on the payload even if onboard inputs were empty.
    if (fromFinderFlow) {
      const p = params();
      if (!intake.category) intake.category = sanitizeClientText(p.get("category") || "", 80);
      if (!intake.phone) intake.phone = sanitizeClientText(p.get("phone") || "", 40);
      if (!intake.address) intake.address = sanitizeClientText(p.get("address") || "", 200);
      if (!intake.mapsUrl) intake.mapsUrl = sanitizeClientText(p.get("maps") || "", 500);
      if (!intake.website) intake.website = sanitizeClientText(p.get("website") || "", 500);
      if (!intake.hours) intake.hours = sanitizeClientText(p.get("hours") || "", 200);
      if (!intake.description) {
        intake.description = sanitizeClientText(p.get("description") || "", 500);
      }
      if (!intake.leadId) intake.leadId = state.leadId || p.get("lead_id") || p.get("lead") || null;
    }

    intake.templateId = intake.templateId || state.templateId || "local-service";
    intake.usePresets = true;
    intake.fromFinder = fromFinderFlow;
    intake.redesign = isRedesign;
    intake.notes = readUserGenerationPrompt() || intake.notes || "";
    if (isRedesign) {
      const redesignNote =
        "REDESIGN: Create a completely different website - new layout, palette, typography, section order, and visual style. Do not reuse the previous design.";
      intake.notes = intake.notes
        ? String(intake.notes).trim() + "\n" + redesignNote
        : redesignNote;
    }

    try {
      assertSafePrompt(intake.notes);
    } catch (e) {
      if (fromOnboard) setOnboardError(e.message);
      else setError(e.message);
      generateInFlight = false;
      syncBuilderChannelGenerating();
      return;
    }

    setStatus("");
    if ((fromOnboard || fromFinderFlow) && !isRedesign) {
      setBuilderPhase("workspace");
    }

    renderGenerateProgress(Math.max(genProgressPct, 6), "Preparing facts...");
    if (!genProgressActive) {
      startGenerateProgress("Preparing facts...");
    }

    if (!(await ensureCreditsForGeneration())) {
      generateInFlight = false;
      failGenerateProgress("");
      syncBuilderChannelGenerating();
      return;
    }

    generateCancelRequested = false;
    generateAbort = new AbortController();
    const signal = generateAbort.signal;
    // Client waits up to the same window as the server job. Leaving the page does not
    // cancel the worker - only explicit cancel or this long deadline stops polling.
    const GENERATE_TIMEOUT_MS = GEN_INFLIGHT_MAX_MS;
    const generateTimer = window.setTimeout(() => {
      try {
        generateAbort.abort();
      } catch (_) {
        /* ignore */
      }
    }, GENERATE_TIMEOUT_MS);
    // Real generate request armed - consume the stored pick and show building progress.
    applyPickFromStorageOrQuery(params(), { retain: false });
    setPromptBusy(
      true,
      isRedesign ? "Refreshing template…" : "Loading template…"
    );
    updateOnboardContinue();
    const generatedHtmlKeep = { html: "" };
    let generationSucceeded = false;
    let leaveGenerationRunning = false;
    try {
      let base = workerUrl();
      if (!base) throw new Error("Worker URL is not configured.");
      try {
        base = await pingWorker(base, signal);
      } catch (e) {
        if (e?.name === "AbortError") throw e;
        const primary =
          typeof window.resolveWorkerUrl === "function" ? window.resolveWorkerUrl() : base;
        throw new Error(workerUnreachableMessage(primary || base, e?.message || e));
      }
      renderGenerateProgress(Math.max(genProgressPct, 18), "Loading template…");
      const headers = await authHeaders();
      const requestId = createGenerateRequestId(isRedesign, opts);
      writeGenInflight({
        requestId,
        projectId: state.projectId || null,
        leadId: intake.leadId || state.leadId || null,
        redesign: isRedesign,
      });
      startAgentActivityPoll(base, requestId, headers, signal);
      const data = await runGenerateRequest(base, requestId, intake, headers, signal);
      if (data.credits) {
        state.totalCredits = Number(data.credits.totalCredits) || 0;
        document.dispatchEvent(new CustomEvent("ms:credits-changed", { detail: data.credits }));
      }
      state.projectId = data.projectId;
      generatedHtmlKeep.html = ensureMobileFriendlyHtml(data.html || "");
      if (!String(generatedHtmlKeep.html || "").trim()) {
        throw new Error("Generation returned empty HTML. Please try again.");
      }
      editState.history = [];
      editState.historyIndex = -1;
      editState.lastWrittenHtml = "";
      editState.previewPainted = false;
      state.viewportCustomized.desktop = false;
      state.viewportWidths.desktop = null;
      state.viewportHeights.desktop = null;
      setEditSaveStatus("idle");
      history.replaceState({}, "", editorPageUrl({ project_id: state.projectId }));
      void markBuilderOnboarded();
      const statusMsg = isRedesign
        ? "Redesign complete."
        : "Generated. Watermark is on until payment.";
      await revealGeneratedSite(generatedHtmlKeep.html, { status: statusMsg });
      clearGenInflight();
      generationSucceeded = true;
      generateAbort = null;
      syncBuilderChannelGenerating();
      void loadProject(state.projectId)
        .then(() => {
          if (generatedHtmlKeep.html) {
            state.html = generatedHtmlKeep.html;
            writePreviewDocument(state.html);
            schedulePreviewRepaint();
          }
          syncPublishLiveUi();
          syncPriceUi({ animate: false });
        })
        .catch((loadErr) => {
          console.warn("loadProject after generate failed:", loadErr);
        });
      const setupStatus = document.getElementById("builder-setup-status");
      if (setupStatus) {
        setupStatus.hidden = true;
        setupStatus.textContent = "";
      }
    } catch (e) {
      if (e?.name === "AbortError") {
        if (e?.code === "generation_detached" || (!generateCancelRequested && readGenInflight()?.requestId)) {
          // Page hide / navigation aborted the poll - server job keeps running.
          leaveGenerationRunning = true;
          renderGenerateProgress(
            Math.max(genProgressPct, 90),
            "Still building in the background…"
          );
          setStatus("Generation continues in the background. Come back shortly.");
          window.StudioToast?.info?.(
            "Website generation keeps running. You can leave, open Builder again when it finishes."
          );
          return;
        }
        clearGenInflight();
        const msg = generateCancelRequested
          ? "Generation cancelled."
          : fromFinderFlow
            ? "Generation timed out or was cancelled. Please try again."
            : "Generation cancelled.";
        failGenerateProgress(msg);
        setStatus("");
        const status = document.getElementById("builder-status");
        if (status) {
          status.textContent = msg;
          status.classList.add("is-error");
        }
        if (fromOnboard) setOnboardError("");
        return;
      }
      let msg = e.message || "Generation failed";
      if (e?.code === "generation_in_progress") {
        clearGenInflight();
        msg = generationBlockedMessage();
      } else if (/still running in the background/i.test(msg)) {
        leaveGenerationRunning = true;
        renderGenerateProgress(
          Math.max(genProgressPct, 90),
          "Still building, open Builder again soon"
        );
        setStatus(msg);
        window.StudioToast?.info?.(msg);
        return;
      } else {
        clearGenInflight();
      }
      if (/failed to fetch|networkerror|load failed|network request failed/i.test(msg)) {
        msg = workerUnreachableMessage(workerUrl(), msg);
      }
      if (fromOnboard) setOnboardError(msg);
      failGenerateProgress(msg);
      const status = document.getElementById("builder-status");
      if (status) {
        status.textContent = msg;
        status.classList.add("is-error");
      }
      window.StudioToast?.error?.(msg);
      setStatus("");
      if ((fromOnboard || fromFinderFlow) && !isRedesign && !(state.html && String(state.html).trim())) {
        setBuilderPhase("workspace");
      }
    } finally {
      window.clearTimeout(generateTimer);
      generateInFlight = false;
      document.documentElement.classList.remove("ms-lb-boot-generating");
      if (generationSucceeded) {
        generateAbort = null;
        syncBuilderChannelGenerating();
      } else if (generatedHtmlKeep.html && String(generatedHtmlKeep.html).trim()) {
        // HTML arrived but success path failed mid-reveal - still finish.
        try {
          await revealGeneratedSite(generatedHtmlKeep.html);
        } catch (_) {
          failGenerateProgress("Could not display the generated website. Please try again.");
        }
        generateAbort = null;
        syncBuilderChannelGenerating();
      } else if (leaveGenerationRunning) {
        // Keep lock + progress cue; do not clear AbortController until cancel.
        generateAbort = null;
        syncBuilderChannelGenerating({ cancellable: false });
      } else {
        generateAbort = null;
        syncBuilderChannelGenerating();
      }
      generateCancelRequested = false;
      updateOnboardContinue();
      syncEmptyState();
    }
  }

  function syncRedesignButtonUi() {
    const btn = document.getElementById("btn-redesign-top");
    const label = btn?.querySelector(".ms-lb-redesign-label");
    const canRedesign = !!(state.projectId && state.html && String(state.html).trim());
    if (btn) {
      btn.hidden = !canRedesign;
      btn.disabled = !!generateAbort;
      btn.setAttribute("aria-label", "Redesign website");
    }
    if (label) {
      label.textContent = "Redesign";
    }
  }

  async function redesignSite() {
    setError("");
    if (!state.projectId || !(state.html && String(state.html).trim())) {
      setError("Generate a site first, then redesign.");
      return;
    }
    if (generateAbort) {
      setError("A generation is already running.");
      return;
    }
    const confirmed = await confirmRedesign();
    if (!confirmed) return;
    await generate({ redesign: true });
  }

  let redesignConfirmResolver = null;

  function closeRedesignConfirm(result) {
    const dialog = document.getElementById("lb-redesign-dialog");
    const submit = document.getElementById("lb-redesign-submit");
    if (submit) {
      submit.disabled = false;
      submit.textContent = "Redesign";
    }
    dialog?.close();
    if (!redesignConfirmResolver) return;
    const resolve = redesignConfirmResolver;
    redesignConfirmResolver = null;
    resolve(!!result);
  }

  function confirmRedesign() {
    return new Promise((resolve) => {
      const dialog = document.getElementById("lb-redesign-dialog");
      const costEl = document.getElementById("lb-redesign-cost");
      if (!dialog) {
        resolve(false);
        return;
      }
      if (costEl) {
        costEl.textContent = "Your current design will be replaced with a new one.";
      }
      redesignConfirmResolver = resolve;
      if (typeof dialog.showModal === "function") dialog.showModal();
      else dialog.setAttribute("open", "open");
      window.requestAnimationFrame(() => {
        document.getElementById("lb-redesign-cancel")?.focus();
      });
    });
  }

  function bindRedesignConfirm() {
    const dialog = document.getElementById("lb-redesign-dialog");
    if (!dialog) return;

    document.getElementById("lb-redesign-cancel")?.addEventListener("click", () => {
      closeRedesignConfirm(false);
    });
    document.getElementById("lb-redesign-submit")?.addEventListener("click", () => {
      const submit = document.getElementById("lb-redesign-submit");
      if (submit) {
        submit.disabled = true;
        submit.textContent = "Starting...";
      }
      closeRedesignConfirm(true);
    });
    dialog.addEventListener("cancel", (event) => {
      event.preventDefault();
      closeRedesignConfirm(false);
    });
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) closeRedesignConfirm(false);
    });
  }

  async function editWithAi() {
    /* Ask AI bar removed. */
  }

  async function runPromptAction() {
    setError("");
    if (!state.onboardDone && !state.builderOnboarded) {
      ensureOnboardSurvey();
      setError("Generate a site first from setup.");
      return;
    }
    await generate({ fromOnboard: false });
  }

  async function publish() {
    if (publishInFlight) return false;
    setError("");
    if (!isPaymentPolicyAgreed()) {
      setError("Check the payment policy agreement before publishing.");
      document.getElementById("lb-payment-policy-agree")?.focus();
      return false;
    }
    if (ensureOnboardSurvey()) {
      setError("Add a Google link or fill business details, then generate.");
      return false;
    }
    if (!state.projectId) return false;
    setPublishLoading(true);
    try {
      if (state.mode === "edit") {
        flushEditHtmlToState();
        await flushEditAutosaveNow();
      } else if (state.mode === "code") {
        state.html = ensureMobileFriendlyHtml(document.getElementById("code-editor")?.value || state.html);
        await persistHtmlQuiet(state.html).catch(() => {});
      } else if (state.html) {
        state.html = ensureMobileFriendlyHtml(state.html);
        await persistHtmlQuiet(state.html).catch(() => {});
      }
      // Publishing is allowed while the watermark is on. The seller isn't the
      // payer - the live site carries the "Complete your order" widget and the
      // business owner pays there to remove the watermark (which auto-redeploys
      // the clean site).
      await persistPrice();
      const wasLive = !!liveSiteUrl();
      const hadUpdates = wasLive && hasUnpublishedChanges();
      const watermarked = state.project?.watermark_enabled !== false;
      setStatus(watermarked ? "Publishing to Vercel (with watermark)..." : "Publishing to Vercel...");
      const headers = await authHeaders();
      const res = await fetch(workerUrl() + "/publish", {
        method: "POST",
        headers,
        body: JSON.stringify({ projectId: state.projectId }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Publish failed");
      await loadProject(state.projectId);
      rememberPaymentPolicyAgreement();
      const url = data.url || liveSiteUrl() || "done";
      syncPublishLiveUi({ showBanner: true });
      syncSiteSettingsUi();
      const action = wasLive && hadUpdates ? "Updated" : "Published";
      setStatus(
        state.project?.watermark_enabled !== false
          ? action + " with watermark: " +
              url +
              " - your client can pay on the live site to remove it."
          : action + ": " + url
      );
      return true;
    } catch (e) {
      setError(e.message || "Publish failed");
      setStatus("");
      return false;
    } finally {
      setPublishLoading(false);
    }
  }

  async function publishLiveUpdate() {
    const started = Date.now();
    while (publishInFlight && Date.now() - started < 120000) {
      await new Promise((resolve) => setTimeout(resolve, 400));
    }
    return publish();
  }

  async function workerPost(path, body) {
    const base = workerUrl();
    if (!base) throw new Error("Worker URL is not configured.");
    const headers = await authHeaders();
    let res;
    try {
      res = await fetch(base + path, {
        method: "POST",
        headers,
        body: JSON.stringify(body),
      });
    } catch (e) {
      if (e?.name === "TypeError" && /fetch/i.test(String(e.message || ""))) {
        const err = new Error("Could not reach the server. Try again in a moment.");
        err.code = "NETWORK";
        throw err;
      }
      throw e;
    }
    const data = await res.json().catch(() => ({}));
    if (res.status === 404) {
      const err = new Error(data.error || "Not found");
      err.code = "NOT_FOUND";
      err.status = 404;
      throw err;
    }
    if (!res.ok) throw new Error(data.error || "Request failed");
    return data;
  }

  async function workerGet(path) {
    const base = workerUrl();
    if (!base) throw new Error("Worker URL is not configured.");
    const headers = await authHeaders();
    let res;
    try {
      res = await fetch(base + path, { method: "GET", headers });
    } catch (e) {
      if (e?.name === "TypeError" && /fetch/i.test(String(e.message || ""))) {
        const err = new Error("Could not reach the server. Try again in a moment.");
        err.code = "NETWORK";
        throw err;
      }
      throw e;
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || "Request failed");
    return data;
  }

  async function simulateDevUnlock() {
    if (!state.projectId) {
      setError("Open a project first.");
      return;
    }
    if (!liveSiteUrl()) {
      setError("Publish the site first, then simulate unlock.");
      return;
    }
    if (isPaidProject(state.project)) {
      window.StudioToast?.success?.("This site is already unlocked.");
      return;
    }
    const ok = window.confirm(
      "Simulate a successful purchase?\n\nThis removes the watermark and redeploys the clean site without charging Stripe."
    );
    if (!ok) return;
    const btn = document.getElementById("btn-dev-unlock-top");
    if (btn) btn.disabled = true;
    try {
      setStatus("Simulating paid unlock...");
      const data = await workerPost("/dev-unlock-go-live", {
        projectId: state.projectId,
      });
      await loadProject(state.projectId);
      syncPublishLiveUi({ showBanner: true });
      syncSiteSettingsUi();
      const url = data?.url || liveSiteUrl() || "";
      setStatus(
        data?.alreadyPaid
          ? "Already unlocked" + (url ? ": " + url : "")
          : "Dev unlock complete" + (url ? ": " + url : "")
      );
      window.StudioToast?.success?.(
        data?.redeployError
          ? "Unlocked (redeploy had an issue - check status)"
          : "Watermark removed - purchase simulated"
      );
    } catch (e) {
      setError(
        e.message ||
          "Dev unlock failed. Sign in as an allowlisted developer email, or use the Stripe promo code."
      );
      setStatus("");
    } finally {
      if (btn) btn.disabled = false;
      syncPublishLiveUi();
    }
  }

  async function unpublish() {
    if (!state.projectId) {
      setError("Open a project before unpublishing.");
      return;
    }
    if (!liveSiteUrl()) {
      setError("This site is not published.");
      syncPublishLiveUi();
      return;
    }
    const previousUrl = liveSiteUrl();
    const confirmed = await confirmUnpublish();
    if (!confirmed) return;
    setError("");
    setStatus("Taking site offline...");
    try {
      let data;
      try {
        // /publish?action=unpublish is deployed on production; /unpublish rewrite may not be yet.
        data = await workerPost("/publish", {
          projectId: state.projectId,
          action: "unpublish",
        });
      } catch (firstErr) {
        const retry =
          firstErr?.code === "NOT_FOUND" ||
          firstErr?.code === "NETWORK" ||
          /not found|404|reach the server/i.test(String(firstErr.message || ""));
        if (!retry) throw firstErr;
        data = await workerPost("/unpublish", { projectId: state.projectId });
      }
      void data;
      await loadProject(state.projectId);
      dismissLiveBanner({ persist: false });
      syncPublishLiveUi();
      syncSiteSettingsUi();
      showOfflineBanner(previousUrl);
      setStatus("Site unpublished - it is no longer live.");
    } catch (e) {
      setError(e.message || "Unpublish failed");
      setStatus("");
    }
  }

  let unpublishConfirmResolver = null;

  function closeUnpublishConfirm(result) {
    const dialog = document.getElementById("lb-unpublish-dialog");
    const submit = document.getElementById("lb-unpublish-submit");
    if (submit) {
      submit.disabled = false;
      submit.textContent = "Unpublish";
    }
    dialog?.close();
    if (!unpublishConfirmResolver) return;
    const resolve = unpublishConfirmResolver;
    unpublishConfirmResolver = null;
    resolve(!!result);
  }

  function confirmUnpublish() {
    return new Promise((resolve) => {
      const dialog = document.getElementById("lb-unpublish-dialog");
      const urlEl = document.getElementById("lb-unpublish-url");
      if (!dialog) {
        resolve(false);
        return;
      }
      if (urlEl) {
        const live = liveSiteUrl();
        urlEl.textContent = live
          ? live.replace(/^https?:\/\//i, "")
          : "Not published";
      }
      unpublishConfirmResolver = resolve;
      if (typeof dialog.showModal === "function") dialog.showModal();
      else dialog.setAttribute("open", "open");
      window.requestAnimationFrame(() => {
        document.getElementById("lb-unpublish-cancel")?.focus();
      });
    });
  }

  function bindUnpublishConfirm() {
    const dialog = document.getElementById("lb-unpublish-dialog");
    if (!dialog) return;

    document.getElementById("lb-unpublish-cancel")?.addEventListener("click", () => {
      closeUnpublishConfirm(false);
    });
    document.getElementById("lb-unpublish-submit")?.addEventListener("click", () => {
      const submit = document.getElementById("lb-unpublish-submit");
      if (submit) {
        submit.disabled = true;
        submit.textContent = "Unpublishing...";
      }
      closeUnpublishConfirm(true);
    });
    dialog.addEventListener("cancel", (event) => {
      event.preventDefault();
      closeUnpublishConfirm(false);
    });
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) closeUnpublishConfirm(false);
    });
  }

  let deleteConfirmResolver = null;

  function closeDeleteConfirm(result) {
    const dialog = document.getElementById("lb-delete-dialog");
    const submit = document.getElementById("lb-delete-submit");
    if (submit) {
      submit.disabled = false;
      submit.textContent = "Delete project";
    }
    dialog?.close();
    if (!deleteConfirmResolver) return;
    const resolve = deleteConfirmResolver;
    deleteConfirmResolver = null;
    resolve(!!result);
  }

  function confirmDeleteProject() {
    return new Promise((resolve) => {
      const dialog = document.getElementById("lb-delete-dialog");
      const nameEl = document.getElementById("lb-delete-project-name");
      if (!dialog) {
        resolve(false);
        return;
      }
      if (nameEl) {
        const name = String(state.project?.business_name || state.businessName || "This project").trim();
        nameEl.textContent = name || "This project";
      }
      deleteConfirmResolver = resolve;
      if (typeof dialog.showModal === "function") dialog.showModal();
      else dialog.setAttribute("open", "open");
      window.requestAnimationFrame(() => {
        document.getElementById("lb-delete-cancel")?.focus();
      });
    });
  }

  function bindDeleteConfirm() {
    const dialog = document.getElementById("lb-delete-dialog");
    if (!dialog) return;

    document.getElementById("lb-delete-cancel")?.addEventListener("click", () => {
      closeDeleteConfirm(false);
    });
    document.getElementById("lb-delete-submit")?.addEventListener("click", () => {
      const submit = document.getElementById("lb-delete-submit");
      if (submit) {
        submit.disabled = true;
        submit.textContent = "Deleting...";
      }
      closeDeleteConfirm(true);
    });
    dialog.addEventListener("cancel", (event) => {
      event.preventDefault();
      closeDeleteConfirm(false);
    });
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) closeDeleteConfirm(false);
    });
  }

  async function deleteProject() {
    if (!state.projectId) {
      setError("No project to delete");
      return;
    }
    const confirmed = await confirmDeleteProject();
    if (!confirmed) return;
    setError("");
    setStatus("Deleting project...");
    try {
      // Worker path: unpublish + delete Moonrise GitHub archive repo(s) + drop the row.
      if (typeof window.StudioProjects?.deleteProject === "function") {
        await window.StudioProjects.deleteProject(state.projectId);
      } else {
        await workerPost("/projects/delete", { projectId: state.projectId });
      }
      window.StudioProjects?.releaseClaimedLead?.({
        lead_id: state.leadId || state.project?.lead_id || null,
        business_context: state.project?.business_context || {
          mapsUrl: businessValue("mapsUrl") || "",
        },
      });
      location.href = "dashboard";
    } catch (e) {
      setStatus("");
      setError(e.message || "Could not delete project");
    }
  }

  async function downloadHtml() {
    if (!state.html || !state.html.trim()) {
      setError("Nothing to download yet - generate a site first.");
      return;
    }
    if (state.mode === "code") {
      state.html = document.getElementById("code-editor")?.value || state.html;
    } else if (state.mode === "edit") {
      flushEditHtmlToState();
    }
    const html = String(state.html || "").trim();
    if (!html) {
      setError("Nothing to download yet - generate a site first.");
      return;
    }
    const blob = new Blob([html], { type: "text/html;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download =
      (readIntake().businessName || "site").replace(/[^\w\-]+/g, "-").replace(/-+/g, "-").toLowerCase() +
      ".html";
    a.rel = "noopener";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(a.href);
  }

  function qrBusinessName() {
    return (
      businessValue("businessName") ||
      String(state.project?.business_name || "").trim() ||
      String(state.project?.business_context?.businessName || "").trim() ||
      readIntake().businessName ||
      "Business"
    );
  }

  function ownerPhone() {
    const ctx = state.project?.business_context || {};
    return String(
      businessValue("phone") ||
        ctx.phone ||
        ctx.businessPhone ||
        state.project?.phone ||
        ""
    ).trim();
  }

  function ownerTelHref(raw) {
    const digits = String(raw || "").replace(/\D/g, "");
    if (digits.length < 7) return "";
    // US 10-digit -> E.164; otherwise keep country code if already present.
    const e164 =
      digits.length === 10
        ? "1" + digits
        : digits.length === 11 && digits.startsWith("1")
          ? digits
          : digits;
    return "tel:+" + e164;
  }

  function formatOwnerPhoneDisplay(raw) {
    const digits = String(raw || "").replace(/\D/g, "");
    if (digits.length === 10) {
      return "(" + digits.slice(0, 3) + ") " + digits.slice(3, 6) + "-" + digits.slice(6);
    }
    if (digits.length === 11 && digits.startsWith("1")) {
      return (
        "+1 (" +
        digits.slice(1, 4) +
        ") " +
        digits.slice(4, 7) +
        "-" +
        digits.slice(7)
      );
    }
    return String(raw || "").trim();
  }

  function openTelLink(href) {
    const a = document.createElement("a");
    a.href = href;
    a.setAttribute("rel", "noopener");
    a.style.display = "none";
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  async function contactOwner() {
    const phone = ownerPhone();
    const href = ownerTelHref(phone);
    if (!href) {
      window.StudioToast?.info?.(
        "Add the owner's phone in Settings -> Contact, then try again."
      );
      setSiteSettingsOpen(true, "contact");
      return;
    }

    const display = formatOwnerPhoneDisplay(phone) || phone;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(display.replace(/[^\d+]/g, "") || phone);
      }
    } catch (_) {
      /* clipboard optional */
    }

    openTelLink(href);

    const coarse =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(pointer: coarse)").matches;
    window.StudioToast?.info?.(
      coarse
        ? "Calling " + display + "..."
        : "Opening dialer for " + display + " - number copied. On Windows, pick Phone Link / your phone app."
    );
  }

  function qrBusinessDetails() {
    const ctx = state.project?.business_context || {};
    const category =
      businessValue("category") ||
      String(ctx.category || state.project?.category || "").trim();
    const phone =
      businessValue("phone") ||
      String(ctx.phone || state.project?.phone || "").trim();
    const address =
      businessValue("address") ||
      String(ctx.address || state.project?.address || "").trim();
    const url = liveSiteUrl() || "";
    let siteLabel = url;
    try {
      const parsed = new URL(url);
      siteLabel = parsed.hostname.replace(/^www\./i, "");
      const path = parsed.pathname.replace(/\/$/, "");
      if (path && path !== "/") siteLabel += path;
    } catch (_) {
      /* keep raw url */
    }
    return { category, phone, address, siteLabel, url };
  }

  function syncQrBusinessCardDetails() {
    const details = qrBusinessDetails();
    const categoryEl = document.getElementById("lb-qr-category");
    const metaEl = document.getElementById("lb-qr-meta");
    if (categoryEl) {
      categoryEl.textContent = details.category || "";
      categoryEl.hidden = !details.category;
    }
    if (metaEl) {
      metaEl.textContent = "";
      const rows = [];
      if (details.phone) rows.push({ kind: "phone", label: "Phone", value: details.phone });
      if (details.address) rows.push({ kind: "address", label: "Address", value: details.address });
      rows.forEach((row) => {
        const li = document.createElement("li");
        li.dataset.kind = row.kind;
        const label = document.createElement("span");
        label.className = "ms-lb-qr-meta-label";
        label.textContent = row.label;
        const value = document.createElement("span");
        value.className = "ms-lb-qr-meta-value";
        value.textContent = row.value;
        li.appendChild(label);
        li.appendChild(value);
        metaEl.appendChild(li);
      });
      metaEl.hidden = rows.length === 0;
    }
    const siteEl = document.getElementById("lb-qr-site");
    if (siteEl) {
      const host = String(details.siteLabel || "").trim();
      siteEl.hidden = !host;
      siteEl.textContent = host;
      siteEl.href = details.url || "#";
    }
  }

  function closeQrBusinessCard() {
    const modal = document.getElementById("lb-qr-modal");
    if (!modal) return;
    modal.hidden = true;
    modal.classList.remove("ms-lb-qr--portrait");
    document.body.classList.remove("ms-lb-qr-open");
  }

  function bindQrCardTilt() {
    // Auto sway only (CSS). No pointer-follow tilt.
  }

  async function ensureQrLibrary() {
    if (typeof QRCode !== "undefined" && QRCode.toCanvas) return QRCode;
    await new Promise((resolve, reject) => {
      const existing = document.querySelector('script[data-ms-qrcode="1"]');
      if (existing) {
        existing.addEventListener("load", () => resolve(), { once: true });
        existing.addEventListener("error", () => reject(new Error("QR library failed to load")), {
          once: true,
        });
        if (typeof QRCode !== "undefined" && QRCode.toCanvas) resolve();
        return;
      }
      const script = document.createElement("script");
      script.src = "js/vendor/qrcode.min.js?v=1.5.1";
      script.dataset.msQrcode = "1";
      script.onload = () => resolve();
      script.onerror = () => reject(new Error("QR library failed to load. Refresh and try again."));
      document.head.appendChild(script);
    });
    if (typeof QRCode === "undefined" || !QRCode.toCanvas) {
      throw new Error("QR library failed to load. Refresh and try again.");
    }
    return QRCode;
  }

  const QR_CANVAS_PX = 192;

  async function renderQrToCanvas(canvas, url) {
    if (!canvas) throw new Error("QR canvas missing");
    const lib = await ensureQrLibrary();
    await lib.toCanvas(canvas, url, {
      width: QR_CANVAS_PX,
      margin: 2,
      color: { dark: "#0f172a", light: "#ffffff" },
      errorCorrectionLevel: "M",
    });
  }

  async function paintQrModules(ctx, url, x, y, size, opts) {
    const lib = await ensureQrLibrary();
    const dark = (opts && opts.dark) || "#0f172a";
    const light = (opts && opts.light) || "#ffffff";
    const marginModules = Math.max(0, Number(opts && opts.margin) || 2);
    const qr = lib.create(String(url || ""), {
      errorCorrectionLevel: (opts && opts.errorCorrectionLevel) || "M",
    });
    const modules = qr.modules;
    const count = modules.size;
    const total = count + marginModules * 2;
    const cell = size / total;
    ctx.fillStyle = light;
    ctx.fillRect(x, y, size, size);
    ctx.fillStyle = dark;
    for (let row = 0; row < count; row++) {
      for (let col = 0; col < count; col++) {
        if (!modules.get(row, col)) continue;
        ctx.fillRect(
          x + (col + marginModules) * cell,
          y + (row + marginModules) * cell,
          cell + 0.5,
          cell + 0.5
        );
      }
    }
  }

  function canvasIsExportable(canvas) {
    try {
      canvas.toDataURL("image/png");
      return true;
    } catch (_) {
      return false;
    }
  }

  function exportCanvasPng(canvas) {
    try {
      return canvas.toDataURL("image/png");
    } catch (e) {
      if (e && (e.name === "SecurityError" || /taint/i.test(String(e.message || "")))) {
        throw new Error("Could not export image because it used protected content. Try again.");
      }
      throw e;
    }
  }

  function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
    const words = String(text || "").split(/\s+/).filter(Boolean);
    if (!words.length) return y;
    let line = "";
    let cy = y;
    for (let i = 0; i < words.length; i++) {
      const test = line ? line + " " + words[i] : words[i];
      if (ctx.measureText(test).width > maxWidth && line) {
        ctx.fillText(line, x, cy);
        line = words[i];
        cy += lineHeight;
      } else {
        line = test;
      }
    }
    if (line) ctx.fillText(line, x, cy);
    return cy + lineHeight;
  }

  function drawQrDownloadMetaRow(ctx, value, x, y, maxWidth) {
    ctx.fillStyle = "#e2e8f0";
    ctx.font = "500 22px DM Sans, system-ui, sans-serif";
    return wrapText(ctx, value, x, y, maxWidth, 30);
  }

  async function downloadQrBusinessCardPng() {
    const url = publicSiteUrl();
    const name = qrBusinessName();
    if (!url) {
      setError("Publish your website first before creating a QR business card.");
      return;
    }
    try {
      const canvas = document.createElement("canvas");
      const w = 1400;
      const h = 800;
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      ctx.fillStyle = "#020617";
      ctx.fillRect(0, 0, w, h);

      const cardX = 48;
      const cardY = 48;
      const cardW = w - 96;
      const cardH = h - 96;
      const splitX = cardX + Math.round(cardW * 0.58);

      roundRect(ctx, cardX, cardY, cardW, cardH, 36);
      ctx.save();
      ctx.clip();

      const navy = ctx.createLinearGradient(cardX, cardY, splitX, cardY + cardH);
      navy.addColorStop(0, "#07101f");
      navy.addColorStop(1, "#0b1730");
      ctx.fillStyle = navy;
      ctx.fillRect(cardX, cardY, splitX - cardX, cardH);

      ctx.fillStyle = "#2563eb";
      ctx.fillRect(cardX, cardY, 10, cardH);

      const white = ctx.createRadialGradient(
        splitX + (cardX + cardW - splitX) / 2,
        cardY,
        20,
        splitX + (cardX + cardW - splitX) / 2,
        cardY + cardH / 2,
        cardH
      );
      white.addColorStop(0, "#ffffff");
      white.addColorStop(1, "#f1f5f9");
      ctx.fillStyle = white;
      ctx.fillRect(splitX, cardY, cardX + cardW - splitX, cardH);
      ctx.restore();

      ctx.strokeStyle = "rgba(148, 163, 184, 0.22)";
      ctx.lineWidth = 2;
      roundRect(ctx, cardX, cardY, cardW, cardH, 36);
      ctx.stroke();

      const copyX = cardX + 56;
      const copyMaxW = splitX - copyX - 36;
      const details = qrBusinessDetails();

      let textY = cardY + 72;
      ctx.fillStyle = "#93c5fd";
      ctx.font = "750 18px DM Sans, system-ui, sans-serif";
      ctx.fillText("ON THE WEB", copyX, textY);

      textY += 52;
      ctx.fillStyle = "#f8fafc";
      ctx.font = "800 48px Syne, DM Sans, system-ui, sans-serif";
      textY = wrapText(ctx, name, copyX, textY, copyMaxW, 56);

      if (details.category) {
        textY += 6;
        ctx.fillStyle = "#93c5fd";
        ctx.font = "600 22px DM Sans, system-ui, sans-serif";
        textY = wrapText(ctx, details.category, copyX, textY, copyMaxW, 30);
      }

      if (details.phone) {
        textY += 18;
        textY = drawQrDownloadMetaRow(ctx, details.phone, copyX, textY, copyMaxW);
      }
      if (details.address) {
        textY += 10;
        textY = drawQrDownloadMetaRow(ctx, details.address, copyX, textY, copyMaxW);
      }

      if (details.siteLabel) {
        textY += 16;
        ctx.font = "650 18px DM Sans, system-ui, sans-serif";
        const pill = String(details.siteLabel);
        const pillW = Math.min(copyMaxW, ctx.measureText(pill).width + 36);
        roundRect(ctx, copyX, textY - 22, pillW, 36, 18);
        ctx.fillStyle = "rgba(37, 99, 235, 0.28)";
        ctx.fill();
        ctx.fillStyle = "#dbeafe";
        ctx.fillText(pill, copyX + 16, textY + 4);
      }

      ctx.fillStyle = "rgba(148, 163, 184, 0.72)";
      ctx.font = "750 16px DM Sans, system-ui, sans-serif";
      ctx.fillText("moonrise", copyX, cardY + cardH - 36);

      const qrSize = 320;
      const qrPad = 18;
      const panelW = cardX + cardW - splitX;
      const qrBoxW = qrSize + qrPad * 2;
      const qrBoxX = splitX + (panelW - qrBoxW) / 2;
      const qrBoxY = cardY + (cardH - qrBoxW - 48) / 2;
      roundRect(ctx, qrBoxX, qrBoxY, qrBoxW, qrBoxW, 28);
      ctx.fillStyle = "#ffffff";
      ctx.fill();
      ctx.strokeStyle = "rgba(15, 23, 42, 0.08)";
      ctx.lineWidth = 2;
      ctx.stroke();
      await paintQrModules(ctx, url, qrBoxX + qrPad, qrBoxY + qrPad, qrSize);

      ctx.fillStyle = "#64748b";
      ctx.font = "650 16px DM Sans, system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("SCAN TO OPEN THE SITE", splitX + panelW / 2, qrBoxY + qrBoxW + 36);
      ctx.textAlign = "left";

      const a = document.createElement("a");
      a.href = exportCanvasPng(canvas);
      a.download =
        name.replace(/[^\w\-]+/g, "-").replace(/-+/g, "-").toLowerCase().replace(/^-|-$/g, "") ||
        "business-card";
      a.download += "-qr-card.png";
      a.click();
      window.StudioToast?.success?.("Business card downloaded");
    } catch (e) {
      setError(e.message || "Could not download QR business card");
    }
  }

  function roundRect(ctx, x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
  }

  async function openQrBusinessCard() {
    setError("");
    const url = publicSiteUrl();
    if (!url) {
      setError("Publish your website first before creating a QR business card.");
      return;
    }

    const name = qrBusinessName();
    const modal = document.getElementById("lb-qr-modal");
    const nameEl = document.getElementById("lb-qr-name");
    const codeLinkEl = document.getElementById("lb-qr-code-link");
    const canvas = document.getElementById("lb-qr-canvas");
    if (!modal || !nameEl || !codeLinkEl || !canvas) return;

    nameEl.href = url;
    nameEl.textContent = name;
    codeLinkEl.href = url;
    syncQrBusinessCardDetails();

    try {
      await renderQrToCanvas(canvas, url);
    } catch (e) {
      setError(e.message || "Could not create QR code");
      return;
    }

    modal.hidden = false;
    document.body.classList.add("ms-lb-qr-open");
    modal.classList.toggle(
      "ms-lb-qr--portrait",
      window.matchMedia("(max-width: 900px)").matches
    );
    bindQrCardTilt();
  }

  function bindQrBusinessCardUi() {
    document.getElementById("lb-qr-close")?.addEventListener("click", closeQrBusinessCard);
    document.getElementById("lb-qr-close-backdrop")?.addEventListener("click", closeQrBusinessCard);
    document.getElementById("lb-qr-download")?.addEventListener("click", () => {
      void downloadQrBusinessCardPng();
    });
    document.getElementById("lb-qr-copy")?.addEventListener("click", async () => {
      const url = liveSiteUrl();
      if (!url) {
        setError("Publish your website first before creating a QR business card.");
        return;
      }
      try {
        await navigator.clipboard.writeText(url);
        window.StudioToast?.success?.("Link copied");
      } catch (_) {
        setError("Could not copy link");
      }
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !document.getElementById("lb-qr-modal")?.hidden) {
        closeQrBusinessCard();
      }
      if (e.key === "Escape" && !document.getElementById("lb-flyer-modal")?.hidden) {
        closeWebsiteFlyer();
      }
    });
  }

  function flyerSiteLabel(url) {
    const details = qrBusinessDetails();
    if (details.siteLabel) return details.siteLabel;
    try {
      return new URL(url).hostname.replace(/^www\./i, "");
    } catch (_) {
      return String(url || "")
        .replace(/^https?:\/\//i, "")
        .replace(/\/$/, "");
    }
  }

  function collectFlyerImageUrls(html, limit) {
    const max = Math.max(1, Number(limit) || 4);
    const urls = [];
    const seen = new Set();
    const push = (raw) => {
      const src = String(raw || "").trim();
      if (!src || src.startsWith("data:image/svg")) return;
      if (/^(javascript|vbscript):/i.test(src)) return;
      if (seen.has(src)) return;
      seen.add(src);
      urls.push(src);
    };
    try {
      const doc = new DOMParser().parseFromString(String(html || ""), "text/html");
      const og = doc.querySelector('meta[property="og:image"], meta[name="twitter:image"]');
      if (og) push(og.getAttribute("content"));
      doc.querySelectorAll("img[src]").forEach((img) => {
        if (urls.length >= max) return;
        push(img.getAttribute("src"));
      });
      doc.querySelectorAll("[style*='background']").forEach((el) => {
        if (urls.length >= max) return;
        const style = String(el.getAttribute("style") || "");
        const match = style.match(/url\((['"]?)([^'")]+)\1\)/i);
        if (match) push(match[2]);
      });
    } catch (_) {
      /* ignore parse errors */
    }
    return urls.slice(0, max);
  }

  function loadFlyerImage(src) {
    return new Promise((resolve) => {
      if (!src) {
        resolve(null);
        return;
      }
      const img = new Image();
      img.decoding = "async";
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      try {
        if (!/^data:|^blob:|^https?:/i.test(src)) {
          /* relative / same-origin preview assets */
        } else if (/^https?:/i.test(src)) {
          img.crossOrigin = "anonymous";
        }
      } catch (_) {
        /* ignore */
      }
      img.src = src;
    });
  }

  function fitFlyerLabel(el) {
    if (!el) return;
    el.style.fontSize = "";
    let size = parseFloat(window.getComputedStyle(el).fontSize) || 16;
    el.style.fontSize = size + "px";
    const limit = el.clientWidth;
    if (!limit) return;
    while (size > 11 && el.scrollWidth > limit + 1) {
      size -= 0.5;
      el.style.fontSize = size + "px";
    }
  }

  function flyerSectionElements(doc) {
    if (!doc || !doc.body) return [];
    const nodes = [...doc.body.querySelectorAll("section, header, main, footer, article")];
    const blocks = nodes.length ? nodes : [...doc.body.children];
    const sized = blocks.filter((el) => el.offsetHeight >= 72 && el.offsetWidth >= 140);
    const outer = sized.filter((el) => !sized.some((other) => other !== el && other.contains(el)));
    const list = outer.length ? outer : sized;
    if (!list.length) return [];
    const hero =
      list.find((el) => /hero/i.test(String(el.id || "") + " " + String(el.className || ""))) || list[0];
    const rest = list.filter((el) => el !== hero);
    const picks = [hero];
    rest.forEach((el) => {
      if (picks.length < 3) picks.push(el);
    });
    while (picks.length < 3) picks.push(picks[picks.length - 1]);
    return picks.slice(0, 3);
  }

  function fitFlyerPrint(frame) {
    const box = frame.parentElement && frame.parentElement.getBoundingClientRect();
    const doc = frame.contentDocument;
    if (!box || box.width < 24 || box.height < 24 || !doc || !doc.body) return;
    const slot = Number(frame.getAttribute("data-flyer-slot") || 0);
    const sections = flyerSectionElements(doc);
    const el = sections[slot] || doc.body;
    const pageW = 1280;
    const rect = el.getBoundingClientRect();
    const secH = Math.max(rect.height, 1);
    const top = Math.max(rect.top + (doc.defaultView ? doc.defaultView.scrollY : 0), 0);
    frame.style.width = pageW + "px";
    frame.style.height = secH + "px";
    try {
      doc.documentElement.style.overflow = "hidden";
      doc.body.style.overflow = "hidden";
    } catch (_) {
      /* ignore */
    }
    try {
      frame.contentWindow.scrollTo(0, top);
    } catch (_) {
      /* ignore */
    }
    const scale = box.width / pageW;
    frame.style.transform = "translate(0px, 0px) scale(" + scale + ")";
  }

  function fitFlyerPrints() {
    document.querySelectorAll(".ms-lb-flyer-print-frame").forEach((frame) => {
      if (frame.srcdoc) fitFlyerPrint(frame);
    });
    fitFlyerLabel(document.getElementById("lb-flyer-domain"));
    fitFlyerLabel(document.getElementById("lb-flyer-preview-host"));
  }

  function mountFlyerPrints(html) {
    const sanitize = window.MsPreviewThumb?.sanitize;
    const safeHtml = typeof sanitize === "function" ? sanitize(html) : String(html || "");
    const frames = [...document.querySelectorAll(".ms-lb-flyer-print-frame")];
    frames.forEach((frame) => {
      frame.onload = () => {
        fitFlyerPrint(frame);
        window.setTimeout(() => fitFlyerPrint(frame), 120);
      };
      try {
        frame.removeAttribute("srcdoc");
        frame.srcdoc = safeHtml;
      } catch (_) {
        /* ignore */
      }
    });
    requestAnimationFrame(fitFlyerPrints);
  }

  function closeWebsiteFlyer() {
    const modal = document.getElementById("lb-flyer-modal");
    if (!modal) return;
    modal.hidden = true;
    document.body.classList.remove("ms-lb-flyer-open");
    document.querySelectorAll(".ms-lb-flyer-print-frame").forEach((frame) => {
      try {
        frame.removeAttribute("srcdoc");
        frame.src = "about:blank";
      } catch (_) {
        /* ignore */
      }
    });
  }

  async function openWebsiteFlyer() {
    setError("");
    const url = publicSiteUrl();
    if (!url) {
      setError("Publish your website first before creating a flyer.");
      return;
    }
    const html = currentPublishHtml();
    if (!String(html || "").trim()) {
      setError("Generate a website first before creating a flyer.");
      return;
    }

    const modal = document.getElementById("lb-flyer-modal");
    const domainEl = document.getElementById("lb-flyer-domain");
    const hostEl = document.getElementById("lb-flyer-preview-host");
    const qrLink = document.getElementById("lb-flyer-qr-link");
    const canvas = document.getElementById("lb-flyer-qr-canvas");
    const cta = document.getElementById("lb-flyer-cta");
    if (!modal || !domainEl || !qrLink || !canvas) return;

    const label = flyerSiteLabel(url);
    const name = qrBusinessName();
    domainEl.href = url;
    domainEl.textContent = label || name;
    if (hostEl) hostEl.textContent = label || name;
    qrLink.href = url;
    if (cta) cta.textContent = "Scan to visit " + (label || "the live site");

    try {
      await renderQrToCanvas(canvas, url);
    } catch (e) {
      setError(e.message || "Could not create flyer QR code");
      return;
    }

    mountFlyerPrints(html);

    modal.hidden = false;
    document.body.classList.add("ms-lb-flyer-open");
    requestAnimationFrame(() => {
      fitFlyerPrints();
      window.setTimeout(fitFlyerPrints, 160);
    });
  }

  function fillTextFit(ctx, text, x, y, maxWidth, size, weight) {
    const value = String(text || "");
    let px = size;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    while (px > 12) {
      ctx.font = weight + " " + px + "px DM Sans, system-ui, sans-serif";
      if (ctx.measureText(value).width <= maxWidth) break;
      px -= 1;
    }
    ctx.fillText(value, x, y);
  }

  function drawImageContain(ctx, img, x, y, w, h, radius) {
    roundRect(ctx, x, y, w, h, radius || 0);
    ctx.save();
    ctx.clip();
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(x, y, w, h);
    if (img) {
      const iw = img.naturalWidth || img.width || 1;
      const ih = img.naturalHeight || img.height || 1;
      const scale = Math.min(w / iw, h / ih);
      const dw = iw * scale;
      const dh = ih * scale;
      try {
        ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
      } catch (_) {
        /* skip unreadable images so the export canvas stays clean */
      }
    }
    ctx.restore();
  }

  function canvasHasPaint(canvas) {
    try {
      const sample = canvas.getContext("2d").getImageData(
        Math.max(0, Math.floor(canvas.width / 2)),
        Math.max(0, Math.floor(canvas.height / 2)),
        1,
        1
      ).data;
      return sample[3] > 8;
    } catch (_) {
      return false;
    }
  }

  async function rasterizeElement(el) {
    const w = Math.max(1, Math.ceil(el.offsetWidth));
    const h = Math.max(1, Math.ceil(Math.min(el.offsetHeight, 1600)));
    const doc = el.ownerDocument;
    const styles = [...doc.querySelectorAll("style")].map((node) => node.textContent || "").join("\n");
    const clone = el.cloneNode(true);
    // Drop remote media so SVG foreignObject rasterization cannot taint the canvas.
    clone.querySelectorAll("img, video, iframe, source").forEach((node) => {
      try {
        node.removeAttribute("src");
        node.removeAttribute("srcset");
        if ("src" in node) node.src = "";
      } catch (_) {
        node.remove();
      }
    });
    clone.querySelectorAll("[style*='background']").forEach((node) => {
      try {
        node.style.backgroundImage = "none";
      } catch (_) {
        /* ignore */
      }
    });
    clone.setAttribute("xmlns", "http://www.w3.org/1999/xhtml");
    const markup =
      "<div xmlns=\"http://www.w3.org/1999/xhtml\" style=\"width:" + w + "px;height:" + h + "px;overflow:hidden;margin:0\">" +
      "<style>" + styles.replace(/<\/style/gi, "<\\/style") + "</style>" +
      clone.outerHTML +
      "</div>";
    const svg =
      "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"" + w + "\" height=\"" + h + "\">" +
      "<foreignObject width=\"100%\" height=\"100%\">" + markup + "</foreignObject></svg>";
    const image = new Image();
    await new Promise((resolve, reject) => {
      image.onload = resolve;
      image.onerror = reject;
      image.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
    });
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    canvas.getContext("2d").drawImage(image, 0, 0, w, h);
    if (!canvasIsExportable(canvas)) return null;
    return canvasHasPaint(canvas) ? canvas : null;
  }

  function imageIsSameOrigin(img) {
    if (!img) return false;
    try {
      const src = String(img.currentSrc || img.src || "");
      if (!src || src.startsWith("data:") || src.startsWith("blob:")) return true;
      if (src.startsWith("/") || src.startsWith("./") || src.startsWith("../")) return true;
      return new URL(src, window.location.href).origin === window.location.origin;
    } catch (_) {
      return false;
    }
  }

  async function probeImageExportable(img) {
    if (!img) return false;
    const probe = document.createElement("canvas");
    probe.width = 8;
    probe.height = 8;
    try {
      probe.getContext("2d").drawImage(img, 0, 0, 8, 8);
      return canvasIsExportable(probe);
    } catch (_) {
      return false;
    }
  }

  async function captureFlyerSlot(frame) {
    const doc = frame && frame.contentDocument;
    if (!doc || !doc.body) return null;
    const slot = Number(frame.getAttribute("data-flyer-slot") || 0);
    const sections = flyerSectionElements(doc);
    const el = sections[slot] || sections[0];
    if (!el) return null;
    try {
      const shot = await rasterizeElement(el);
      if (shot) return shot;
    } catch (_) {
      /* fall through to a still from the section */
    }
    const photo = el.querySelector("img");
    if (!photo || (photo.naturalWidth || 0) <= 8) return null;
    if (imageIsSameOrigin(photo) && (await probeImageExportable(photo))) return photo;
    const corsCopy = await loadFlyerImage(photo.currentSrc || photo.src);
    if (corsCopy && (await probeImageExportable(corsCopy))) return corsCopy;
    return null;
  }

  function drawImageCover(ctx, img, x, y, w, h, radius) {
    if (!img) {
      roundRect(ctx, x, y, w, h, radius || 0);
      ctx.fillStyle = "#e2e8f0";
      ctx.fill();
      return;
    }
    const iw = img.naturalWidth || img.width || 1;
    const ih = img.naturalHeight || img.height || 1;
    const scale = Math.max(w / iw, h / ih);
    const dw = iw * scale;
    const dh = ih * scale;
    const dx = x + (w - dw) / 2;
    const dy = y + (h - dh) / 2;
    ctx.save();
    roundRect(ctx, x, y, w, h, radius || 0);
    ctx.clip();
    ctx.drawImage(img, dx, dy, dw, dh);
    ctx.restore();
  }

  function flyerFileSlug(name) {
    return (
      String(name || "")
        .replace(/[^\w\-]+/g, "-")
        .replace(/-+/g, "-")
        .toLowerCase()
        .replace(/^-|-$/g, "") || "website"
    );
  }

  async function renderWebsiteFlyerCanvas() {
    const url = publicSiteUrl();
    const name = qrBusinessName();
    if (!url) {
      throw new Error("Publish your website first before creating a flyer.");
    }
    const label = flyerSiteLabel(url);
    const prints = await Promise.all(
      [...document.querySelectorAll(".ms-lb-flyer-print-frame")].map((frame) => captureFlyerSlot(frame))
    );

    const canvas = document.createElement("canvas");
    const w = 1800;
    const h = 1125;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Could not create flyer canvas");

    // Outer page wash
    ctx.fillStyle = "#f4f6f8";
    ctx.fillRect(0, 0, w, h);

    const pagePad = 72;
    const sheetX = pagePad;
    const sheetY = pagePad;
    const sheetW = w - pagePad * 2;
    const sheetH = h - pagePad * 2;
    const pad = 64;
    const gap = 40;
    const leftW = 500;
    const radius = 48;

    roundRect(ctx, sheetX, sheetY, sheetW, sheetH, radius);
    ctx.save();
    ctx.clip();
    ctx.fillStyle = "#ececee";
    ctx.fillRect(sheetX, sheetY, sheetW, sheetH);
    ctx.restore();

    const leftX = sheetX + pad;
    const leftY = sheetY + pad;
    const leftH = sheetH - pad * 2;
    const domainH = 108;
    const ctaH = 100;
    const qrOuterH = leftH - domainH - ctaH - gap * 2;
    const cardR = 30;

    // Domain card
    roundRect(ctx, leftX, leftY, leftW, domainH, cardR);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.fillStyle = "#0f172a";
    fillTextFit(ctx, label || name, leftX + leftW / 2, leftY + domainH / 2, leftW - 72, 34, "800");

    // QR card + inset frame
    const qrY = leftY + domainH + gap;
    roundRect(ctx, leftX, qrY, leftW, qrOuterH, cardR);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    const insetPad = 44;
    const insetSize = Math.min(leftW - insetPad * 2, qrOuterH - insetPad * 2);
    const insetX = leftX + (leftW - insetSize) / 2;
    const insetY = qrY + (qrOuterH - insetSize) / 2;
    roundRect(ctx, insetX, insetY, insetSize, insetSize, 24);
    ctx.fillStyle = "#eef2f7";
    ctx.fill();
    const qrDraw = insetSize - 56;
    await paintQrModules(
      ctx,
      url,
      insetX + (insetSize - qrDraw) / 2,
      insetY + (insetSize - qrDraw) / 2,
      qrDraw
    );

    // CTA card
    const ctaY = qrY + qrOuterH + gap;
    roundRect(ctx, leftX, ctaY, leftW, ctaH, cardR);
    ctx.fillStyle = "#232427";
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    fillTextFit(ctx, "Scan to visit the live site", leftX + leftW / 2, ctaY + ctaH / 2, leftW - 64, 24, "700");

    // Preview card
    const rightX = leftX + leftW + gap;
    const rightW = sheetX + sheetW - pad - rightX;
    const rightY = leftY;
    const rightH = leftH;
    roundRect(ctx, rightX, rightY, rightW, rightH, cardR);
    ctx.fillStyle = "#ffffff";
    ctx.fill();

    const chromeH = 64;
    ctx.fillStyle = "#eef2f7";
    roundRect(ctx, rightX, rightY, rightW, chromeH + 18, cardR);
    ctx.fill();
    ctx.fillRect(rightX, rightY + 28, rightW, chromeH - 10);
    const dots = ["#f87171", "#fbbf24", "#34d399"];
    dots.forEach((color, i) => {
      ctx.beginPath();
      ctx.fillStyle = color;
      ctx.arc(rightX + 32 + i * 24, rightY + chromeH / 2, 7.5, 0, Math.PI * 2);
      ctx.fill();
    });
    const pillW = Math.min(420, rightW - 160);
    roundRect(ctx, rightX + 120, rightY + 18, pillW, 28, 14);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.fillStyle = "#64748b";
    fillTextFit(ctx, label || name, rightX + 120 + pillW / 2, rightY + chromeH / 2, pillW - 24, 16, "600");

    const previewPad = 36;
    const previewX = rightX + previewPad;
    const previewY = rightY + chromeH + previewPad;
    const previewW = rightW - previewPad * 2;
    const previewH = rightH - chromeH - previewPad * 2;

    const gapImg = 28;
    const ix = previewX;
    const iy = previewY;
    const iw = previewW;
    const ih = previewH;
    const heroW = Math.round(iw * 0.58);
    const sideW = iw - heroW - gapImg;
    const sideH = (ih - gapImg) / 2;
    const slots = [
      [ix, iy, heroW, ih],
      [ix + heroW + gapImg, iy, sideW, sideH],
      [ix + heroW + gapImg, iy + sideH + gapImg, sideW, sideH]
    ];
    slots.forEach((slot, i) => {
      drawImageContain(ctx, prints[i] || null, slot[0], slot[1], slot[2], slot[3], 22);
    });

    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    return { canvas, name, label, url };
  }

  async function downloadWebsiteFlyerPng() {
    try {
      const { canvas, name } = await renderWebsiteFlyerCanvas();
      const a = document.createElement("a");
      a.href = exportCanvasPng(canvas);
      a.download = flyerFileSlug(name) + "-flyer.png";
      a.click();
      window.StudioToast?.success?.("Flyer downloaded");
    } catch (e) {
      setError(e.message || "Could not download flyer");
    }
  }

  async function printWebsiteFlyer() {
    try {
      const { canvas, name } = await renderWebsiteFlyerCanvas();
      const dataUrl = exportCanvasPng(canvas);
      const win = window.open("", "_blank", "noopener,noreferrer,width=1100,height=780");
      if (!win) {
        setError("Allow pop-ups to print the flyer, or use Download.");
        return;
      }
      const title = (name || "Website") + " flyer";
      win.document.open();
      win.document.write(
        "<!DOCTYPE html><html><head><meta charset=\"utf-8\"><title>" +
          title.replace(/[<>&]/g, "") +
          "</title><style>" +
          "@page{size:landscape;margin:0.35in}" +
          "html,body{margin:0;padding:0;background:#fff}" +
          "body{display:grid;place-items:center;min-height:100vh}" +
          "img{display:block;width:100%;max-width:100%;height:auto;page-break-inside:avoid}" +
          "@media print{html,body{height:auto;min-height:0} img{width:100%;max-height:100vh;object-fit:contain}}" +
          "</style></head><body><img src=\"" +
          dataUrl +
          "\" alt=\"" +
          title.replace(/"/g, "") +
          "\"></body></html>"
      );
      win.document.close();
      const img = win.document.querySelector("img");
      const doPrint = () => {
        try {
          win.focus();
          win.print();
        } catch (_) {
          /* ignore */
        }
      };
      if (img?.complete) {
        window.setTimeout(doPrint, 120);
      } else {
        img?.addEventListener("load", () => window.setTimeout(doPrint, 120), { once: true });
        window.setTimeout(doPrint, 700);
      }
    } catch (e) {
      setError(e.message || "Could not print flyer");
    }
  }

  function bindWebsiteFlyerUi() {
    document.getElementById("lb-flyer-close")?.addEventListener("click", closeWebsiteFlyer);
    document.getElementById("lb-flyer-close-backdrop")?.addEventListener("click", closeWebsiteFlyer);
    document.getElementById("lb-flyer-download")?.addEventListener("click", () => {
      void downloadWebsiteFlyerPng();
    });
    document.getElementById("lb-flyer-print")?.addEventListener("click", () => {
      void printWebsiteFlyer();
    });
    window.addEventListener("resize", () => {
      if (!document.getElementById("lb-flyer-modal")?.hidden) fitFlyerPrints();
    });
  }

  function setSiteSettingsError(msg) {
    const el = document.getElementById("lb-settings-error");
    if (el) {
      el.hidden = true;
      el.textContent = "";
    }
    if (!msg) return;
    window.StudioToast?.error?.(msg);
  }

  function setSiteSettingsStatus(msg) {
    const el = document.getElementById("lb-settings-status");
    if (!el) return;
    if (!msg) {
      el.hidden = true;
      el.textContent = "";
      el.classList.remove("is-ok");
      return;
    }
    el.hidden = false;
    el.textContent = msg;
    el.classList.add("is-ok");
  }

  function showSettingsTab(tab) {
    const id = String(tab || "domain");
    document.querySelectorAll("[data-settings-tab]").forEach((btn) => {
      const on = btn.getAttribute("data-settings-tab") === id;
      btn.classList.toggle("is-active", on);
      btn.setAttribute("aria-selected", on ? "true" : "false");
    });
    document.querySelectorAll("[data-settings-panel]").forEach((panel) => {
      const on = panel.getAttribute("data-settings-panel") === id;
      panel.classList.toggle("is-active", on);
      panel.hidden = !on;
    });
  }

  function normalizeLiveSiteUrl(url) {
    const raw = String(url || "").trim();
    if (!raw) return "";
    try {
      const parsed = new URL(raw.startsWith("http") ? raw : "https://" + raw);
      const host = parsed.hostname.toLowerCase();
      const slug = String(state.project?.business_context?.vercelSlug || "")
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
      if (slug && host.endsWith(".vercel.app") && host !== slug + ".vercel.app") {
        const prefix = slug + "-";
        if (host.startsWith(prefix)) {
          parsed.hostname = slug + ".vercel.app";
        }
      }
      return parsed.toString().replace(/\/$/, "");
    } catch (_) {
      return raw;
    }
  }

  function liveSiteUrl() {
    return normalizeLiveSiteUrl(state.project?.vercel_url);
  }

  /** Prefer verified custom domain for share/display links; fall back to Vercel URL. */
  function verifiedCustomDomainUrl() {
    const cfg = readCustomDomainConfig();
    if (!cfg?.enabled || !cfg?.verified) return "";
    const host = String(cfg.domain || cfg.hostname || "")
      .trim()
      .toLowerCase()
      .replace(/^https?:\/\//i, "")
      .replace(/\/.*$/, "")
      .replace(/\.$/, "");
    if (!host || !/^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/i.test(host)) {
      return "";
    }
    return "https://" + host;
  }

  function publicSiteUrl() {
    return verifiedCustomDomainUrl() || liveSiteUrl();
  }

  /** Must match worker publishContentHash for publish/update detection. */
  function publishContentHash(html) {
    const str = String(html || "");
    let h = 5381;
    for (let i = 0; i < str.length; i++) {
      h = ((h << 5) + h) ^ str.charCodeAt(i);
    }
    return (h >>> 0).toString(36);
  }

  function currentPublishHtml() {
    if (state.mode === "edit") {
      flushEditHtmlToState();
    } else if (state.mode === "code") {
      const editor = document.getElementById("code-editor");
      if (editor) state.html = editor.value;
    }
    return ensureMobileFriendlyHtml(state.html || "");
  }

  function publishSettingsFingerprint() {
    const cfg = readContactFormConfig();
    const domain = readCustomDomainConfig();
    const discovery = readDiscoveryConfig();
    const ctx = state.project?.business_context || {};
    const payload = {
      contactForm: {
        enabled: cfg.enabled,
        mode: cfg.mode,
        notificationEmail: cfg.notificationEmail,
        endpointUrl: cfg.endpointUrl,
        endpointType: cfg.endpointType,
      },
      customDomain: {
        hostname: String(domain.hostname || domain.domain || "").trim(),
        status: String(domain.status || "").trim(),
      },
      siteFeatures: window.MoonriseSiteFeatures
        ? window.MoonriseSiteFeatures.readConfig(state.project?.business_context)
        : {},
    };
    // Only fingerprint Discovery after it has been saved once, so existing live
    // sites are not marked dirty by the new default-on field.
    if (ctx.discovery && typeof ctx.discovery === "object") {
      payload.discovery = { enabled: discovery.enabled };
    }
    return publishContentHash(JSON.stringify(payload));
  }

  function hasUnpublishedChanges() {
    if (!liveSiteUrl()) return false;
    const ctx = state.project?.business_context || {};
    const publishedSettings = String(ctx.publishedSettingsHash || "").trim();
    const currentSettings = publishSettingsFingerprint();
    if (!publishedSettings && readContactFormConfig().enabled) return true;
    if (publishedSettings && currentSettings !== publishedSettings) return true;
    const publishedHash = String(ctx.publishedContentHash || "").trim();
    const currentHash = publishContentHash(currentPublishHtml());
    if (publishedHash) return currentHash !== publishedHash;
    const lastPub = Date.parse(ctx.lastPublishedAt || "");
    const updated = Date.parse(state.project?.updated_at || "");
    if (Number.isFinite(lastPub) && Number.isFinite(updated)) {
      return updated > lastPub + 1500;
    }
    return false;
  }

  function publishTopLabel() {
    if (!liveSiteUrl()) return "Publish";
    return hasUnpublishedChanges() ? "Update" : "Live";
  }

  function publishBusyLabel() {
    return liveSiteUrl() && hasUnpublishedChanges() ? "Updating..." : "Publishing...";
  }

  let publishInFlight = false;

  function setPublishLoading(busy) {
    publishInFlight = busy;
    const topBtn = document.getElementById("btn-publish-top");
    const settingsBtn = document.getElementById("lb-set-publish");

    if (topBtn) {
      topBtn.classList.toggle("is-loading", busy);
      topBtn.setAttribute("aria-busy", busy ? "true" : "false");
      const label = topBtn.querySelector(".ms-lb-publish-label");
      if (label) {
        if (busy) {
          if (!label.dataset.idleText) label.dataset.idleText = label.textContent;
          label.textContent = publishBusyLabel();
        } else if (label.dataset.idleText) {
          label.textContent = label.dataset.idleText;
          delete label.dataset.idleText;
        }
      }
      if (busy) topBtn.disabled = true;
    }

    if (settingsBtn) {
      settingsBtn.classList.toggle("is-loading", busy);
      settingsBtn.setAttribute("aria-busy", busy ? "true" : "false");
      if (busy) {
        if (!settingsBtn.dataset.idleText) settingsBtn.dataset.idleText = settingsBtn.textContent;
        settingsBtn.textContent = publishBusyLabel();
        settingsBtn.disabled = true;
      } else if (settingsBtn.dataset.idleText) {
        settingsBtn.textContent = settingsBtn.dataset.idleText;
        delete settingsBtn.dataset.idleText;
      }
    }

    if (!busy) {
      setPublishEnabled();
      syncSiteSettingsUi();
    }
  }

  function settingsPublishLabel() {
    if (!liveSiteUrl()) return "Publish Site";
    return hasUnpublishedChanges() ? "Update Site" : "Published";
  }

  function isPaidProject(project) {
    const p = project || state.project;
    if (!p) return false;
    if (window.StudioProjects?.isClientPaidProject) return window.StudioProjects.isClientPaidProject(p);
    return p.watermark_enabled === false;
  }

  const VERCEL_SLUG_STOP_WORDS = new Set([
    "a",
    "an",
    "the",
    "and",
    "or",
    "of",
    "at",
    "in",
    "on",
    "for",
    "to",
    "by",
    "llc",
    "llp",
    "inc",
    "corp",
    "co",
    "company",
    "ltd",
    "pllc",
    "service",
    "services",
    "repair",
    "repairs",
    "solutions",
    "group",
    "team",
    "handyman",
    "handymen",
    "professional",
    "professionals",
    "pros",
    "local",
    "best",
    "top",
    "quality",
    "premium",
    "trusted",
    "certified",
    "home",
    "homes",
    "business",
  ]);

  function slugifyVercelSegment(value) {
    return String(value || "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }

  function buildPredictedVercelSlug() {
    const ctx = state.project?.business_context || {};
    const saved = slugifyVercelSegment(ctx.vercelSlug);
    if (saved && saved.length >= 3) return saved.slice(0, 48);

    const businessName =
      businessValue("businessName") || state.project?.business_name || "your-site";

    const tokens = String(businessName)
      .toLowerCase()
      .replace(/['']/g, "")
      .split(/[^a-z0-9]+/)
      .filter(Boolean);

    const meaningful = tokens.filter((word) => !VERCEL_SLUG_STOP_WORDS.has(word));
    const words = (meaningful.length ? meaningful : tokens).slice(0, 4);
    let slug = slugifyVercelSegment(words.join("-")).slice(0, 48);
    if (slug.length < 3) slug = "your-site";
    return slug;
  }

  const PREVIEW_URL_UNPUBLISHED = "Publish to see your URL";

  function previewSiteUrl() {
    const live = publicSiteUrl();
    if (!live) return "";
    return /^https?:\/\//i.test(live) ? live : "https://" + live.replace(/^\/\//, "");
  }

  function previewChromeUrlLabel() {
    const live = publicSiteUrl();
    if (!live) return PREVIEW_URL_UNPUBLISHED;
    try {
      return new URL(live.startsWith("http") ? live : "https://" + live).hostname;
    } catch (_) {
      return live.replace(/^https?:\/\//i, "").replace(/\/$/, "");
    }
  }

  function syncPreviewChromeUrl() {
    const el = document.getElementById("lb-preview-chrome-url");
    const copyBtn = document.getElementById("lb-preview-chrome-copy");
    const live = publicSiteUrl();
    const label = previewChromeUrlLabel();
    if (el) {
      el.textContent = label;
      el.classList.toggle("is-unpublished", !liveSiteUrl());
      el.title = live ? previewSiteUrl() : "Publish your site to get a live link";
    }
    if (copyBtn) copyBtn.disabled = !liveSiteUrl();
  }

  function bindPreviewChromeActions() {
    document.getElementById("lb-preview-chrome-copy")?.addEventListener("click", async () => {
      const url = previewSiteUrl();
      if (!url) {
        window.StudioToast?.error?.("Publish first to get a public URL.");
        return;
      }
      try {
        await copyText(url);
        setStatus("Link copied.");
      } catch (e) {
        setError(e.message || "Could not copy link");
      }
    });
  }

  function syncSiteSettingsUi() {
    const name =
      businessValue("businessName") ||
      state.project?.business_name ||
      "Your site";
    const sub = document.getElementById("lb-settings-subtitle");
    if (sub) sub.textContent = name;

    const title = document.getElementById("lb-set-title");
    if (title) title.value = name;
    const phone = document.getElementById("lb-set-phone");
    if (phone) phone.value = businessValue("phone");
    const category = document.getElementById("lb-set-category");
    if (category) category.value = businessValue("category");
    const address = document.getElementById("lb-set-address");
    if (address) address.value = businessValue("address");
    const maps = document.getElementById("lb-set-maps");
    if (maps) maps.value = businessValue("mapsUrl");

    const ctx = state.project?.business_context || {};
    const accent = String(ctx.accentColor || "#3b82f6");
    const accentEl = document.getElementById("lb-set-accent");
    const accentHex = document.getElementById("lb-set-accent-hex");
    if (accentEl) accentEl.value = accent;
    if (accentHex) accentHex.value = accent;

    const url = publicSiteUrl() || liveSiteUrl();
    const liveUrlEl = document.getElementById("lb-set-live-url");
    const domainRow = document.getElementById("lb-set-domain-row");
    const domainNote = document.getElementById("lb-set-domain-note");
    const domainInput = document.getElementById("lb-set-domain");
    const domainWidgetInput = document.getElementById("lb-custom-domain");
    const domainWidgetHint = document.getElementById("lb-custom-domain-hint");
    const domainWidgetSummary = document.getElementById("lb-custom-domain-summary");
    const domainWidgetSave = document.getElementById("lb-custom-domain-save");
    const shareUrl = document.getElementById("lb-set-share-url");
    const shareHint = document.getElementById("lb-set-share-hint");
    const openBtn = document.getElementById("lb-set-open-link");
    const publishBtn = document.getElementById("lb-set-publish");

    const customDomainCfg = readCustomDomainConfig();
    const customDomain = customDomainCfg.domain || "";
    if (domainInput) domainInput.value = customDomain;
    if (domainWidgetInput) domainWidgetInput.value = customDomain;

    if (liveSiteUrl()) {
      if (liveUrlEl) {
        liveUrlEl.hidden = false;
        liveUrlEl.textContent = url;
      }
      if (domainRow) domainRow.hidden = false;
      if (domainNote) domainNote.hidden = true;
      if (shareUrl) shareUrl.value = url;
      if (shareHint) {
        shareHint.textContent = customDomainCfg.verified
          ? "Anyone with this custom domain can view your live site."
          : "Anyone with this link can view your live site.";
      }
      if (openBtn) openBtn.disabled = false;
    } else {
      if (liveUrlEl) {
        liveUrlEl.hidden = true;
        liveUrlEl.textContent = "";
      }
      if (domainRow) domainRow.hidden = true;
      if (domainNote) {
        domainNote.hidden = false;
        domainNote.textContent = "Publish your site first to connect a domain.";
      }
      if (shareUrl) shareUrl.value = "";
      if (shareHint) {
        shareHint.textContent = state.html
          ? "Publish first to get a public URL."
          : "Generate and publish a site to share a link.";
      }
      if (openBtn) openBtn.disabled = true;
    }

    if (publishBtn) {
      publishBtn.textContent = settingsPublishLabel();
      publishBtn.disabled = !canPublishSite() || (!!liveSiteUrl() && !hasUnpublishedChanges());
    }
    syncContactFormWidgetUi();
    syncDiscoveryWidgetUi();
    syncLogoWidgetUi();
    syncPhotosWidgetUi();
    syncSiteFeatureWidgets();
    syncWatermarkWidgetUi();
    syncCustomDomainWidgetUi();
    syncPublishLiveUi();
    syncLbToolsPanelLayout();
  }

  function readCustomDomainConfig() {
    const ctx = state.project?.business_context || {};
    const raw = ctx.customDomain;
    let hostname = "";
    let status = "";
    let verified = false;
    let dns = null;
    let error = "";
    let verification = [];
    let pendingReason = "";
    let diagnosis = null;
    if (raw && typeof raw === "object" && !Array.isArray(raw)) {
      hostname = String(raw.hostname || raw.domain || "").trim();
      status = String(raw.status || "").trim();
      verified = raw.verified === true;
      dns = raw.dns && typeof raw.dns === "object" ? raw.dns : null;
      error = String(raw.error || "").trim();
      verification = Array.isArray(raw.verification) ? raw.verification : [];
      pendingReason = String(raw.pendingReason || "").trim();
      diagnosis = raw.diagnosis && typeof raw.diagnosis === "object" ? raw.diagnosis : null;
    } else {
      hostname = String(raw || "").trim();
    }
    // Manual only - never infer "on" from a leftover hostname.
    const enabled = ctx.customDomainEnabled === true;
    let provider = String(ctx.customDomainProvider || "").trim().toLowerCase();
    if (!provider && raw && typeof raw === "object") {
      provider = String(raw.provider || "").trim().toLowerCase();
    }
    return {
      enabled,
      domain: hostname,
      hostname,
      status,
      verified,
      dns,
      error,
      verification,
      pendingReason,
      diagnosis,
      provider,
    };
  }

  function customDomainHintText(cfg, isLive) {
    if (!isLive) return "Publish your site first, then connect your domain.";
    const provider = cfg?.provider || selectedDomainProvider();
    if (!provider) return "Select where your domain is managed, then enter the domain.";
    if (!cfg?.domain) return "Enter the domain you want to connect (e.g. www.yourbusiness.com).";
    if (cfg.error) return cfg.error;
    if (cfg.verified) return "Connected and verified. Your domain should open this site.";
    if (cfg.pendingReason) return cfg.pendingReason;
    const label = DOMAIN_PROVIDERS[provider]?.label || "your DNS host";
    return "Domain added. Finish the " + label + " steps below, then check status.";
  }

  const DOMAIN_PROVIDERS = {
    squarespace: {
      label: "Squarespace",
      helpUrl: "https://account.squarespace.com/domains",
      guideTitle: "Squarespace",
      steps: [
        "Open <strong>DNS Settings</strong> -> delete old A and www records.",
        "Add the 2 records below, then click <strong>Check status</strong>.",
      ],
    },
    godaddy: {
      label: "GoDaddy",
      helpUrl: "https://dcc.godaddy.com/control/portfolio",
      guideTitle: "GoDaddy",
      steps: [
        "Open <strong>DNS</strong> -> remove old A / www records.",
        "Add the 2 records below, then click <strong>Check status</strong>.",
      ],
    },
    namecheap: {
      label: "Namecheap",
      helpUrl: "https://ap.www.namecheap.com/domains/list/",
      guideTitle: "Namecheap",
      steps: [
        "Open <strong>Advanced DNS</strong> -> remove old A / www records.",
        "Add the 2 records below, then click <strong>Check status</strong>.",
      ],
    },
    cloudflare: {
      label: "Cloudflare",
      helpUrl: "https://dash.cloudflare.com/",
      guideTitle: "Cloudflare",
      steps: [
        "Open <strong>DNS</strong> -> remove old A / www records (Proxy off).",
        "Add the 2 records below, then click <strong>Check status</strong>.",
      ],
    },
    google: {
      label: "Google Domains",
      helpUrl: "https://domains.google.com/",
      guideTitle: "Google Domains",
      steps: [
        "Open <strong>DNS</strong> -> remove old A / www records.",
        "Add the 2 records below, then click <strong>Check status</strong>.",
      ],
    },
    bluehost: {
      label: "Bluehost",
      helpUrl: "https://my.bluehost.com/",
      guideTitle: "Bluehost",
      steps: [
        "Open <strong>DNS</strong> -> remove old A / www records.",
        "Add the 2 records below, then click <strong>Check status</strong>.",
      ],
    },
    hover: {
      label: "Hover",
      helpUrl: "https://www.hover.com/control_panel",
      guideTitle: "Hover",
      steps: [
        "Open <strong>DNS</strong> -> remove old A / www records.",
        "Add the 2 records below, then click <strong>Check status</strong>.",
      ],
    },
    porkbun: {
      label: "Porkbun",
      helpUrl: "https://porkbun.com/account/domainsSpeedy",
      guideTitle: "Porkbun",
      steps: [
        "Open <strong>DNS</strong> -> remove old A / www records.",
        "Add the 2 records below, then click <strong>Check status</strong>.",
      ],
    },
    other: {
      label: "Other",
      helpUrl: "",
      guideTitle: "Your DNS host",
      steps: [
        "Open DNS settings -> remove old A / www records.",
        "Add the 2 records below, then click <strong>Check status</strong>.",
      ],
    },
  };

  function selectedDomainProvider() {
    return String(document.getElementById("lb-custom-domain-provider")?.value || "")
      .trim()
      .toLowerCase();
  }

  const DOMAIN_PROVIDER_PLACEHOLDER = "Select where your domain is managed...";

  function syncDomainProviderSelectUi(value) {
    const select = document.getElementById("lb-custom-domain-provider");
    const trigger = document.getElementById("lb-custom-domain-provider-trigger");
    const valueEl = document.getElementById("lb-custom-domain-provider-value");
    const menu = document.getElementById("lb-custom-domain-provider-menu");
    const next = String(value || "")
      .trim()
      .toLowerCase();
    if (select && select.value !== next) select.value = next;
    let label = DOMAIN_PROVIDER_PLACEHOLDER;
    if (menu) {
      menu.querySelectorAll('[role="option"]').forEach((opt) => {
        const selected = String(opt.getAttribute("data-value") || "") === next;
        opt.setAttribute("aria-selected", selected ? "true" : "false");
        opt.classList.toggle("is-active", false);
        if (selected) label = String(opt.textContent || "").trim() || label;
      });
    } else if (next && DOMAIN_PROVIDERS[next]?.label) {
      label = DOMAIN_PROVIDERS[next].label;
    }
    if (valueEl) {
      valueEl.textContent = label;
      valueEl.classList.toggle("is-placeholder", !next);
    }
    if (trigger) trigger.setAttribute("aria-expanded", "false");
    document.getElementById("lb-custom-domain-select")?.classList.remove("is-open");
    if (menu) menu.hidden = true;
  }

  function setDomainProviderSelectOpen(open) {
    const root = document.getElementById("lb-custom-domain-select");
    const trigger = document.getElementById("lb-custom-domain-provider-trigger");
    const menu = document.getElementById("lb-custom-domain-provider-menu");
    if (!root || !trigger || !menu) return;
    root.classList.toggle("is-open", !!open);
    trigger.setAttribute("aria-expanded", open ? "true" : "false");
    menu.hidden = !open;
    if (open) {
      const selected =
        menu.querySelector('[role="option"][aria-selected="true"]') ||
        menu.querySelector('[role="option"]');
      menu.querySelectorAll('[role="option"]').forEach((opt) => opt.classList.remove("is-active"));
      if (selected) {
        selected.classList.add("is-active");
        selected.focus({ preventScroll: true });
      }
    }
  }

  function chooseDomainProvider(value, { emitChange = true } = {}) {
    const select = document.getElementById("lb-custom-domain-provider");
    const next = String(value || "")
      .trim()
      .toLowerCase();
    if (select) select.value = next;
    syncDomainProviderSelectUi(next);
    setDomainProviderSelectOpen(false);
    if (emitChange && select) {
      select.dispatchEvent(new Event("change", { bubbles: true }));
    }
  }

  function escapeDomainHtml(value) {
    return String(value || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function domainDnsRows(cfg) {
    const dns = cfg?.dns && typeof cfg.dns === "object" ? cfg.dns : null;
    if (!dns) return [];
    const rows = [];
    if (dns.type && dns.value) {
      rows.push({
        type: String(dns.type).toUpperCase(),
        name: String(dns.name || "@"),
        value: String(dns.value),
      });
    }
    if (dns.wwwCname) {
      rows.push({
        type: "CNAME",
        name: "www",
        value: String(dns.wwwCname),
      });
    }
    const verification = Array.isArray(cfg?.verification) ? cfg.verification : [];
    for (const item of verification) {
      const type = String(item?.type || "TXT").toUpperCase();
      const value = String(item?.value || "").trim();
      if (!value) continue;
      const name = String(item?.domain || item?.name || "_vercel").trim() || "_vercel";
      rows.push({ type, name, value, verify: true });
    }
    return rows;
  }

  function previewDnsForHostname(hostname) {
    const host = String(hostname || "")
      .trim()
      .toLowerCase()
      .replace(/^https?:\/\//i, "")
      .replace(/\/.*$/, "")
      .replace(/\.$/, "");
    if (!host || !/^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/i.test(host)) {
      return null;
    }
    const labels = host.split(".").filter(Boolean);
    const isApex = labels.length === 2;
    if (isApex) {
      return {
        type: "A",
        name: "@",
        value: "76.76.21.21",
        wwwCname: "cname.vercel-dns.com",
        tip:
          "Point " +
          host +
          " with an A record -> 76.76.21.21. Optional: CNAME www -> cname.vercel-dns.com",
      };
    }
    return {
      type: "CNAME",
      name: labels.slice(0, -2).join(".") || labels[0] || "www",
      value: "cname.vercel-dns.com",
      tip: "Point " + host + " with a CNAME -> cname.vercel-dns.com",
    };
  }

  function setDomainWidgetFeedback(msg, kind) {
    const hint = document.getElementById("lb-custom-domain-hint");
    if (!hint) return;
    hint.textContent = msg || "";
    hint.classList.toggle("is-error", kind === "error");
    hint.classList.toggle("is-ok", kind === "ok");
  }

  function renderDomainProviderSteps(providerId) {
    const guide = document.getElementById("lb-custom-domain-guide");
    const stepsEl = document.getElementById("lb-custom-domain-steps");
    const titleEl = document.getElementById("lb-custom-domain-guide-title");
    if (!stepsEl) return;
    const provider = DOMAIN_PROVIDERS[providerId];
    if (!provider) {
      if (guide) guide.hidden = true;
      stepsEl.innerHTML = "";
      return;
    }
    if (titleEl) titleEl.textContent = provider.guideTitle || ("In " + provider.label);
    const openLink = provider.helpUrl
      ? '<li class="ms-lb-domain-step-link"><a href="' +
        escapeDomainHtml(provider.helpUrl) +
        '" target="_blank" rel="noopener">Open ' +
        escapeDomainHtml(provider.label) +
        "</a></li>"
      : "";
    stepsEl.innerHTML =
      openLink + provider.steps.map((step, i) => '<li><span class="ms-lb-domain-step-num">' + (i + 1) + "</span><span>" + step + "</span></li>").join("");
    if (guide) guide.hidden = false;
  }

  function renderCustomDomainDns(cfg) {
    const wrap = document.getElementById("lb-custom-domain-dns");
    const list = document.getElementById("lb-custom-domain-dns-list");
    const tip = document.getElementById("lb-custom-domain-dns-tip");
    const checkBtn = document.getElementById("lb-custom-domain-check");
    const provider = cfg?.provider || selectedDomainProvider();
    const inputHost = String(document.getElementById("lb-custom-domain")?.value || "").trim();
    const effective = {
      ...(cfg || {}),
      domain: cfg?.domain || inputHost,
      dns: cfg?.dns || previewDnsForHostname(cfg?.domain || inputHost),
      provider,
    };
    const rows = domainDnsRows(effective);
    const show = !!(provider && effective.domain && !effective.verified && rows.length);
    if (wrap) wrap.hidden = !show;
    if (checkBtn) checkBtn.hidden = !(effective.domain && effective.enabled);
    renderDomainProviderSteps(provider);
    if (!list) return;
    if (!show) {
      list.innerHTML = "";
      if (tip) {
        tip.hidden = true;
        tip.textContent = "";
      }
      return;
    }
    const titleEl = wrap?.querySelector(".ms-lb-domain-dns-title");
    if (titleEl) {
      titleEl.textContent =
        rows.length === 1 ? "Add this record" : "Add these " + rows.length + " records";
    }
    list.innerHTML = rows
      .map((row) => {
        const type = escapeDomainHtml(row.type);
        const name = escapeDomainHtml(row.name);
        const value = escapeDomainHtml(row.value);
        return (
          '<div class="ms-lb-domain-dns-row">' +
          '<span class="ms-lb-domain-dns-type">' +
          type +
          "</span>" +
          '<span class="ms-lb-domain-dns-name">' +
          name +
          "</span>" +
          '<button type="button" class="ms-lb-domain-dns-data" data-copy="' +
          value +
          '" title="Copy">' +
          value +
          "</button>" +
          '<button type="button" class="ms-lb-domain-dns-copy" data-copy="' +
          value +
          '">Copy</button>' +
          "</div>"
        );
      })
      .join("");
    if (tip) {
      if (effective.pendingReason) {
        tip.hidden = false;
        tip.textContent = effective.pendingReason;
      } else {
        tip.hidden = true;
        tip.textContent = "";
      }
    }
  }

  function scrollSideControlsToWidget(widget) {
    const panel = document.querySelector(".ms-lb-side-controls");
    if (!panel || !widget) return;
    window.requestAnimationFrame(() => {
      const panelRect = panel.getBoundingClientRect();
      const widgetRect = widget.getBoundingClientRect();
      if (widgetRect.bottom > panelRect.bottom - 12) {
        panel.scrollTop += widgetRect.bottom - panelRect.bottom + 28;
      } else if (widgetRect.top < panelRect.top + 8) {
        panel.scrollTop += widgetRect.top - panelRect.top - 12;
      }
    });
  }

  function syncLbToolsPanelLayout() {
    const body = document.querySelector(".ms-lb-body");
    if (!body) return;
    const anyExpanded = !!body.querySelector(".ms-lb-side-controls .ms-lb-widget.is-expanded");
    body.classList.toggle("is-tools-expanded", anyExpanded);
  }

  function setLbWidgetOpen(widget, body, open, { animate = true } = {}) {
    if (!widget) return;
    const next = !!open;
    if (!animate) widget.classList.add("is-instant");
    widget.classList.toggle("is-expanded", next);
    if (!animate) {
      window.requestAnimationFrame(() => widget.classList.remove("is-instant"));
    }
    if (body) body.setAttribute("aria-hidden", next ? "false" : "true");
    const btn = widget.querySelector(".ms-lb-widget-disclose");
    if (btn) {
      const title = widget.querySelector(".ms-lb-widget-head h3")?.textContent?.trim() || "section";
      btn.setAttribute("aria-expanded", next ? "true" : "false");
      btn.setAttribute("aria-label", (next ? "Hide " : "Show ") + title + " details");
    }
    syncLbToolsPanelLayout();
    if (next) {
      window.setTimeout(() => scrollSideControlsToWidget(widget), animate ? 420 : 0);
    }
  }

  function bindLbWidgetDisclosures(root) {
    const scope = root || document.querySelector(".ms-lb-side-controls");
    if (!scope) return;
    scope.querySelectorAll(".ms-lb-widget").forEach((widget) => {
      if (widget.dataset.discloseBound === "1") return;
      const head = widget.querySelector(".ms-lb-widget-head");
      const body = widget.querySelector(".ms-lb-widget-body");
      if (!head || !body) return;
      widget.dataset.discloseBound = "1";
      let btn = head.querySelector(".ms-lb-widget-disclose");
      if (!btn) {
        btn = document.createElement("button");
        btn.type = "button";
        btn.className = "ms-lb-widget-disclose";
        btn.innerHTML =
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>';
        const toggle = head.querySelector(".ms-lb-widget-toggle");
        if (toggle) head.insertBefore(btn, toggle);
        else head.appendChild(btn);
      }
      if (body.id) btn.setAttribute("aria-controls", body.id);
      const open = widget.classList.contains("is-expanded");
      const title = head.querySelector("h3")?.textContent?.trim() || "section";
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      btn.setAttribute("aria-label", (open ? "Hide " : "Show ") + title + " details");
      head.addEventListener("click", (event) => {
        if (event.target.closest(".ms-lb-widget-toggle")) return;
        setLbWidgetOpen(widget, body, !widget.classList.contains("is-expanded"));
      });
    });
  }

  function setLbWidgetExpanded(widget, body, checkbox, expanded, { onChange } = {}) {
    if (checkbox) checkbox.checked = !!expanded;
    if (onChange) onChange(!!expanded);
    if (body && widget && !widget.classList.contains("is-expanded")) {
      body.setAttribute("aria-hidden", "true");
    }
  }

  function syncCustomDomainWidgetUi() {
    const cfg = readCustomDomainConfig();
    const domainWidgetInput = document.getElementById("lb-custom-domain");
    const domainWidgetHint = document.getElementById("lb-custom-domain-hint");
    const domainWidgetSummary = document.getElementById("lb-custom-domain-summary");
    const providerEl = document.getElementById("lb-custom-domain-provider");
    const isLive = !!liveSiteUrl();

    setCustomDomainExpanded(cfg.enabled, { animate: false });

    if (providerEl && cfg.provider) {
      providerEl.value = cfg.provider;
      syncDomainProviderSelectUi(cfg.provider);
    } else {
      syncDomainProviderSelectUi(providerEl?.value || "");
    }
    if (domainWidgetInput) domainWidgetInput.value = cfg.domain;
    if (domainWidgetSummary) {
      const providerLabel = DOMAIN_PROVIDERS[cfg.provider]?.label;
      domainWidgetSummary.textContent = cfg.domain
        ? cfg.verified
          ? cfg.domain + " · live"
          : cfg.domain + (providerLabel ? " · " + providerLabel : " · pending DNS")
        : "Connect your own domain";
    }
    if (domainWidgetHint) {
      domainWidgetHint.textContent = customDomainHintText(cfg, isLive);
      domainWidgetHint.classList.toggle("is-error", !!cfg.error);
      domainWidgetHint.classList.toggle("is-ok", !!(cfg.verified && cfg.domain));
    }
    renderCustomDomainDns(cfg);
  }

  function setCustomDomainExpanded(expanded, { animate = true } = {}) {
    setLbWidgetExpanded(
      document.getElementById("lb-custom-domain-widget"),
      document.getElementById("lb-custom-domain-body"),
      document.getElementById("lb-custom-domain-enabled"),
      expanded,
      {
        animate,
        onChange: (on) => {
          const domainWidgetSave = document.getElementById("lb-custom-domain-save");
          const isLive = !!liveSiteUrl();
          if (domainWidgetSave) domainWidgetSave.disabled = !isLive || !on;
        },
      }
    );
  }

  function readContactFormConfig() {
    const ctx = state.project?.business_context || {};
    const raw = ctx.contactForm && typeof ctx.contactForm === "object" ? ctx.contactForm : {};
    return {
      enabled: !!raw.enabled,
      mode: raw.mode === "custom" ? "custom" : "auto",
      notificationEmail: String(raw.notificationEmail || "").trim(),
      endpointUrl: String(raw.endpointUrl || "").trim(),
      endpointType: String(raw.endpointType || "").trim(),
    };
  }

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
      if (!chatId) return { type: "telegram", url: raw, needsChatId: true };
      return { type: "telegram", url: raw, chatId };
    }
    return { type: "webhook", url: raw };
  }

  function validateCustomContactEndpoint(endpointUrl) {
    const detected = detectContactEndpoint(endpointUrl);
    if (detected.type === "invalid") {
      return "Enter a valid HTTPS endpoint URL.";
    }
    if (detected.needsChatId) {
      return "Telegram links must include ?chat_id=YOUR_CHAT_ID in the URL.";
    }
    return "";
  }

  function syncContactFormWidgetUi() {
    const cfg = readContactFormConfig();
    const emailEl = document.getElementById("lb-contact-form-email");
    const endpointEl = document.getElementById("lb-contact-form-endpoint");
    const autoFields = document.getElementById("lb-contact-form-auto-fields");
    const customFields = document.getElementById("lb-contact-form-custom-fields");
    const testBtn = document.getElementById("lb-contact-form-test");

    setContactFormExpanded(cfg.enabled, { animate: false });

    if (emailEl) {
      emailEl.value = cfg.notificationEmail || String(state.profile?.email || "").trim();
    }
    if (endpointEl) endpointEl.value = cfg.endpointUrl;

    document.querySelectorAll("[data-form-mode]").forEach((btn) => {
      const on = btn.getAttribute("data-form-mode") === cfg.mode;
      btn.classList.toggle("is-active", on);
      btn.setAttribute("aria-pressed", on ? "true" : "false");
    });
    if (autoFields) autoFields.hidden = cfg.mode !== "auto";
    if (customFields) customFields.hidden = cfg.mode !== "custom";
    if (testBtn) {
      testBtn.hidden = !(
        cfg.enabled &&
        cfg.mode === "auto" &&
        !!String(cfg.notificationEmail || "").trim() &&
        !!state.projectId
      );
    }
  }

  function widgetAnnounce(msg, kind) {
    const text = String(msg || "").trim();
    if (!text) return;
    if (kind === "error") window.StudioToast?.error?.(text);
    else if (kind === "ok") window.StudioToast?.success?.(text);
    else window.StudioToast?.info?.(text);
  }

  function clearWidgetHint(el) {
    if (!el) return;
    el.textContent = "";
    el.classList.remove("is-error", "is-ok");
  }

  function setContactFormFeedback(msg, kind) {
    clearWidgetHint(document.getElementById("lb-contact-form-hint"));
    widgetAnnounce(msg, kind);
  }

  function setContactFormExpanded(expanded, { animate = true } = {}) {
    setLbWidgetExpanded(
      document.getElementById("lb-contact-form-widget"),
      document.getElementById("lb-contact-form-body"),
      document.getElementById("lb-contact-form-enabled"),
      expanded,
      { animate }
    );
  }

  function setContactFormMode(mode) {
    const next = mode === "custom" ? "custom" : "auto";
    document.querySelectorAll("[data-form-mode]").forEach((btn) => {
      const on = btn.getAttribute("data-form-mode") === next;
      btn.classList.toggle("is-active", on);
      btn.setAttribute("aria-pressed", on ? "true" : "false");
    });
    const autoFields = document.getElementById("lb-contact-form-auto-fields");
    const customFields = document.getElementById("lb-contact-form-custom-fields");
    if (autoFields) autoFields.hidden = next !== "auto";
    if (customFields) customFields.hidden = next !== "custom";
    const testBtn = document.getElementById("lb-contact-form-test");
    const cfg = readContactFormConfig();
    if (testBtn) {
      testBtn.hidden = !(
        next === "auto" &&
        cfg.enabled &&
        !!String(document.getElementById("lb-contact-form-email")?.value || cfg.notificationEmail || "").trim() &&
        !!state.projectId
      );
    }
  }

  async function saveContactFormFromSettings() {
    setSiteSettingsError("");
    setSiteSettingsStatus("");
    setContactFormFeedback("");
    const saveBtn = document.getElementById("lb-contact-form-save");
    const enabled = !!document.getElementById("lb-contact-form-enabled")?.checked;
    const modeBtn = document.querySelector("[data-form-mode].is-active");
    const mode = modeBtn?.getAttribute("data-form-mode") === "custom" ? "custom" : "auto";
    const notificationEmail = sanitizeClientText(
      document.getElementById("lb-contact-form-email")?.value || "",
      120
    );
    const endpointUrl = sanitizeClientText(
      document.getElementById("lb-contact-form-endpoint")?.value || "",
      500
    );

    if (enabled && mode === "auto") {
      if (!notificationEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(notificationEmail)) {
        setContactFormFeedback("Enter a valid notification email.", "error");
        setSiteSettingsError("Enter a valid notification email.");
        return;
      }
    }
    if (enabled && mode === "custom") {
      const endpointError = validateCustomContactEndpoint(endpointUrl);
      if (endpointError) {
        setContactFormFeedback(endpointError, "error");
        setSiteSettingsError(endpointError);
        return;
      }
    }

    const detected =
      mode === "custom" ? detectContactEndpoint(endpointUrl) : { type: "auto", url: "" };

    const ctx = {
      ...(state.project?.business_context || {}),
      contactForm: {
        enabled,
        mode,
        notificationEmail: mode === "auto" ? notificationEmail : "",
        endpointUrl: mode === "custom" ? endpointUrl : "",
        endpointType: mode === "custom" ? detected.type : "",
      },
    };

    if (!state.projectId) {
      state.project = { ...(state.project || {}), business_context: ctx };
      syncContactFormWidgetUi();
      syncWatermarkWidgetUi();
      setContactFormFeedback("Saved locally. Publish to activate on the live site.", "ok");
      return;
    }

    try {
      if (saveBtn) {
        saveBtn.disabled = true;
        saveBtn.textContent = "Saving...";
      }
      await persistProjectPatch({ business_context: ctx });
      syncContactFormWidgetUi();
      syncWatermarkWidgetUi();
      syncPublishLiveUi();
      syncSiteSettingsUi();
      if (state.html && state.mode === "preview") {
        writePreviewDocument(state.html);
      }

      const live = liveSiteUrl();
      if (live && enabled) {
        setContactFormFeedback("");
        if (saveBtn) saveBtn.textContent = "Updating live site...";
        await publish();
        setContactFormFeedback("Contact form is live", "ok");
      } else if (live && !enabled) {
        setContactFormFeedback("Contact form saved - click Update to apply", "ok");
      } else {
        setContactFormFeedback("Contact form saved. Publish to activate.", "ok");
      }
    } catch (e) {
      setContactFormFeedback(e.message || "Could not save contact form settings", "error");
      setSiteSettingsError(e.message || "Could not save contact form settings");
    } finally {
      if (saveBtn) {
        saveBtn.disabled = false;
        saveBtn.textContent = "Save & apply";
      }
    }
  }

  async function sendContactFormTestEmail() {
    const cfg = readContactFormConfig();
    const email =
      String(document.getElementById("lb-contact-form-email")?.value || cfg.notificationEmail || "").trim();
    const testBtn = document.getElementById("lb-contact-form-test");
    if (!state.projectId) {
      setContactFormFeedback("Generate and publish a site first.", "error");
      return;
    }
    if (!cfg.enabled || cfg.mode !== "auto") {
      setContactFormFeedback("Turn on Auto mode and save first.", "error");
      return;
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setContactFormFeedback("Enter a valid notification email first.", "error");
      return;
    }
    try {
      if (testBtn) {
        testBtn.disabled = true;
        testBtn.textContent = "Sending...";
      }
      setContactFormFeedback("");
      // Ensure latest email is persisted before the public submit reads it.
      if (email !== cfg.notificationEmail) {
        await persistProjectPatch({
          business_context: {
            ...(state.project?.business_context || {}),
            contactForm: { ...cfg, enabled: true, mode: "auto", notificationEmail: email },
          },
        });
      }
      const base = workerUrl();
      const res = await fetch(base + "/contact-submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          projectId: state.projectId,
          name: "Moonrise test",
          phone: "",
          message: "This is a test message from Moonrise Studio. If you got this, the contact form email is working.",
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Test email failed");
      setContactFormFeedback("Test email sent to " + email, "ok");
    } catch (e) {
      setContactFormFeedback(e.message || "Could not send test email", "error");
    } finally {
      if (testBtn) {
        testBtn.disabled = false;
        testBtn.textContent = "Send test email";
      }
    }
  }

  function injectSiteFeaturesPreviewHtml(html) {
    const api = window.MoonriseSiteFeatures;
    if (!api) return html;
    return api.applyToHtml(html, api.readConfig(state.project?.business_context));
  }

  function mountSiteFeatureWidgets() {
    const api = window.MoonriseSiteFeatures;
    const price = document.querySelector(".ms-lb-side-controls > .ms-lb-price");
    if (!api || !price || document.getElementById("lb-feature-booking")) return;
    document.getElementById("lb-booking-system-widget")?.remove();
    price.insertAdjacentHTML("beforebegin", api.editorMarkup());
    bindLbWidgetDisclosures();
    api.FEATURES.forEach((feature) => {
      const widget = document.getElementById("lb-feature-" + feature.id);
      document.getElementById("lb-feature-" + feature.id + "-enabled")?.addEventListener("change", (e) => {
        setLbWidgetExpanded(
          widget,
          document.getElementById("lb-feature-" + feature.id + "-body"),
          e.target,
          !!e.target.checked
        );
        void saveSiteFeature(feature.id, { validate: false });
      });
      widget?.querySelectorAll("[data-provider-toggle]").forEach((box) => {
        box.addEventListener("change", () => {
          const field = widget.querySelector(
            '[data-provider-field="' + box.getAttribute("data-provider-toggle") + '"]'
          );
          if (field) field.hidden = !box.checked;
        });
      });
      document.getElementById("lb-feature-" + feature.id + "-save")?.addEventListener("click", () => {
        void saveSiteFeature(feature.id, { validate: true });
      });
    });
  }

  function setSiteFeatureHint(id, msg, kind) {
    clearWidgetHint(document.getElementById("lb-feature-" + id + "-hint"));
    widgetAnnounce(msg, kind);
  }

  function readAllSiteFeaturesFromDom() {
    const api = window.MoonriseSiteFeatures;
    const current = api.readConfig(state.project?.business_context);
    const siteFeatures = { ...current };
    api.FEATURES.forEach((feature) => {
      if (!document.getElementById("lb-feature-" + feature.id + "-enabled")) return;
      siteFeatures[feature.id] = readSiteFeatureFromDom(feature);
    });
    return siteFeatures;
  }

  function readSiteFeatureFromDom(feature) {
    const api = window.MoonriseSiteFeatures;
    const providers = {};
    feature.providers.forEach((item) => {
      providers[item.id] = {
        on: !!document.getElementById("lb-feature-" + feature.id + "-provider-" + item.id)?.checked,
        value:
          document.getElementById("lb-feature-" + feature.id + "-provider-" + item.id + "-value")?.value || "",
      };
    });
    return api.normalizeFeature(feature, {
      enabled: !!document.getElementById("lb-feature-" + feature.id + "-enabled")?.checked,
      note: document.getElementById("lb-feature-" + feature.id + "-note")?.value || "",
      providers,
      source: "user",
    });
  }

  function syncSiteFeatureWidgets() {
    const api = window.MoonriseSiteFeatures;
    if (!api || !document.querySelector(".ms-lb-side-controls")) return;
    mountSiteFeatureWidgets();
    const config = api.readConfig(state.project?.business_context);
    api.FEATURES.forEach((feature) => {
      const values = config[feature.id];
      setLbWidgetExpanded(
        document.getElementById("lb-feature-" + feature.id),
        document.getElementById("lb-feature-" + feature.id + "-body"),
        document.getElementById("lb-feature-" + feature.id + "-enabled"),
        values.enabled,
        { animate: false }
      );
      feature.providers.forEach((item) => {
        const row = values.providers[item.id] || { on: false, value: "" };
        const box = document.getElementById("lb-feature-" + feature.id + "-provider-" + item.id);
        const input = document.getElementById("lb-feature-" + feature.id + "-provider-" + item.id + "-value");
        const field = document
          .getElementById("lb-feature-" + feature.id)
          ?.querySelector('[data-provider-field="' + item.id + '"]');
        if (box && document.activeElement !== box) box.checked = !!row.on;
        if (field) field.hidden = !(box ? box.checked : row.on);
        if (input && document.activeElement !== input && input.value !== row.value) input.value = row.value;
      });
      const note = document.getElementById("lb-feature-" + feature.id + "-note");
      if (note && document.activeElement !== note && note.value !== (values.note || "")) note.value = values.note || "";
      const summary = document.getElementById("lb-feature-" + feature.id + "-summary");
      if (summary) {
        const active = feature.providers.filter((item) => values.providers[item.id] && values.providers[item.id].on);
        summary.textContent = values.enabled
          ? active.length
            ? "On · " + active.map((item) => item.label).join(", ")
            : "On · pick a service"
          : feature.summary;
      }
    });
  }

  let siteFeatureSeed = null;

  async function ensureDetectedSiteFeatures() {
    const api = window.MoonriseSiteFeatures;
    if (!api || !state.projectId || typeof api.detectAndSeed !== "function") return;
    if (siteFeatureSeed) return siteFeatureSeed;
    siteFeatureSeed = (async () => {
      const current = api.readConfig(state.project?.business_context);
      const seeded = api.detectAndSeed(current, {
        html: state.html || state.project?.html || "",
        businessContext: state.project?.business_context || {},
      });
      if (!seeded.changed) return;
      const ctx = {
        ...(state.project?.business_context || {}),
        siteFeatures: seeded.config,
      };
      state.project = { ...(state.project || {}), business_context: ctx };
      if (state.html && state.mode !== "edit" && state.mode !== "code") {
        writePreviewDocument(state.html);
      }
      syncSiteFeatureWidgets();
      await persistProjectPatch({ business_context: ctx });
      syncSiteFeatureWidgets();
      syncPublishLiveUi();
      if (liveSiteUrl()) await publishLiveUpdate();
    })().finally(() => {
      siteFeatureSeed = null;
    });
    return siteFeatureSeed;
  }

  let siteFeatureWrite = Promise.resolve();

  function saveSiteFeature(id, opts) {
    const run = siteFeatureWrite.then(() => saveSiteFeatureNow(id, opts));
    siteFeatureWrite = run.catch(() => {});
    return run;
  }

  async function saveSiteFeatureNow(id, { validate = true } = {}) {
    const api = window.MoonriseSiteFeatures;
    const feature = api?.featureById(id);
    if (!feature) return;
    setSiteFeatureHint(id, "");
    const values = readSiteFeatureFromDom(feature);
    if (validate) {
      const error = api.validateFeature(feature, values);
      if (error) {
        setSiteFeatureHint(id, error, "error");
        return;
      }
    }
    const siteFeatures = readAllSiteFeaturesFromDom();
    const previous = api.readConfig(state.project?.business_context);
    const changed = JSON.stringify(previous[id] || null) !== JSON.stringify(values);
    const ctx = {
      ...(state.project?.business_context || {}),
      siteFeatures,
    };
    state.project = { ...(state.project || {}), business_context: ctx };
    const summary = document.getElementById("lb-feature-" + id + "-summary");
    if (summary) {
      const active = feature.providers.filter((item) => values.providers[item.id] && values.providers[item.id].on);
      summary.textContent = values.enabled
        ? active.length
          ? "On · " + active.map((item) => item.label).join(", ")
          : "On · pick a service"
        : feature.summary;
    }
    if (state.html && state.mode !== "edit" && state.mode !== "code") {
      writePreviewDocument(state.html);
    }
    syncPublishLiveUi();

    if (!state.projectId) {
      setSiteFeatureHint(id, feature.title + " saved in preview. Publish when ready.", "ok");
      return;
    }

    const saveBtn = document.getElementById("lb-feature-" + id + "-save");
    try {
      if (saveBtn && validate) {
        saveBtn.disabled = true;
        saveBtn.textContent = "Saving...";
      }
      await persistProjectPatch({ business_context: ctx }, { reload: false });
      if (!validate) return;
      syncPublishLiveUi();
      if (liveSiteUrl() && (changed || hasUnpublishedChanges())) {
        setSiteFeatureHint(id, "");
        if (saveBtn) saveBtn.textContent = "Updating live site...";
        const published = await publishLiveUpdate();
        if (!published) {
          setSiteFeatureHint(
            id,
            "Saved in preview. Agree to the payment policy, then click Update.",
            "error"
          );
          return;
        }
        setSiteFeatureHint(
          id,
          values.enabled ? feature.title + " is live" : feature.title + " removed from the live site",
          "ok"
        );
      } else if (liveSiteUrl()) {
        setSiteFeatureHint(
          id,
          values.enabled ? feature.title + " is already live" : feature.title + " is already off",
          "ok"
        );
      } else {
        setSiteFeatureHint(id, feature.title + " saved. Publish when ready.", "ok");
      }
    } catch (e) {
      setSiteFeatureHint(id, e.message || "Could not save", "error");
    } finally {
      if (saveBtn) {
        saveBtn.disabled = false;
        saveBtn.textContent = "Save & apply";
      }
    }
  }

  function bindContactFormWidget() {
    document.getElementById("lb-contact-form-enabled")?.addEventListener("change", (e) => {
      setContactFormExpanded(!!e.target.checked);
    });
    document.querySelectorAll("[data-form-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        setContactFormMode(btn.getAttribute("data-form-mode"));
      });
    });
    document.getElementById("lb-contact-form-save")?.addEventListener("click", () => {
      void saveContactFormFromSettings();
    });
    document.getElementById("lb-contact-form-test")?.addEventListener("click", () => {
      void sendContactFormTestEmail();
    });
  }

  function readDiscoveryConfig() {
    const ctx = state.project?.business_context || {};
    const raw = ctx.discovery && typeof ctx.discovery === "object" ? ctx.discovery : {};
    return {
      enabled: raw.enabled !== false,
    };
  }

  function setDiscoveryFeedback(msg, kind) {
    clearWidgetHint(document.getElementById("lb-discovery-feedback"));
    widgetAnnounce(msg, kind);
  }

  function setDiscoveryExpanded(expanded, { animate = true } = {}) {
    setLbWidgetExpanded(
      document.getElementById("lb-discovery-widget"),
      document.getElementById("lb-discovery-body"),
      document.getElementById("lb-discovery-enabled"),
      expanded,
      { animate }
    );
  }

  function syncDiscoveryWidgetUi() {
    const cfg = readDiscoveryConfig();
    const summary = document.getElementById("lb-discovery-summary");
    setDiscoveryExpanded(cfg.enabled, { animate: false });
    if (summary) {
      summary.textContent = cfg.enabled
        ? "SEO, GEO, and AI exposure"
        : "Hidden from search and AI";
    }
  }

  function clearDiscoveryScanResults() {
    const root = document.getElementById("lb-discovery-scan-results");
    if (!root) return;
    root.innerHTML = "";
    root.hidden = true;
    root._discoveryChecks = null;
  }

  function discoveryScanShortLabel(check) {
    const id = String(check?.id || "");
    const shorts = {
      reachable: "Reachable",
      indexable: "Index",
      description: "Meta",
      open_graph: "OG",
      twitter: "Twitter",
      geo: "GEO",
      json_ld: "JSON-LD",
      canonical: "Canonical",
      robots_txt: "robots",
      sitemap: "sitemap",
      llms: "llms.txt",
    };
    if (shorts[id]) return shorts[id];
    const label = String(check?.label || id || "Check");
    return label.length > 12 ? label.slice(0, 11) + "…" : label;
  }

  function setDiscoveryScanStage(index) {
    const root = document.getElementById("lb-discovery-scan-results");
    if (!root) return;
    const checks = Array.isArray(root._discoveryChecks) ? root._discoveryChecks : [];
    if (!checks.length) return;
    const i = Math.max(0, Math.min(checks.length - 1, Number(index) || 0));
    const check = checks[i] || {};
    const pass = !!check.pass;
    const label = escapeHtmlText(check.label || check.id || "Check");
    const detail = escapeHtmlText(String(check.detail || "").slice(0, 160));
    root.querySelectorAll(".ms-lb-discovery-scan-stage").forEach((el, idx) => {
      el.classList.toggle("is-active", idx === i);
      el.setAttribute("aria-pressed", idx === i ? "true" : "false");
    });
    const detailEl = root.querySelector(".ms-lb-discovery-scan-detail");
    if (detailEl) {
      detailEl.className =
        "ms-lb-discovery-scan-detail" + (pass ? " is-pass" : " is-fail");
      detailEl.innerHTML =
        '<span class="ms-lb-discovery-scan-detail-mark" aria-hidden="true">' +
        (pass ? "✓" : "×") +
        '</span><span class="ms-lb-discovery-scan-detail-copy"><strong>' +
        label +
        "</strong>" +
        (detail ? '<span class="ms-muted">' + detail + "</span>" : "") +
        "</span>";
    }
  }

  function renderDiscoveryScanResults(report) {
    const root = document.getElementById("lb-discovery-scan-results");
    if (!root) return;
    const checks = Array.isArray(report?.checks) ? report.checks : [];
    if (!checks.length) {
      root.innerHTML = "";
      root.hidden = true;
      root._discoveryChecks = null;
      return;
    }
    root._discoveryChecks = checks;
    const passed = checks.filter((c) => !!c.pass).length;
    const total = checks.length;
    const failAt = checks.findIndex((c) => !c.pass);
    const active = failAt >= 0 ? failAt : 0;
    root.hidden = false;
    root.innerHTML =
      '<div class="ms-lb-discovery-scan-bar">' +
      '<div class="ms-lb-discovery-scan-track" role="group" aria-label="Discovery scan stages, ' +
      passed +
      " of " +
      total +
      ' passed">' +
      checks
        .map((check, idx) => {
          const pass = !!check.pass;
          const short = escapeHtmlText(discoveryScanShortLabel(check));
          const full = escapeHtmlText(check.label || check.id || "Check");
          const tip = escapeHtmlText(
            (check.label || check.id || "Check") +
              (check.detail ? " — " + String(check.detail).slice(0, 120) : "")
          );
          return (
            '<button type="button" class="ms-lb-discovery-scan-stage' +
            (pass ? " is-pass" : " is-fail") +
            (idx === active ? " is-active" : "") +
            '" data-stage="' +
            idx +
            '" title="' +
            tip +
            '" aria-label="' +
            full +
            (pass ? ", passed" : ", failed") +
            '" aria-pressed="' +
            (idx === active ? "true" : "false") +
            '"><span class="ms-lb-discovery-scan-stage-fill" aria-hidden="true"></span><span class="ms-lb-discovery-scan-stage-label">' +
            short +
            "</span></button>"
          );
        })
        .join("") +
      '</div><span class="ms-lb-discovery-scan-score" aria-hidden="true">' +
      passed +
      "/" +
      total +
      "</span></div>" +
      '<div class="ms-lb-discovery-scan-detail" aria-live="polite"></div>';
    root.querySelectorAll(".ms-lb-discovery-scan-stage").forEach((btn) => {
      btn.addEventListener("click", () => setDiscoveryScanStage(btn.dataset.stage));
      btn.addEventListener("mouseenter", () => setDiscoveryScanStage(btn.dataset.stage));
      btn.addEventListener("focus", () => setDiscoveryScanStage(btn.dataset.stage));
    });
    setDiscoveryScanStage(active);
  }

  async function saveDiscoveryFromSettings() {
    setDiscoveryFeedback("");
    clearDiscoveryScanResults();
    const saveBtn = document.getElementById("lb-discovery-save");
    const enabled = !!document.getElementById("lb-discovery-enabled")?.checked;
    const ctx = {
      ...(state.project?.business_context || {}),
      discovery: { enabled },
    };

    if (!state.projectId) {
      state.project = { ...(state.project || {}), business_context: ctx };
      syncDiscoveryWidgetUi();
      setDiscoveryFeedback(
        enabled
          ? "Discovery saved. Publish to expose the site."
          : "Discovery saved. Publish to keep the site hidden.",
        "ok"
      );
      return;
    }

    try {
      if (saveBtn) {
        saveBtn.disabled = true;
        saveBtn.textContent = "Saving...";
      }
      await persistProjectPatch({ business_context: ctx });
      syncDiscoveryWidgetUi();
      syncPublishLiveUi();
      syncSiteSettingsUi();

      const live = liveSiteUrl();
      if (live) {
        setDiscoveryFeedback("");
        if (saveBtn) saveBtn.textContent = "Updating live site...";
        await publish();
        setDiscoveryFeedback(enabled ? "Discovery is live" : "Discovery turned off", "ok");
      } else {
        setDiscoveryFeedback(
          enabled
            ? "Discovery saved. Publish to expose the site."
            : "Discovery saved. Publish to keep the site hidden.",
          "ok"
        );
      }
    } catch (e) {
      setDiscoveryFeedback(e.message || "Could not save discovery settings", "error");
    } finally {
      if (saveBtn) {
        saveBtn.disabled = false;
        saveBtn.textContent = "Save & apply";
      }
    }
  }

  async function runDiscoveryScan() {
    const scanBtn = document.getElementById("lb-discovery-scan");
    clearDiscoveryScanResults();
    setDiscoveryFeedback("");
    if (!state.projectId) {
      setDiscoveryFeedback("Generate and publish a site first.");
      return;
    }
    if (!liveSiteUrl()) {
      setDiscoveryFeedback("Publish the site first so there is a live URL to scan.");
      return;
    }
    try {
      if (scanBtn) {
        scanBtn.disabled = true;
        scanBtn.textContent = "Scanning...";
      }
      setDiscoveryFeedback("");
      const data = await workerPost("/discovery-scan", { projectId: state.projectId });
      if (data?.error && !(Array.isArray(data.checks) && data.checks.length)) {
        setDiscoveryFeedback(data.error);
        return;
      }
      renderDiscoveryScanResults(data);
      const passed = Number(data?.passed || 0);
      const total = Number(data?.total || 0);
      if (data?.ok) {
        setDiscoveryFeedback(
          "Scan complete: " + passed + "/" + total + " exposure checks passed.",
          "ok"
        );
      } else {
        setDiscoveryFeedback(
          "Scan complete: " +
            passed +
            "/" +
            total +
            " exposure checks passed. Turn Discovery on and Update to expose the site.",
          passed > 0 ? undefined : "error"
        );
      }
    } catch (e) {
      setDiscoveryFeedback(e.message || "Could not scan the live site", "error");
    } finally {
      if (scanBtn) {
        scanBtn.disabled = false;
        scanBtn.textContent = "Scan live site";
      }
    }
  }

  function bindDiscoveryWidget() {
    document.getElementById("lb-discovery-enabled")?.addEventListener("change", (e) => {
      setDiscoveryExpanded(!!e.target.checked);
      const summary = document.getElementById("lb-discovery-summary");
      if (summary) {
        summary.textContent = e.target.checked
          ? "SEO, GEO, and AI exposure"
          : "Hidden from search and AI";
      }
    });
    document.getElementById("lb-discovery-save")?.addEventListener("click", () => {
      void saveDiscoveryFromSettings();
    });
    document.getElementById("lb-discovery-scan")?.addEventListener("click", () => {
      void runDiscoveryScan();
    });
  }

  const LOGO_HISTORY_MAX = 8;

  function readLogoConfig() {
    const ctx = state.project?.business_context || {};
    const raw = ctx.logo && typeof ctx.logo === "object" ? ctx.logo : {};
    const url = String(raw.url || "").trim();
    return {
      enabled: raw.enabled !== false && !!url,
      url,
      source: raw.source === "generated" ? "generated" : raw.source === "upload" ? "upload" : "",
      updatedAt: String(raw.updatedAt || "").trim(),
    };
  }

  function normalizeLogoHistoryEntry(entry) {
    if (!entry || typeof entry !== "object") return null;
    const url = String(entry.url || "").trim();
    if (!url || !/^https?:\/\//i.test(url)) return null;
    return {
      url,
      source: entry.source === "generated" ? "generated" : entry.source === "upload" ? "upload" : "",
      updatedAt: String(entry.updatedAt || "").trim(),
    };
  }

  function readLogoHistory() {
    const ctx = state.project?.business_context || {};
    const raw = Array.isArray(ctx.logoHistory) ? ctx.logoHistory : [];
    const seen = new Set();
    const out = [];
    for (const item of raw) {
      const entry = normalizeLogoHistoryEntry(item);
      if (!entry || seen.has(entry.url)) continue;
      seen.add(entry.url);
      out.push(entry);
      if (out.length >= LOGO_HISTORY_MAX) break;
    }
    return out;
  }

  function buildLogoHistory(nextEntries, { currentUrl = "", excludeUrl = "" } = {}) {
    const seen = new Set();
    const skip = new Set(
      [String(currentUrl || "").trim(), String(excludeUrl || "").trim()].filter(Boolean)
    );
    const out = [];
    for (const item of nextEntries || []) {
      const entry = normalizeLogoHistoryEntry(item);
      if (!entry || skip.has(entry.url) || seen.has(entry.url)) continue;
      seen.add(entry.url);
      out.push(entry);
      if (out.length >= LOGO_HISTORY_MAX) break;
    }
    return out;
  }

  function rememberLogoInHistory(previousLogo, { excludeUrl = "" } = {}) {
    const prev = normalizeLogoHistoryEntry(previousLogo);
    if (!prev) return readLogoHistory();
    return buildLogoHistory([prev, ...readLogoHistory()], {
      currentUrl: excludeUrl,
      excludeUrl,
    });
  }

  function detectFaviconFromHtml(html) {
    const m = String(html || "").match(
      /<link\b[^>]*rel=["'](?:shortcut\s+)?icon["'][^>]*href=["']([^"']+)["'][^>]*>/i
    );
    return m ? String(m[1] || "").trim() : "";
  }

  function setLogoFeedback(msg, kind) {
    clearWidgetHint(document.getElementById("lb-logo-feedback"));
    widgetAnnounce(msg, kind);
  }

  function setLogoExpanded(expanded, { animate = true } = {}) {
    setLbWidgetExpanded(
      document.getElementById("lb-logo-widget"),
      document.getElementById("lb-logo-body"),
      document.getElementById("lb-logo-enabled"),
      expanded,
      { animate }
    );
  }

  function syncLogoPreview(url) {
    const preview = document.getElementById("lb-logo-preview");
    if (!preview) return;
    const next = String(url || "").trim();
    if (next) {
      preview.src = next;
      preview.alt = "Business logo";
      preview.classList.remove("is-empty");
    } else {
      preview.removeAttribute("src");
      preview.alt = "";
      preview.classList.add("is-empty");
    }
  }

  function renderLogoHistory() {
    const wrap = document.getElementById("lb-logo-history");
    const row = document.getElementById("lb-logo-history-row");
    if (!wrap || !row) return;
    const cfg = readLogoConfig();
    const history = readLogoHistory();
    const items = [];
    if (cfg.url) {
      items.push({
        url: cfg.url,
        source: cfg.source || "",
        updatedAt: cfg.updatedAt || "",
        current: true,
      });
    }
    history.forEach((entry) => {
      if (cfg.url && entry.url === cfg.url) return;
      items.push({ ...entry, current: false });
    });
    if (!items.length) {
      row.innerHTML = "";
      wrap.hidden = true;
      return;
    }
    wrap.hidden = false;
    row.innerHTML = items
      .map((item, index) => {
        const safeUrl = String(item.url || "")
          .replace(/&/g, "&amp;")
          .replace(/"/g, "&quot;")
          .replace(/</g, "&lt;");
        const label = item.current
          ? "Current logo"
          : item.source === "generated"
            ? "Previous generated logo"
            : item.source === "upload"
              ? "Previous uploaded logo"
              : "Previous logo";
        return (
          '<button type="button" class="ms-lb-logo-history-item' +
          (item.current ? " is-current" : "") +
          '" role="listitem" data-logo-history-url="' +
          safeUrl +
          '" data-logo-history-source="' +
          String(item.source || "").replace(/"/g, "") +
          '" data-logo-history-index="' +
          index +
          '" title="' +
          label +
          '" aria-label="' +
          label +
          '"' +
          (item.current ? " disabled" : "") +
          '><img src="' +
          safeUrl +
          '" alt="" width="44" height="44" loading="lazy" decoding="async"></button>'
        );
      })
      .join("");
  }

  function syncLogoWidgetUi() {
    const cfg = readLogoConfig();
    let url = cfg.url;
    if (!url) url = detectFaviconFromHtml(state.html || "");
    const enabled = !!(cfg.url && cfg.enabled);
    setLogoExpanded(enabled, { animate: false });
    syncLogoPreview(url);
    const summary = document.getElementById("lb-logo-summary");
    if (summary) {
      summary.textContent = enabled
        ? "Applied on site"
        : cfg.url
          ? "Saved — toggle to apply"
          : "Business mark and browser icon";
    }
    const removeBtn = document.getElementById("lb-logo-remove");
    const createBtn = document.getElementById("lb-logo-create-new");
    if (removeBtn) removeBtn.hidden = !cfg.url && !url;
    if (createBtn) createBtn.hidden = !cfg.url && !url;
    renderLogoHistory();
  }

  function upsertLogoHeadLink(doc, rel, href) {
    if (!doc?.head) return;
    const links = Array.from(doc.head.querySelectorAll('link[rel]'));
    const match = links.find((el) => {
      const r = String(el.getAttribute("rel") || "")
        .toLowerCase()
        .replace(/\s+/g, " ")
        .trim();
      return r === String(rel).toLowerCase();
    });
    const link = match || doc.createElement("link");
    link.setAttribute("rel", rel);
    link.setAttribute("href", href);
    link.setAttribute("data-moonrise-logo", "1");
    if (!match) doc.head.appendChild(link);
  }

  function upsertLogoHeadMeta(doc, key, content, attr) {
    if (!doc?.head) return;
    const sel = `meta[${attr}="${key}"]`;
    let meta = doc.head.querySelector(sel);
    if (!meta) {
      meta = doc.createElement("meta");
      meta.setAttribute(attr, key);
      doc.head.appendChild(meta);
    }
    meta.setAttribute("content", content);
    meta.setAttribute("data-moonrise-logo", "1");
  }

  function looksLikeLogoImg(img) {
    if (!img) return false;
    const mark = img.getAttribute("data-moonrise-logo");
    if (mark === "1" || mark === "apply" || mark === "inject") return true;
    const blob = [
      img.getAttribute("alt") || "",
      img.getAttribute("class") || "",
      img.id || "",
      img.getAttribute("src") || "",
    ]
      .join(" ")
      .toLowerCase();
    return /\blogo\b|\bbrand\b|\bmark\b|favicon|apple-touch/i.test(blob);
  }

  function applyLogoImagesInDoc(doc, url, businessName) {
    const alt = String(businessName || "Logo").trim() || "Logo";
    const existing = Array.from(doc.querySelectorAll("img")).filter(looksLikeLogoImg);
    if (existing.length) {
      existing.forEach((img) => {
        if (!img.getAttribute("data-moonrise-logo-prev")) {
          img.setAttribute("data-moonrise-logo-prev", img.getAttribute("src") || "");
        }
        img.setAttribute("src", url);
        img.setAttribute("data-moonrise-logo", "apply");
        if (!String(img.getAttribute("alt") || "").trim()) img.setAttribute("alt", alt);
      });
      return;
    }
    const brand =
      doc.querySelector("header a, nav a, .logo a, .brand a, [class*='logo'] a, [class*='brand'] a") ||
      doc.querySelector("header .logo, nav .logo, header .brand, nav .brand, [class*='site-logo']");
    if (!brand) return;
    const img = doc.createElement("img");
    img.setAttribute("src", url);
    img.setAttribute("alt", alt);
    img.setAttribute("data-moonrise-logo", "inject");
    img.setAttribute("width", "40");
    img.setAttribute("height", "40");
    img.style.maxHeight = "40px";
    img.style.width = "auto";
    img.style.height = "auto";
    brand.insertBefore(img, brand.firstChild);
  }

  function applyLogoToHtml(html, url, businessName) {
    const src = String(url || "").trim();
    if (!src) return String(html || "");
    const parser = new DOMParser();
    const doc = parser.parseFromString(String(html || ""), "text/html");
    if (!doc?.documentElement) return String(html || "");
    upsertLogoHeadLink(doc, "icon", src);
    upsertLogoHeadLink(doc, "shortcut icon", src);
    upsertLogoHeadLink(doc, "apple-touch-icon", src);
    upsertLogoHeadMeta(doc, "og:image", src, "property");
    upsertLogoHeadMeta(doc, "og:image:alt", String(businessName || "Logo").trim() || "Logo", "property");
    upsertLogoHeadMeta(doc, "twitter:image", src, "name");
    upsertLogoHeadMeta(doc, "twitter:image:alt", String(businessName || "Logo").trim() || "Logo", "name");
    applyLogoImagesInDoc(doc, src, businessName);
    return "<!DOCTYPE html>\n" + doc.documentElement.outerHTML;
  }

  function removeLogoFromHtml(html) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(String(html || ""), "text/html");
    if (!doc?.documentElement) return String(html || "");
    doc.querySelectorAll("[data-moonrise-logo]").forEach((el) => {
      if (el.tagName === "IMG") {
        const mode = el.getAttribute("data-moonrise-logo");
        if (mode === "inject") {
          el.remove();
          return;
        }
        const prev = String(el.getAttribute("data-moonrise-logo-prev") || "").trim();
        // Never leave an empty/broken src beside the wordmark.
        if (prev && /^(https?:|data:)/i.test(prev)) {
          el.setAttribute("src", prev);
          el.removeAttribute("data-moonrise-logo");
          el.removeAttribute("data-moonrise-logo-prev");
          return;
        }
        el.remove();
        return;
      }
      el.remove();
    });
    // Sweep any leftover empty logo-looking imgs (toggle off / bad restore).
    doc.querySelectorAll("img").forEach((img) => {
      const src = String(img.getAttribute("src") || "").trim();
      if (src && src !== "#" && !/^javascript:/i.test(src)) return;
      if (!looksLikeLogoImg(img)) return;
      img.remove();
    });
    return "<!DOCTYPE html>\n" + doc.documentElement.outerHTML;
  }

  async function persistLogoContext(logo, html, { logoHistory } = {}) {
    const ctx = {
      ...(state.project?.business_context || {}),
      logo,
    };
    if (Array.isArray(logoHistory)) ctx.logoHistory = logoHistory;
    state.project = { ...(state.project || {}), business_context: ctx };
    if (html != null) state.html = html;
    if (!state.projectId) return;
    const patch = { business_context: ctx };
    if (html != null) patch.html = html;
    await persistProjectPatch(patch, { reload: false });
    if (state.project) {
      state.project.business_context = ctx;
      if (html != null) state.project.html = html;
    }
  }

  async function applyLogoToSite(url, { source, enabled = true, publishLive = true } = {}) {
    const nextUrl = String(url || "").trim();
    if (!nextUrl) throw new Error("Logo URL is missing.");
    if (!state.html) throw new Error("Generate a site before applying a logo.");
    const previous = readLogoConfig();
    const name =
      String(state.project?.business_context?.businessName || state.project?.business_name || "").trim() ||
      "Logo";
    const html = applyLogoToHtml(state.html, nextUrl, name);
    const logo = {
      enabled: !!enabled,
      url: nextUrl,
      source: source === "generated" ? "generated" : source === "upload" ? "upload" : source || "upload",
      updatedAt: new Date().toISOString(),
    };
    const logoHistory = rememberLogoInHistory(previous, { excludeUrl: nextUrl });
    await persistLogoContext(logo, html, { logoHistory });
    writePreviewDocument(html);
    scheduleEditAutosave();
    setPublishEnabled();
    syncLogoWidgetUi();
    if (publishLive && liveSiteUrl()) {
      setLogoFeedback("");
      await publish();
    }
    setLogoFeedback("Logo applied", "ok");
  }

  async function restoreLogoFromHistory(url, source) {
    const nextUrl = String(url || "").trim();
    if (!nextUrl) return;
    const cfg = readLogoConfig();
    if (cfg.url && cfg.url === nextUrl) {
      setLogoFeedback("That logo is already current.", "ok");
      return;
    }
    setLogoFeedback("");
    const enabledEl = document.getElementById("lb-logo-enabled");
    if (enabledEl) enabledEl.checked = true;
    await applyLogoToSite(nextUrl, {
      source: source === "generated" ? "generated" : source === "upload" ? "upload" : "upload",
      enabled: true,
    });
  }

  async function removeLogoFromSite({ publishLive = true } = {}) {
    const cfg = readLogoConfig();
    let html = state.html || "";
    if (html) {
      html = removeLogoFromHtml(html);
      // Also strip icon/og tags that still point at the removed URL.
      if (cfg.url) {
        const escaped = cfg.url.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        html = html.replace(
          new RegExp(`<link\\b[^>]*href=["']${escaped}["'][^>]*>`, "gi"),
          ""
        );
        html = html.replace(
          new RegExp(
            `<meta\\b[^>]*(?:property|name)=["'](?:og:image|og:image:alt|twitter:image|twitter:image:alt)["'][^>]*content=["']${escaped}["'][^>]*>`,
            "gi"
          ),
          ""
        );
        html = html.replace(
          new RegExp(
            `<meta\\b[^>]*content=["']${escaped}["'][^>]*(?:property|name)=["'](?:og:image|twitter:image)["'][^>]*>`,
            "gi"
          ),
          ""
        );
      }
    }
    const logoHistory = rememberLogoInHistory(cfg);
    await persistLogoContext(
      { enabled: false, url: "", source: "", updatedAt: new Date().toISOString() },
      html || state.html,
      { logoHistory }
    );
    if (html) writePreviewDocument(html);
    scheduleEditAutosave();
    setPublishEnabled();
    syncLogoWidgetUi();
    if (publishLive && liveSiteUrl()) {
      setLogoFeedback("");
      await publish();
    }
    setLogoFeedback("Logo removed", "ok");
  }

  async function setLogoEnabledFromToggle(enabled) {
    setLogoFeedback("");
    const cfg = readLogoConfig();
    if (enabled) {
      if (!cfg.url) {
        setLogoExpanded(true, { animate: true });
        setLogoFeedback("Upload or generate a logo first.", "error");
        const enabledEl = document.getElementById("lb-logo-enabled");
        if (enabledEl) enabledEl.checked = false;
        return;
      }
      try {
        await applyLogoToSite(cfg.url, { source: cfg.source || "upload", enabled: true });
      } catch (e) {
        setLogoFeedback(e.message || "Could not apply logo", "error");
        const enabledEl = document.getElementById("lb-logo-enabled");
        if (enabledEl) enabledEl.checked = false;
      }
      return;
    }
    // Toggle off: keep URL, strip from HTML.
    try {
      if (!state.html || !cfg.url) {
        await persistLogoContext({ ...cfg, enabled: false, url: cfg.url || "" }, null);
        syncLogoWidgetUi();
        return;
      }
      let html = removeLogoFromHtml(state.html);
      const escaped = cfg.url.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      html = html.replace(new RegExp(`<link\\b[^>]*href=["']${escaped}["'][^>]*>`, "gi"), "");
      html = html.replace(
        new RegExp(
          `<meta\\b[^>]*(?:property|name)=["'](?:og:image|og:image:alt|twitter:image|twitter:image:alt)["'][^>]*content=["']${escaped}["'][^>]*>`,
          "gi"
        ),
        ""
      );
      await persistLogoContext(
        {
          enabled: false,
          url: cfg.url,
          source: cfg.source || "",
          updatedAt: new Date().toISOString(),
        },
        html
      );
      writePreviewDocument(html);
      scheduleEditAutosave();
      setPublishEnabled();
      syncLogoWidgetUi();
      if (liveSiteUrl()) {
        setLogoFeedback("");
        await publish();
      }
      setLogoFeedback("Logo turned off", "ok");
    } catch (e) {
      setLogoFeedback(e.message || "Could not update logo", "error");
      const enabledEl = document.getElementById("lb-logo-enabled");
      if (enabledEl) enabledEl.checked = true;
    }
  }

  async function handleLogoUpload(file) {
    setLogoFeedback("");
    if (!file) return;
    if (!state.projectId) {
      setLogoFeedback("Generate a site before uploading a logo.", "error");
      return;
    }
    const uploadBtn = document.getElementById("lb-logo-upload");
    try {
      if (uploadBtn) uploadBtn.disabled = true;
      setLogoFeedback("");
      const url = await uploadSiteImage(file);
      const enabledEl = document.getElementById("lb-logo-enabled");
      if (enabledEl) enabledEl.checked = true;
      await applyLogoToSite(url, { source: "upload", enabled: true });
    } catch (e) {
      setLogoFeedback(e.message || "Upload failed", "error");
    } finally {
      if (uploadBtn) uploadBtn.disabled = false;
      const input = document.getElementById("lb-logo-file");
      if (input) input.value = "";
    }
  }

  async function handleLogoGenerate({ createNew = false } = {}) {
    setLogoFeedback("");
    if (!state.projectId) {
      setLogoFeedback("Generate a site before creating a logo.", "error");
      return;
    }
    const genBtn = document.getElementById("lb-logo-generate");
    const createBtn = document.getElementById("lb-logo-create-new");
    const prompt = sanitizeClientText(document.getElementById("lb-logo-prompt")?.value || "", 200);
    try {
      if (genBtn) {
        genBtn.disabled = true;
        genBtn.textContent = "Generating...";
      }
      if (createBtn) createBtn.disabled = true;
      setLogoFeedback("");
      const data = await workerPost("/generate-logo", {
        projectId: state.projectId,
        prompt,
      });
      const url = String(data?.url || "").trim();
      if (!url) throw new Error("Logo generation returned no image.");
      const enabledEl = document.getElementById("lb-logo-enabled");
      if (enabledEl) enabledEl.checked = true;
      await applyLogoToSite(url, { source: "generated", enabled: true });
    } catch (e) {
      setLogoFeedback(e.message || "Could not generate logo", "error");
    } finally {
      if (genBtn) {
        genBtn.disabled = false;
        genBtn.textContent = "Generate";
      }
      if (createBtn) createBtn.disabled = false;
    }
  }

  function bindLogoWidget() {
    document.getElementById("lb-logo-enabled")?.addEventListener("change", (e) => {
      setLogoExpanded(!!e.target.checked);
      void setLogoEnabledFromToggle(!!e.target.checked);
    });
    document.getElementById("lb-logo-upload")?.addEventListener("click", () => {
      document.getElementById("lb-logo-file")?.click();
    });
    document.getElementById("lb-logo-file")?.addEventListener("change", (e) => {
      const file = e.target?.files?.[0];
      if (file) void handleLogoUpload(file);
    });
    document.getElementById("lb-logo-generate")?.addEventListener("click", () => {
      void handleLogoGenerate({ createNew: false });
    });
    document.getElementById("lb-logo-create-new")?.addEventListener("click", () => {
      void handleLogoGenerate({ createNew: true });
    });
    document.getElementById("lb-logo-remove")?.addEventListener("click", () => {
      void removeLogoFromSite().catch((e) => {
        setLogoFeedback(e.message || "Could not remove logo", "error");
      });
    });
    document.getElementById("lb-logo-history-row")?.addEventListener("click", (e) => {
      const btn = e.target?.closest?.("[data-logo-history-url]");
      if (!btn || btn.disabled || btn.classList.contains("is-current")) return;
      const url = String(btn.getAttribute("data-logo-history-url") || "").trim();
      const source = String(btn.getAttribute("data-logo-history-source") || "").trim();
      if (!url) return;
      void restoreLogoFromHistory(url, source).catch((err) => {
        setLogoFeedback(err.message || "Could not restore logo", "error");
      });
    });
  }

  let photosReplaceKey = "";

  function setPhotosFeedback(msg, kind) {
    widgetAnnounce(msg, kind);
  }

  function escapeHtmlText(value) {
    return String(value || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function parseSiteDataModule(text) {
    const m = String(text || "").match(/export\s+const\s+siteData\s*=\s*(\{[\s\S]*?\n\});/);
    if (!m) return null;
    try {
      return JSON.parse(m[1]);
    } catch (_) {
      return null;
    }
  }

  function serializeSiteDataModuleClient(siteData) {
    const json = JSON.stringify(siteData, null, 2);
    return (
      "/**\n * Business site data for this website.\n */\nexport const siteData = " +
      json +
      ";\n\nexport const services = Object.fromEntries(\n  (siteData.services || []).map((item) => [\n    item.id,\n    {\n      title: item.title,\n      eyebrow: item.eyebrow || \"\",\n      image: item.image || \"\",\n      copy: item.copy || \"\",\n      points: Array.isArray(item.points) ? item.points : [],\n    },\n  ])\n);\n\nexport default siteData;\n"
    );
  }

  function rewriteSiteDataInHtml(html, mutator) {
    let out = String(html || "");
    const re =
      /(<script\b[^>]*(?:data-ms-inline=["']js\/site-data\.js["']|src=["'][^"']*site-data\.js["'])[^>]*>)([\s\S]*?)(<\/script>)/i;
    const inlineRe =
      /(<script\b[^>]*data-ms-inline=["']js\/site-data\.js["'][^>]*>)([\s\S]*?)(<\/script>)/i;
    const match = out.match(inlineRe) || out.match(re);
    if (!match) {
      // Also rewrite bare inlined modules without data-ms-inline when present.
      const bare = out.match(
        /(<script\b[^>]*type=["']module["'][^>]*>)([\s\S]*?export\s+const\s+siteData\s*=\s*\{[\s\S]*?)(<\/script>)/i
      );
      if (!bare) return out;
      const data = parseSiteDataModule(bare[2]);
      if (!data) return out;
      mutator(data);
      return out.replace(bare[0], bare[1] + serializeSiteDataModuleClient(data) + bare[3]);
    }
    const data = parseSiteDataModule(match[2]);
    if (!data) return out;
    mutator(data);
    return out.replace(match[0], match[1] + serializeSiteDataModuleClient(data) + match[3]);
  }

  function patchSiteFilesSiteData(siteFiles, mutator) {
    if (!siteFiles || typeof siteFiles !== "object") return siteFiles;
    const raw = siteFiles["js/site-data.js"];
    const text = typeof raw === "string" ? raw : raw && typeof raw.content === "string" ? raw.content : "";
    if (!text) return siteFiles;
    const data = parseSiteDataModule(text);
    if (!data) return siteFiles;
    mutator(data);
    const next = serializeSiteDataModuleClient(data);
    if (typeof raw === "string") siteFiles["js/site-data.js"] = next;
    else siteFiles["js/site-data.js"] = { ...raw, content: next, encoding: "utf8" };
    return siteFiles;
  }

  function classifySitePhoto(img) {
    if (!img || img.tagName !== "IMG") return null;
    if (looksLikeLogoImg(img)) return null;
    const src = String(img.getAttribute("src") || "").trim();
    if (!src || src.startsWith("data:image/svg")) return null;
    if (img.closest("link") || img.width === 1 || img.height === 1) return null;

    if (img.hasAttribute("data-ms-hero-image") || img.classList.contains("hero-media")) {
      return { section: "Hero", role: "hero", label: "Hero image" };
    }
    if (img.closest('[data-ms-list="gallery"], #gallery, .gallery-grid, .gallery')) {
      return { section: "Gallery", role: "gallery", label: "Gallery photo" };
    }
    if (
      img.closest(
        '[data-ms-list="services"], #services, .browse-grid, .browse-item, [data-ms-list="service-catalog"], .drawer, #service-drawer'
      )
    ) {
      return { section: "Services", role: "service", label: "Service photo" };
    }
    if (img.closest("header, footer, nav, .logo, .brand")) return null;
    if (img.closest("main, section, article, .hero, #hero, .sheet, .panel")) {
      return { section: "Other", role: "other", label: "Site photo" };
    }
    return { section: "Other", role: "other", label: "Site photo" };
  }

  function ensurePhotoKeys(doc) {
    const counts = { hero: 0, service: 0, gallery: 0, other: 0 };
    const photos = [];
    Array.from(doc.querySelectorAll("img")).forEach((img) => {
      const meta = classifySitePhoto(img);
      if (!meta) return;
      const idx = counts[meta.role] || 0;
      counts[meta.role] = idx + 1;
      let key = String(img.getAttribute("data-ms-photo-key") || "").trim();
      if (!key) {
        key = meta.role + "-" + idx;
        img.setAttribute("data-ms-photo-key", key);
      }
      const label =
        meta.role === "hero"
          ? "Hero"
          : meta.role === "service"
            ? "Service " + (idx + 1)
            : meta.role === "gallery"
              ? "Gallery " + (idx + 1)
              : "Photo " + (idx + 1);
      photos.push({
        key,
        section: meta.section,
        role: meta.role,
        index: idx,
        label,
        src: String(img.getAttribute("src") || "").trim(),
        alt: String(img.getAttribute("alt") || "").trim(),
      });
    });
    return photos;
  }

  function collectSitePhotosFromHtml(html) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(String(html || ""), "text/html");
    if (!doc?.documentElement) return { photos: [], html: String(html || "") };
    const photos = ensurePhotoKeys(doc);
    return {
      photos,
      html: "<!DOCTYPE html>\n" + doc.documentElement.outerHTML,
    };
  }

  function applyPhotoMutationToHtml(html, key, mutator) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(String(html || ""), "text/html");
    if (!doc?.documentElement) return String(html || "");
    ensurePhotoKeys(doc);
    const img = doc.querySelector('img[data-ms-photo-key="' + key.replace(/"/g, "") + '"]');
    if (!img) return String(html || "");
    mutator(img, doc);
    return "<!DOCTYPE html>\n" + doc.documentElement.outerHTML;
  }

  function syncSiteDataForPhoto(data, photo, nextUrl) {
    if (!data || !photo) return;
    if (photo.role === "hero") {
      if (!data.hero) data.hero = {};
      data.hero.image = nextUrl || "";
      data.hero.imageSrcset = "";
      if (!data.seo) data.seo = {};
      if (nextUrl) data.seo.ogImage = nextUrl;
      return;
    }
    if (photo.role === "service" && Array.isArray(data.services) && data.services[photo.index]) {
      data.services[photo.index].image = nextUrl || "";
      return;
    }
    if (photo.role === "gallery" && Array.isArray(data.gallery)) {
      if (!nextUrl) {
        data.gallery.splice(photo.index, 1);
      } else if (data.gallery[photo.index]) {
        data.gallery[photo.index].src = nextUrl;
      }
    }
  }

  async function persistPhotosHtml(html, { siteDataMutator } = {}) {
    let nextHtml = String(html || "");
    if (typeof siteDataMutator === "function") {
      nextHtml = rewriteSiteDataInHtml(nextHtml, siteDataMutator);
    }
    const ctx = { ...(state.project?.business_context || {}) };
    if (ctx.siteFiles && typeof ctx.siteFiles === "object") {
      ctx.siteFiles = { ...ctx.siteFiles };
      if (typeof siteDataMutator === "function") {
        patchSiteFilesSiteData(ctx.siteFiles, siteDataMutator);
      }
      if (ctx.siteFiles["index.html"] != null) {
        if (typeof ctx.siteFiles["index.html"] === "string") {
          ctx.siteFiles["index.html"] = nextHtml;
        } else {
          ctx.siteFiles["index.html"] = {
            ...ctx.siteFiles["index.html"],
            content: nextHtml,
            encoding: "utf8",
          };
        }
      }
    }
    state.html = nextHtml;
    state.project = { ...(state.project || {}), business_context: ctx, html: nextHtml };
    if (!state.projectId) return;
    await persistProjectPatch({ html: nextHtml, business_context: ctx }, { reload: false });
    if (state.project) {
      state.project.business_context = ctx;
      state.project.html = nextHtml;
    }
  }

  function syncPhotosWidgetUi() {
    const list = document.getElementById("lb-photos-list");
    const empty = document.getElementById("lb-photos-empty");
    const summary = document.getElementById("lb-photos-summary");
    if (!list) return;

    if (!state.html || !String(state.html).trim()) {
      list.innerHTML = "";
      if (empty) {
        empty.hidden = false;
        empty.textContent = "Generate a site first to manage photos.";
      }
      if (summary) summary.textContent = "Hero, services, and gallery";
      return;
    }

    const collected = collectSitePhotosFromHtml(state.html);
    const photos = collected.photos;
    if (empty) {
      empty.hidden = photos.length > 0;
      empty.textContent = photos.length ? "" : "No replaceable photos found on this site.";
    }
    if (summary) {
      summary.textContent = photos.length
        ? photos.length + (photos.length === 1 ? " photo on this site" : " photos on this site")
        : "Hero, services, and gallery";
    }

    const order = ["Hero", "Services", "Gallery", "Other"];
    const groups = {};
    photos.forEach((p) => {
      if (!groups[p.section]) groups[p.section] = [];
      groups[p.section].push(p);
    });

    list.innerHTML = order
      .filter((section) => groups[section]?.length)
      .map((section) => {
        const items = groups[section]
          .map((photo) => {
            const src = escapeHtmlText(photo.src);
            const thumb = photo.src
              ? '<img class="ms-lb-photos-thumb" src="' +
                src +
                '" alt="" width="56" height="56" loading="lazy">'
              : '<div class="ms-lb-photos-thumb is-empty">Empty</div>';
            return (
              '<div class="ms-lb-photos-item" role="listitem" data-photo-key="' +
              escapeHtmlText(photo.key) +
              '">' +
              thumb +
              '<div class="ms-lb-photos-meta">' +
              '<p class="ms-lb-photos-title">' +
              escapeHtmlText(photo.label) +
              "</p>" +
              '<div class="ms-lb-photos-actions">' +
              '<button type="button" class="ms-btn ms-btn-secondary" data-photo-replace="' +
              escapeHtmlText(photo.key) +
              '">Replace</button>' +
              '<button type="button" class="ms-btn ms-btn-secondary" data-photo-delete="' +
              escapeHtmlText(photo.key) +
              '">Delete</button>' +
              "</div></div></div>"
            );
          })
          .join("");
        return (
          '<p class="ms-lb-photos-group-label">' +
          escapeHtmlText(section) +
          "</p>" +
          items
        );
      })
      .join("");
  }

  async function replaceSitePhoto(key, file) {
    if (!state.projectId) throw new Error("Generate a site before replacing photos.");
    if (!state.html) throw new Error("No site HTML to update.");
    const collected = collectSitePhotosFromHtml(state.html);
    const photo = collected.photos.find((p) => p.key === key);
    if (!photo) throw new Error("That photo is no longer on the page.");

    const url = await uploadSiteImage(file);
    let html = collected.html;
    html = applyPhotoMutationToHtml(html, key, (img) => {
      img.setAttribute("src", url);
      img.removeAttribute("srcset");
      img.removeAttribute("data-src");
      img.removeAttribute("data-srcset");
      if (img.hasAttribute("data-ms-hero-image")) {
        img.setAttribute("alt", photo.alt || "Business photo");
      }
    });

    const mutator = (data) => syncSiteDataForPhoto(data, photo, url);
    await persistPhotosHtml(html, { siteDataMutator: mutator });
    writePreviewDocument(state.html);
    scheduleEditAutosave();
    setPublishEnabled();
    syncPhotosWidgetUi();
    setPhotosFeedback("Photo replaced", "ok");
    if (liveSiteUrl()) await publish();
  }

  async function deleteSitePhoto(key) {
    if (!state.projectId) throw new Error("Generate a site before deleting photos.");
    if (!state.html) throw new Error("No site HTML to update.");
    const collected = collectSitePhotosFromHtml(state.html);
    const photo = collected.photos.find((p) => p.key === key);
    if (!photo) throw new Error("That photo is no longer on the page.");

    let html = collected.html;
    html = applyPhotoMutationToHtml(html, key, (img) => {
      if (photo.role === "hero") {
        img.removeAttribute("src");
        img.removeAttribute("srcset");
        img.setAttribute("alt", "");
        img.style.display = "none";
        return;
      }
      if (photo.role === "gallery") {
        const card =
          img.closest(".gallery-item, figure, .gallery-card, [data-ms-gallery-item]") || img;
        card.remove();
        return;
      }
      if (photo.role === "service") {
        img.removeAttribute("src");
        img.removeAttribute("srcset");
        img.setAttribute("alt", "");
        img.style.display = "none";
        return;
      }
      img.remove();
    });

    const mutator = (data) => syncSiteDataForPhoto(data, photo, "");
    await persistPhotosHtml(html, { siteDataMutator: mutator });
    writePreviewDocument(state.html);
    scheduleEditAutosave();
    setPublishEnabled();
    syncPhotosWidgetUi();
    setPhotosFeedback(photo.role === "hero" ? "Hero photo cleared" : "Photo deleted", "ok");
    if (liveSiteUrl()) await publish();
  }

  function bindPhotosWidget() {
    const list = document.getElementById("lb-photos-list");
    const fileInput = document.getElementById("lb-photos-file");
    list?.addEventListener("click", (e) => {
      const replaceBtn = e.target?.closest?.("[data-photo-replace]");
      const deleteBtn = e.target?.closest?.("[data-photo-delete]");
      if (replaceBtn) {
        photosReplaceKey = String(replaceBtn.getAttribute("data-photo-replace") || "").trim();
        if (!photosReplaceKey) return;
        fileInput?.click();
        return;
      }
      if (deleteBtn) {
        const key = String(deleteBtn.getAttribute("data-photo-delete") || "").trim();
        if (!key) return;
        void deleteSitePhoto(key).catch((err) => {
          setPhotosFeedback(err.message || "Could not delete photo", "error");
        });
      }
    });
    fileInput?.addEventListener("change", (e) => {
      const file = e.target?.files?.[0];
      const key = photosReplaceKey;
      photosReplaceKey = "";
      if (fileInput) fileInput.value = "";
      if (!file || !key) return;
      void replaceSitePhoto(key, file).catch((err) => {
        setPhotosFeedback(err.message || "Could not replace photo", "error");
      });
    });
  }

  function isUploadSourcedProject(project) {
    if (!project) return false;
    const ctx = project.business_context;
    if (ctx && typeof ctx === "object" && String(ctx.source || "").toLowerCase() === "upload") {
      return true;
    }
    if (String(project.template_id || "").toLowerCase() === "upload") return true;
    return false;
  }

  function setWatermarkExpanded(expanded, { animate = true } = {}) {
    setLbWidgetExpanded(
      document.getElementById("lb-watermark-widget"),
      document.getElementById("lb-watermark-body"),
      document.getElementById("lb-watermark-enabled"),
      expanded,
      { animate }
    );
  }

  function syncWatermarkWidgetUi() {
    const widget = document.getElementById("lb-watermark-widget");
    if (!widget) return;
    const show = isUploadSourcedProject(state.project);
    if (show) widget.removeAttribute("hidden");
    else widget.setAttribute("hidden", "");
    widget.hidden = !show;
    if (!show) {
      setLbWidgetOpen(widget, document.getElementById("lb-watermark-body"), false, { animate: false });
      setWatermarkExpanded(false, { animate: false });
      return;
    }
    const on = state.project?.watermark_enabled !== false;
    setWatermarkExpanded(on, { animate: false });
    const summary = document.getElementById("lb-watermark-summary");
    const hint = document.getElementById("lb-watermark-hint");
    if (summary) summary.textContent = on ? "On for live site" : "Off for this upload";
    if (hint) {
      hint.textContent = on
        ? "Shows on the live site until go-live is paid. Save & apply, then publish to update."
        : "Watermark off - publish will skip the Moonrise paywall badge.";
    }
  }

  function setWatermarkFeedback(msg, kind) {
    clearWidgetHint(document.getElementById("lb-watermark-feedback"));
    widgetAnnounce(msg, kind);
  }

  async function saveWatermarkFromSettings() {
    setWatermarkFeedback("");
    if (!isUploadSourcedProject(state.project)) {
      setWatermarkFeedback("Watermark settings are only for uploaded sites.", "error");
      return;
    }
    const enabled = !!document.getElementById("lb-watermark-enabled")?.checked;
    const saveBtn = document.getElementById("lb-watermark-save");
    if (saveBtn) saveBtn.disabled = true;
    try {
      const ctx = {
        ...(state.project?.business_context || {}),
        source: "upload",
        showWatermark: enabled,
      };
      await persistProjectPatch({
        watermark_enabled: enabled,
        business_context: ctx,
      });
      syncWatermarkWidgetUi();
      refreshWatermark();
      setWatermarkFeedback(enabled ? "Watermark on" : "Watermark off", "ok");
    } catch (e) {
      setWatermarkFeedback(e?.message || "Could not save watermark setting.", "error");
    } finally {
      if (saveBtn) saveBtn.disabled = false;
    }
  }

  function bindWatermarkWidget() {
    document.getElementById("lb-watermark-enabled")?.addEventListener("change", (e) => {
      setWatermarkExpanded(!!e.target.checked);
      const hint = document.getElementById("lb-watermark-hint");
      if (hint) {
        hint.textContent = e.target.checked
          ? "Shows on the live site until go-live is paid."
          : "Watermark off - publish will skip the Moonrise paywall badge.";
      }
    });
    document.getElementById("lb-watermark-save")?.addEventListener("click", () => {
      void saveWatermarkFromSettings();
    });
  }

  function bindCustomDomainWidget() {
    document.getElementById("lb-custom-domain-enabled")?.addEventListener("change", (e) => {
      const on = !!e.target.checked;
      setCustomDomainExpanded(on);
      if (!on && readCustomDomainConfig().enabled) {
        void saveDomainFromSettings("lb-custom-domain");
      } else if (on) {
        renderCustomDomainDns({
          ...readCustomDomainConfig(),
          enabled: true,
          provider: selectedDomainProvider(),
        });
      }
    });

    const providerTrigger = document.getElementById("lb-custom-domain-provider-trigger");
    const providerMenu = document.getElementById("lb-custom-domain-provider-menu");
    const providerRoot = document.getElementById("lb-custom-domain-select");
    syncDomainProviderSelectUi(selectedDomainProvider());

    providerTrigger?.addEventListener("click", (e) => {
      e.preventDefault();
      setDomainProviderSelectOpen(!providerRoot?.classList.contains("is-open"));
    });
    providerTrigger?.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        setDomainProviderSelectOpen(true);
      } else if (e.key === "Escape") {
        setDomainProviderSelectOpen(false);
      }
    });
    providerMenu?.addEventListener("click", (e) => {
      const opt = e.target.closest('[role="option"]');
      if (!opt) return;
      chooseDomainProvider(opt.getAttribute("data-value") || "");
    });
    providerMenu?.addEventListener("keydown", (e) => {
      const opts = [...(providerMenu.querySelectorAll('[role="option"]') || [])];
      const active = providerMenu.querySelector('[role="option"].is-active') || opts[0];
      const idx = Math.max(0, opts.indexOf(active));
      if (e.key === "Escape") {
        e.preventDefault();
        setDomainProviderSelectOpen(false);
        providerTrigger?.focus();
        return;
      }
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        const nextIdx =
          e.key === "ArrowDown" ? Math.min(opts.length - 1, idx + 1) : Math.max(0, idx - 1);
        opts.forEach((o) => o.classList.remove("is-active"));
        const next = opts[nextIdx];
        if (next) {
          next.classList.add("is-active");
          next.focus({ preventScroll: true });
        }
        return;
      }
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        if (active) chooseDomainProvider(active.getAttribute("data-value") || "");
        providerTrigger?.focus();
      }
    });
    document.addEventListener("pointerdown", (e) => {
      if (!providerRoot?.classList.contains("is-open")) return;
      if (providerRoot.contains(e.target)) return;
      setDomainProviderSelectOpen(false);
    });

    document.getElementById("lb-custom-domain-provider")?.addEventListener("change", () => {
      syncDomainProviderSelectUi(selectedDomainProvider());
      const cfg = {
        ...readCustomDomainConfig(),
        provider: selectedDomainProvider(),
        domain:
          readCustomDomainConfig().domain ||
          String(document.getElementById("lb-custom-domain")?.value || "").trim(),
      };
      setDomainWidgetFeedback(customDomainHintText(cfg, !!liveSiteUrl()));
      renderCustomDomainDns(cfg);
    });
    document.getElementById("lb-custom-domain")?.addEventListener("input", () => {
      const cfg = {
        ...readCustomDomainConfig(),
        provider: selectedDomainProvider(),
        domain: String(document.getElementById("lb-custom-domain")?.value || "").trim(),
        verified: false,
        dns: null,
      };
      renderCustomDomainDns(cfg);
    });
    document.getElementById("lb-custom-domain-save")?.addEventListener("click", () => {
      void saveDomainFromSettings("lb-custom-domain");
    });
    document.getElementById("lb-custom-domain-check")?.addEventListener("click", () => {
      void refreshCustomDomainStatus();
    });
    document.getElementById("lb-custom-domain-dns")?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-copy]");
      if (!btn) return;
      const value = btn.getAttribute("data-copy") || "";
      void copyText(value)
        .then(() => window.StudioToast?.success?.("Copied"))
        .catch((err) => window.StudioToast?.error?.(err.message || "Could not copy"));
    });
  }

  function setSiteSettingsOpen(open, tab) {
    const el = document.getElementById("builder-site-settings");
    const settingsBtn = document.getElementById("btn-builder-settings");
    if (!el) return;
    if (open && ensureOnboardSurvey()) return;
    if (open) {
      syncSiteSettingsUi();
      showSettingsTab(tab || "domain");
      setSiteSettingsError("");
      setSiteSettingsStatus("");
    }
    el.hidden = !open;
    el.classList.toggle("is-open", open);
    el.setAttribute("aria-hidden", open ? "false" : "true");
    if (settingsBtn) {
      settingsBtn.classList.toggle("is-active", open);
      settingsBtn.setAttribute("aria-expanded", open ? "true" : "false");
    }
  }

  function applyAccentToHtml(html, color) {
    const safe = /^#[0-9a-fA-F]{6}$/.test(color) ? color : "#3b82f6";
    let next = String(html || "");
    const styleTag =
      '<style id="moonrise-accent">:root{--accent:' +
      safe +
      ";--ms-accent:" +
      safe +
      ";}a{accent-color:" +
      safe +
      ";}</style>";
    if (/id=["']moonrise-accent["']/.test(next)) {
      next = next.replace(
        /<style[^>]*id=["']moonrise-accent["'][^>]*>[\s\S]*?<\/style>/i,
        styleTag
      );
    } else if (/<\/head>/i.test(next)) {
      next = next.replace(/<\/head>/i, styleTag + "</head>");
    } else {
      next = styleTag + next;
    }
    return next;
  }

  function applyTitleToHtml(html, title) {
    const safe = String(title || "Site")
      .replace(/</g, "")
      .replace(/>/g, "")
      .trim();
    let next = String(html || "");
    if (/<title>[\s\S]*?<\/title>/i.test(next)) {
      next = next.replace(/<title>[\s\S]*?<\/title>/i, "<title>" + safe + "</title>");
    }
    return next;
  }

  async function persistProjectPatch(patch, { reload = true } = {}) {
    if (!state.projectId) throw new Error("Generate a site first");
    const user = await window.StudioAuth.getUser();
    const { error } = await sb()
      .from("projects")
      .update({
        ...patch,
        updated_at: new Date().toISOString(),
      })
      .eq("id", state.projectId)
      .eq("user_id", user.id);
    if (error) throw error;
    if (!reload) {
      state.project = {
        ...(state.project || {}),
        ...patch,
        business_context: patch.business_context || state.project?.business_context,
      };
      return;
    }
    await loadProject(state.projectId);
  }

  async function saveBrandingFromSettings() {
    setSiteSettingsError("");
    setSiteSettingsStatus("");
    const title = sanitizeClientText(document.getElementById("lb-set-title")?.value || "", 120);
    let accent = String(document.getElementById("lb-set-accent-hex")?.value || "").trim();
    if (!/^#[0-9a-fA-F]{6}$/.test(accent)) {
      accent = String(document.getElementById("lb-set-accent")?.value || "#3b82f6");
    }
    if (!title) {
      setSiteSettingsError("Site title is required.");
      return;
    }
    if (!state.html) {
      setSiteSettingsError("Generate a site before applying branding.");
      return;
    }
    setBusinessValue("businessName", title);
    let html = applyTitleToHtml(state.html, title);
    html = applyAccentToHtml(html, accent);
    state.html = html;
    const ctx = {
      ...(state.project?.business_context || {}),
      businessName: title,
      accentColor: accent,
    };
    try {
      await persistProjectPatch({
        business_name: title,
        html,
        business_context: ctx,
      });
      updatePreview();
      syncSiteSettingsUi();
      setPublishEnabled();
      setSiteSettingsStatus("Branding applied.");
    } catch (e) {
      setSiteSettingsError(e.message || "Could not save branding");
    }
  }

  function patchMapsHrefInHtml(html, mapsUrl) {
    const href = String(mapsUrl || "").trim() || "#visit";
    const safe = href
      .replace(/&/g, "&amp;")
      .replace(/"/g, "&quot;")
      .replace(/</g, "&lt;");
    return String(html || "").replace(
      /(<a\b[^>]*data-ms-field=["']contact\.mapsHref["'][^>]*href=["'])[^"']*(["'])/gi,
      `$1${safe}$2`
    );
  }

  async function saveContactFromSettings() {
    setSiteSettingsError("");
    setSiteSettingsStatus("");
    const phone = sanitizeClientText(document.getElementById("lb-set-phone")?.value || "", 40);
    const category = sanitizeClientText(document.getElementById("lb-set-category")?.value || "", 80);
    const address = sanitizeClientText(document.getElementById("lb-set-address")?.value || "", 200);
    const maps = sanitizeClientText(document.getElementById("lb-set-maps")?.value || "", 500);
    if (maps && !/^https?:\/\//i.test(maps)) {
      setSiteSettingsError("Maps link must start with http:// or https://.");
      return;
    }
    setBusinessValue("phone", phone);
    setBusinessValue("category", category);
    setBusinessValue("address", address);
    setBusinessValue("mapsUrl", maps);
    // Keep resolved link details on the same Maps place the user saved.
    if (maps) state.linkBusiness.mapsUrl = maps;
    const name = businessValue("businessName") || "Untitled business";
    const ctx = {
      ...(state.project?.business_context || {}),
      businessName: name,
      phone,
      category,
      address,
      mapsUrl: maps,
    };

    const siteDataMutator = (data) => {
      if (!data || typeof data !== "object") return;
      data.contact = data.contact && typeof data.contact === "object" ? data.contact : {};
      data.contact.phone = phone;
      data.contact.address = address;
      data.contact.mapsUrl = maps;
      data.reviews = data.reviews && typeof data.reviews === "object" ? data.reviews : {};
      data.reviews.mapsUrl = maps;
      data.reviews.mapsCtaLabel = maps ? "Open on Google Maps" : "Get directions";
      if (category) data.brand = { ...(data.brand || {}), category };
    };

    let nextHtml = String(state.html || "");
    if (nextHtml.trim()) {
      nextHtml = rewriteSiteDataInHtml(nextHtml, siteDataMutator);
      nextHtml = patchMapsHrefInHtml(nextHtml, maps);
      state.html = nextHtml;
    }
    if (ctx.siteFiles && typeof ctx.siteFiles === "object") {
      ctx.siteFiles = { ...ctx.siteFiles };
      patchSiteFilesSiteData(ctx.siteFiles, siteDataMutator);
      if (ctx.siteFiles["index.html"] != null && nextHtml.trim()) {
        if (typeof ctx.siteFiles["index.html"] === "string") {
          ctx.siteFiles["index.html"] = nextHtml;
        } else {
          ctx.siteFiles["index.html"] = {
            ...ctx.siteFiles["index.html"],
            content: nextHtml,
            encoding: "utf8",
          };
        }
      }
    }

    if (!state.projectId) {
      state.project = { ...(state.project || {}), business_context: ctx, html: state.html };
      setSiteSettingsStatus("Contact saved locally.");
      try {
        writePreviewDocument(state.html || "");
      } catch (_) {
        /* preview optional */
      }
      return;
    }
    try {
      const patch = { business_context: ctx };
      if (nextHtml.trim()) patch.html = nextHtml;
      await persistProjectPatch(patch, { reload: false });
      state.project = { ...(state.project || {}), business_context: ctx, html: state.html };
      syncSiteSettingsUi();
      try {
        writePreviewDocument(state.html || "");
      } catch (_) {
        /* preview optional */
      }
      setSiteSettingsStatus("Contact saved.");
    } catch (e) {
      setSiteSettingsError(e.message || "Could not save contact");
    }
  }

  async function refreshCustomDomainStatus() {
    if (!state.projectId) {
      setDomainWidgetFeedback("Generate and publish a site first.", "error");
      return;
    }
    const checkBtn = document.getElementById("lb-custom-domain-check");
    try {
      if (checkBtn) {
        checkBtn.disabled = true;
        checkBtn.textContent = "Checking...";
      }
      setDomainWidgetFeedback("Checking domain status on Vercel...");
      const data = await workerGet(
        "/domain?projectId=" + encodeURIComponent(state.projectId) + "&verify=1"
      );
      await loadProject(state.projectId);
      syncSiteSettingsUi();
      const domain = data?.domain || readCustomDomainConfig();
      if (domain?.verified) {
        setDomainWidgetFeedback("Connected and verified. Your domain should open this site.", "ok");
        window.StudioToast?.success?.("Domain verified");
      } else {
        const reason =
          data?.pendingReason ||
          domain?.pendingReason ||
          data?.diagnosis?.message ||
          domain?.diagnosis?.message ||
          domain?.dns?.tip ||
          "DNS not updated yet. Delete old A/www records, add the cards below, wait 2-5 minutes, then check again.";
        setDomainWidgetFeedback(reason, data?.diagnosis?.ok === false || domain?.diagnosis?.ok === false ? "error" : "");
        window.StudioToast?.info?.(
          data?.diagnosis?.ok ? "DNS looks right - wait a minute" : "DNS needs an update"
        );
      }
    } catch (e) {
      setDomainWidgetFeedback(e.message || "Could not check domain", "error");
      window.StudioToast?.error?.(e.message || "Could not check domain");
    } finally {
      if (checkBtn) {
        checkBtn.disabled = false;
        checkBtn.textContent = "Check status";
      }
    }
  }

  async function saveDomainFromSettings(inputId = "lb-set-domain") {
    setSiteSettingsError("");
    setSiteSettingsStatus("");
    const fromWidget = inputId === "lb-custom-domain";
    const enabled = fromWidget
      ? !!document.getElementById("lb-custom-domain-enabled")?.checked
      : true;
    const saveBtn = fromWidget
      ? document.getElementById("lb-custom-domain-save")
      : document.getElementById("lb-set-domain-save");

    if (!state.projectId) {
      const msg = "Generate and publish a site first.";
      setSiteSettingsError(msg);
      if (fromWidget) setDomainWidgetFeedback(msg, "error");
      return;
    }

    if (fromWidget && !enabled) {
      try {
        if (saveBtn) {
          saveBtn.disabled = true;
          saveBtn.textContent = "Disconnecting...";
        }
        const data = await workerPost("/domain", {
          projectId: state.projectId,
          enabled: false,
        });
        if (data?.ok !== false) {
          await loadProject(state.projectId);
          syncSiteSettingsUi();
          setSiteSettingsStatus(data?.message || "Custom domain disabled.");
          setDomainWidgetFeedback("Custom domain disconnected.");
          window.StudioToast?.success?.("Custom domain disconnected");
        }
      } catch (e) {
        setSiteSettingsError(e.message || "Could not disconnect domain");
        setDomainWidgetFeedback(e.message || "Could not disconnect domain", "error");
      } finally {
        if (saveBtn) {
          saveBtn.disabled = !liveSiteUrl();
          saveBtn.textContent = "Save Domain";
        }
      }
      return;
    }

    if (!liveSiteUrl()) {
      const msg = "Publish your site first to connect a domain.";
      setSiteSettingsError(msg);
      if (fromWidget) setDomainWidgetFeedback(msg, "error");
      window.StudioToast?.error?.(msg);
      return;
    }
    const provider = fromWidget
      ? selectedDomainProvider()
      : String(readCustomDomainConfig().provider || "other");
    if (fromWidget && !provider) {
      const msg = "Select where your domain is managed (e.g. Squarespace).";
      setSiteSettingsError(msg);
      setDomainWidgetFeedback(msg, "error");
      window.StudioToast?.error?.(msg);
      return;
    }
    const domain = sanitizeClientText(document.getElementById(inputId)?.value || "", 120)
      .replace(/^https?:\/\//i, "")
      .replace(/\/.*$/, "")
      .replace(/\.$/, "")
      .toLowerCase();
    if (!domain || !/^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/i.test(domain)) {
      const msg = "Enter a valid domain like www.yourbusiness.com";
      setSiteSettingsError(msg);
      if (fromWidget) setDomainWidgetFeedback(msg, "error");
      return;
    }
    try {
      if (saveBtn) {
        saveBtn.disabled = true;
        saveBtn.textContent = "Connecting...";
      }
      setSiteSettingsStatus("Connecting domain on Vercel...");
      if (fromWidget) setDomainWidgetFeedback("Connecting domain on Vercel...");
      const data = await workerPost("/domain", {
        projectId: state.projectId,
        domain,
        provider,
        enabled: true,
      });
      await loadProject(state.projectId);
      syncSiteSettingsUi();
      const providerLabel = DOMAIN_PROVIDERS[provider]?.label || "your DNS host";
      const tip = data?.dns?.tip || data?.domain?.dns?.tip || "";
      const statusMsg = data?.verified
        ? "Connected and verified. Your domain should open this site."
        : data?.message ||
          tip ||
          "Domain added. Finish the " + providerLabel + " DNS steps, then check status.";
      setSiteSettingsStatus(statusMsg);
      if (fromWidget) {
        setDomainWidgetFeedback(statusMsg, data?.verified ? "ok" : "");
      }
      window.StudioToast?.success?.(
        data?.verified
          ? "Domain connected and verified"
          : "Domain added - follow the " + providerLabel + " steps"
      );
      setStatus("Custom domain connected.");
    } catch (e) {
      setSiteSettingsError(e.message || "Could not save domain");
      if (fromWidget) setDomainWidgetFeedback(e.message || "Could not save domain", "error");
    } finally {
      if (saveBtn) {
        const on = fromWidget
          ? !!document.getElementById("lb-custom-domain-enabled")?.checked
          : true;
        saveBtn.disabled = fromWidget ? !liveSiteUrl() || !on : !liveSiteUrl();
        saveBtn.textContent = fromWidget ? "Save Domain" : "Save";
      }
    }
  }

  async function copyText(text) {
    const value = String(text || "");
    if (!value) throw new Error("Nothing to copy");
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(value);
      return;
    }
    const ta = document.createElement("textarea");
    ta.value = value;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    ta.remove();
  }

  function bindSiteSettings() {
    document.getElementById("btn-builder-settings")?.addEventListener("click", () => {
      const el = document.getElementById("builder-site-settings");
      const open = el && !el.hidden;
      setSiteSettingsOpen(!open);
    });
    document.getElementById("btn-close-site-settings")?.addEventListener("click", () => {
      setSiteSettingsOpen(false);
    });
    document.getElementById("builder-site-settings")?.addEventListener("click", (e) => {
      if (e.target?.id === "builder-site-settings") setSiteSettingsOpen(false);
    });
    document.querySelectorAll("[data-settings-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        showSettingsTab(btn.getAttribute("data-settings-tab"));
        setSiteSettingsError("");
        setSiteSettingsStatus("");
      });
    });
    document.getElementById("lb-set-publish")?.addEventListener("click", async () => {
      setSiteSettingsError("");
      await publish();
      syncSiteSettingsUi();
      if (liveSiteUrl()) setSiteSettingsStatus("Published.");
    });
    document.getElementById("lb-set-unpublish")?.addEventListener("click", async () => {
      setSiteSettingsError("");
      await unpublish();
      syncSiteSettingsUi();
      if (!liveSiteUrl()) setSiteSettingsStatus("Site unpublished.");
    });
    document.getElementById("lb-set-domain-save")?.addEventListener("click", () => {
      void saveDomainFromSettings("lb-set-domain");
    });
    document.getElementById("lb-set-branding-save")?.addEventListener("click", () => {
      void saveBrandingFromSettings();
    });
    document.getElementById("lb-set-contact-save")?.addEventListener("click", () => {
      void saveContactFromSettings();
    });
    bindContactFormWidget();
    bindDiscoveryWidget();
    bindLogoWidget();
    bindPhotosWidget();
    mountSiteFeatureWidgets();
    bindWatermarkWidget();
    bindCustomDomainWidget();
    bindLbWidgetDisclosures();
    document.getElementById("lb-set-accent")?.addEventListener("input", (e) => {
      const hex = document.getElementById("lb-set-accent-hex");
      if (hex) hex.value = e.target.value;
    });
    document.getElementById("lb-set-accent-hex")?.addEventListener("change", (e) => {
      const v = String(e.target.value || "").trim();
      const color = document.getElementById("lb-set-accent");
      if (color && /^#[0-9a-fA-F]{6}$/.test(v)) color.value = v;
    });
    document.getElementById("lb-set-copy-link")?.addEventListener("click", async () => {
      try {
        await copyText(document.getElementById("lb-set-share-url")?.value || publicSiteUrl());
        setSiteSettingsStatus("Link copied.");
      } catch (e) {
        setSiteSettingsError(e.message || "Could not copy");
      }
    });
    document.getElementById("lb-set-open-link")?.addEventListener("click", () => {
      const url = publicSiteUrl();
      if (url) window.open(url, "_blank", "noopener,noreferrer");
    });
    document.getElementById("lb-set-copy-pitch")?.addEventListener("click", async () => {
      const name =
        businessValue("businessName") ||
        state.project?.business_name ||
        "your business";
      const url = liveSiteUrl();
      const pitch = url
        ? "Hey - I put together a site for " + name + ". Take a look: " + url
        : "Hey - I can build a polished site for " + name + ". Want a quick preview?";
      try {
        await copyText(pitch);
        setSiteSettingsStatus("Pitch copied.");
      } catch (e) {
        setSiteSettingsError(e.message || "Could not copy");
      }
    });
    document.getElementById("lb-set-delete")?.addEventListener("click", () => {
      setSiteSettingsOpen(false);
      void deleteProject();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      const settings = document.getElementById("builder-site-settings");
      if (settings && !settings.hidden) {
        setSiteSettingsOpen(false);
        e.preventDefault();
      }
    });
  }

  function bindOnboard() {
    let mapsTimer = null;

    document.querySelectorAll("[data-builder-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        setBuilderMode(btn.getAttribute("data-builder-mode"));
      });
    });

    document.getElementById("bs-gh-connect")?.addEventListener("click", () => {
      void startGithubConnect();
    });
    document.getElementById("bs-gh-disconnect")?.addEventListener("click", () => {
      void disconnectGithub();
    });
    document.getElementById("bs-gh-url")?.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        document.getElementById("onboard-generate")?.click();
      }
    });
    document.getElementById("bs-gh-url")?.addEventListener("input", () => {
      updateOnboardContinue();
    });
    document.getElementById("bs-gh-repo-trigger")?.addEventListener("click", () => {
      toggleGithubRepoMenu();
    });
    document.addEventListener("click", (e) => {
      const wrap = document.getElementById("bs-gh-select");
      if (!wrap || !wrap.classList.contains("is-open")) return;
      if (e.target?.closest?.("#bs-gh-select")) return;
      closeGithubRepoMenu();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeGithubRepoMenu();
    });
    document.getElementById("bs-gh-path")?.addEventListener("change", () => {
      const select = document.getElementById("bs-gh-path");
      const hint = document.getElementById("bs-gh-path-hint");
      if (hint && select) {
        hint.textContent = select.value
          ? "Importing from " + select.value + "/"
          : "Importing from the repository root.";
      }
      updateOnboardContinue();
    });

    document.getElementById("onboard-cancel")?.addEventListener("click", () => {
      if (state.builderMode === "upload" && (Number(state.githubWizardStep) || 1) > 1) {
        setGithubWizardStep((Number(state.githubWizardStep) || 1) - 1);
        return;
      }
      leaveBuilder();
    });

    document.getElementById("onboard-generate")?.addEventListener("click", () => {
      void (async () => {
        setOnboardError("");
        if (state.builderMode === "upload") {
          const step = Number(state.githubWizardStep) || 1;
          if (step === 1) {
            if (!state.githubConnected) {
              setOnboardError("Connect GitHub to continue.");
              updateOnboardContinue();
              return;
            }
            if (state.githubRepos.length) {
              setGithubWizardStep(2);
              return;
            }
            state.uploadBusy = true;
            updateOnboardContinue();
            try {
              const ok = await loadGithubRepos({ advance: true });
              if (!ok) setOnboardError(document.getElementById("bs-gh-status")?.textContent || "Could not list repositories.");
            } finally {
              state.uploadBusy = false;
              updateOnboardContinue();
            }
            return;
          }
          if (step === 2) {
            const rawUrl = String(document.getElementById("bs-gh-url")?.value || "").trim();
            const pasted = readGithubRepoUrl();
            if (rawUrl && !pasted) {
              setOnboardError("Paste a GitHub repository URL, like https://github.com/owner/repo.");
              updateOnboardContinue();
              return;
            }
            if (pasted) {
              onGithubRepoPicked(pasted, pasted);
              setGithubWizardStep(3);
              return;
            }
            if (!readGithubRepoSelection()) {
              setOnboardError("Select one of your repositories, or paste a repository URL.");
              updateOnboardContinue();
              return;
            }
            setGithubWizardStep(3);
            return;
          }
          if (!canContinueOnboard()) {
            setOnboardError("Select a GitHub repository that contains your website.");
            updateOnboardContinue();
            return;
          }
          state.uploadBusy = true;
          updateOnboardContinue();
          try {
            const projectId = await importUploadedSite();
            redirectToEditor({ project_id: String(projectId) });
          } catch (e) {
            setOnboardError(e?.message || "Could not import site.");
            state.uploadBusy = false;
            updateOnboardContinue();
          }
          return;
        }

        if (!canContinueOnboard()) {
          setOnboardError(
            state.builderMode === "manual" ? "Fill every manual field." : "Paste a link to continue."
          );
          updateOnboardContinue();
          return;
        }

        const err = validateOnboardDetails();
        if (err) {
          setOnboardError(err);
          updateOnboardContinue();
          return;
        }
        captureOnboardDetails();
        persistIntakeForEditorHandoff();
        redirectToEditor({ from_builder: "1", auto_generate: "1" });
      })();
    });

    document.getElementById("onb-maps")?.addEventListener("input", () => {
      clearTimeout(mapsTimer);
      const maps = document.getElementById("onb-maps")?.value?.trim() || "";
      if (!maps) {
        state.mapsReady = false;
        setScrapeStatus("");
        updateOnboardContinue();
        return;
      }
      // Unlock Continue as soon as it looks like a link
      if (isLooseLink(maps)) {
        state.mapsReady = true;
        updateOnboardContinue();
        mapsTimer = setTimeout(() => {
          void scrapeMapsLink();
        }, 650);
      } else {
        state.mapsReady = false;
        setScrapeStatus("");
        updateOnboardContinue();
      }
    });

    document.getElementById("onb-maps")?.addEventListener("paste", () => {
      clearTimeout(mapsTimer);
      mapsTimer = setTimeout(() => {
        const maps = document.getElementById("onb-maps")?.value?.trim() || "";
        if (isLooseLink(maps)) {
          state.mapsReady = true;
          updateOnboardContinue();
        }
        void scrapeMapsLink();
      }, 120);
    });

    ["onb-name", "onb-category", "onb-phone", "onb-address", "onb-description"].forEach((id) => {
      const el = document.getElementById(id);
      el?.addEventListener("input", () => {
        syncManualFieldsExpanded();
        updateOnboardContinue();
        if (id === "onb-name") syncPreviewChromeUrl();
      });
      el?.addEventListener("focus", () => {
        syncManualFieldsExpanded();
      });
      el?.addEventListener("blur", () => {
        window.requestAnimationFrame(() => syncManualFieldsExpanded());
      });
    });

    syncManualFieldsExpanded();
    updateOnboardContinue();
  }

  function bindNavSwitch() {
    document.getElementById("lb-back-menu")?.addEventListener("click", (event) => {
      event.stopPropagation();
      leaveBuilder();
    });
    document.getElementById("lb-shell-toggle")?.addEventListener("click", (event) => {
      event.stopPropagation();
      if (window.matchMedia("(max-width: 900px)").matches) {
        document.getElementById("ms-menu-toggle")?.click();
        return;
      }
      const hideShell = !document.body.classList.contains("ms-lb-hide-shell");
      document.body.classList.toggle("ms-lb-hide-shell", hideShell);
      try {
        localStorage.setItem(BUILDER_SHELL_NAV_KEY, hideShell ? "0" : "1");
      } catch (_) {
        /* ignore */
      }
      window.dispatchEvent(new Event("resize"));
    });
  }

  function bindFullscreenControls() {
    document.getElementById("lb-exit-fullscreen")?.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      exitFullscreen();
    });
    document.addEventListener("keydown", (event) => {
      if (event.key !== "Escape" || state.viewport !== "fullscreen") return;
      event.preventDefault();
      exitFullscreen();
    });
  }

  function bindPaneResizer() {
    const body = document.querySelector(".ms-lb-body");
    const side = document.querySelector(".ms-lb-side");
    const resizer = document.getElementById("lb-pane-resizer");
    if (!body || !side || !resizer) return;

    const saved = Number(localStorage.getItem(BUILDER_SIDE_WIDTH_KEY));
    if (Number.isFinite(saved) && saved > 0) {
      applyBuilderSideWidth(saved);
    } else {
      applyBuilderSideWidth(side.getBoundingClientRect().width || BUILDER_SIDE_DEFAULT);
    }

    let dragging = false;
    let startX = 0;
    let startWidth = 0;

    const onPointerMove = (event) => {
      if (!dragging) return;
      const delta = event.clientX - startX;
      const next = clampBuilderSideWidth(startWidth + delta, body.getBoundingClientRect().width);
      body.style.setProperty("--ms-lb-side-w", next + "px");
      event.preventDefault();
    };

    const stopDrag = () => {
      if (!dragging) return;
      dragging = false;
      document.body.classList.remove("ms-lb-pane-resizing");
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", stopDrag);
      window.removeEventListener("pointercancel", stopDrag);
      const width = side.getBoundingClientRect().width;
      if (Number.isFinite(width) && width > 0) {
        localStorage.setItem(BUILDER_SIDE_WIDTH_KEY, String(Math.round(width)));
      }
    };

    resizer.addEventListener("pointerdown", (event) => {
      if (event.button !== 0) return;
      dragging = true;
      startX = event.clientX;
      startWidth = side.getBoundingClientRect().width;
      document.body.classList.add("ms-lb-pane-resizing");
      resizer.setPointerCapture?.(event.pointerId);
      window.addEventListener("pointermove", onPointerMove);
      window.addEventListener("pointerup", stopDrag);
      window.addEventListener("pointercancel", stopDrag);
      event.preventDefault();
    });

    resizer.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      const step = event.shiftKey ? 24 : 12;
      const dir = event.key === "ArrowLeft" ? -1 : 1;
      const current = side.getBoundingClientRect().width || BUILDER_SIDE_MIN;
      const next = clampBuilderSideWidth(current + dir * step, body.getBoundingClientRect().width);
      body.style.setProperty("--ms-lb-side-w", next + "px");
      localStorage.setItem(BUILDER_SIDE_WIDTH_KEY, String(next));
      event.preventDefault();
    });
  }

  function bindToolbar() {
    syncMvpAccessUi();
    document.getElementById("preview-gen-error-retry")?.addEventListener("click", () => {
      clearPreviewGenError();
      setError("");
      void generate({ fromFinder: !!state.fromFinder || hasFreshLeadIntake() });
    });
    document.querySelectorAll(".is-mode").forEach((btn) => {
      btn.addEventListener("click", async () => {
        if (state.mode === "code") {
          state.html = document.getElementById("code-editor")?.value || state.html;
        } else if (state.mode === "edit") {
          flushEditHtmlToState();
          void flushEditAutosaveNow();
        }
        const next = btn.dataset.mode;
        if (next === "edit" && !(state.html && state.html.trim())) {
          setError("Generate a site first, then use Edit.");
          return;
        }
        if (next === "code" && !(state.html && state.html.trim())) {
          setError("Generate a site first, then view code.");
          return;
        }
        state.mode = next;
        updatePreview();
      });
    });
    document.querySelectorAll(".is-vp").forEach((btn) => {
      btn.addEventListener("click", (event) => {
        event.preventDefault();
        const vp = btn.dataset.vp;
        if (vp === "fullscreen" && state.viewport === "fullscreen") {
          exitFullscreen();
          return;
        }
        if (vp !== "fullscreen" && vp === state.viewport) {
          resetViewportSize(vp);
          return;
        }
        if (state.mode === "code") {
          state.mode = "preview";
          setViewport(vp);
          updatePreview();
          return;
        }
        if (state.mode === "edit") {
          flushEditHtmlToState();
          editState.skipRewrite = true;
          setViewport(vp);
          positionEditToolbar();
          return;
        }
        setViewport(vp);
        if (vp === "fullscreen") {
          // updatePreview can re-park/size before the fullscreen class settles on mobile.
          syncFullscreenUi();
          applyPreviewViewportSize();
          return;
        }
        updatePreview();
      });
    });
    const priceInput = document.getElementById("lb-price-input");
    if (priceInput) {
      const commitPriceInput = () => {
        const parsed = parsePriceInput(priceInput.value);
        if (parsed == null) {
          syncPriceUi({ syncInput: true });
          return;
        }
        setPriceCents(parsed, { persist: true, syncInput: true });
      };
      priceInput.addEventListener("input", () => {
        const parsed = parsePriceInput(priceInput.value);
        if (parsed == null) {
          syncPriceUi({ syncInput: false });
          return;
        }
        setPriceCents(parsed, { persist: false, syncInput: false });
      });
      priceInput.addEventListener("change", commitPriceInput);
      priceInput.addEventListener("blur", commitPriceInput);
      priceInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          commitPriceInput();
          priceInput.blur();
        }
      });
      priceInput.addEventListener("focus", () => {
        // Stop any in-flight count-up so the user can edit immediately.
        cancelPriceCountUp();
        priceInput.select();
      });
    }
    if (hasPendingProjectLoad()) {
      cancelPriceCountUp();
      const inputEl = document.getElementById("lb-price-input");
      if (inputEl && document.activeElement !== inputEl) inputEl.value = "";
    } else {
      syncPriceUi({ animate: true });
    }
    document.getElementById("code-editor")?.addEventListener("input", () => {
      state.html = document.getElementById("code-editor").value;
      syncPublishLiveUi();
    });
    document.getElementById("btn-download-html")?.addEventListener("click", downloadHtml);
    document.getElementById("btn-qr-code")?.addEventListener("click", () => {
      void openQrBusinessCard();
    });
    document.getElementById("btn-flyer")?.addEventListener("click", () => {
      void openWebsiteFlyer();
    });
    document.getElementById("btn-contact-owner")?.addEventListener("click", contactOwner);
    document.getElementById("btn-publish-top")?.addEventListener("click", publish);
    document.getElementById("lb-payment-policy-agree")?.addEventListener("change", () => {
      setPublishEnabled();
      const settingsPublish = document.getElementById("lb-set-publish");
      if (settingsPublish) settingsPublish.disabled = !canPublishSite();
    });
    document.getElementById("btn-redesign-top")?.addEventListener("click", () => {
      void redesignSite();
    });
    document.getElementById("btn-unpublish-top")?.addEventListener("click", unpublish);
    document.getElementById("btn-dev-unlock-top")?.addEventListener("click", () => {
      void simulateDevUnlock();
    });
    document.getElementById("btn-delete-top")?.addEventListener("click", () => {
      void deleteProject();
    });
    document.getElementById("lb-live-banner-close")?.addEventListener("click", () => dismissLiveBanner());
    document.getElementById("lb-offline-banner-close")?.addEventListener("click", () => dismissOfflineBanner());
  }

  function startFinderGenerateOnce() {
    if (generateBootStarted) return;
    generateBootStarted = true;
    beginFinderGenerateUi();
    void generate({ fromFinder: true });
  }

  /** Resume a durable server job after leaving Builder / Finder mid-generate. */
  async function resumeStoredGenerationIfNeeded() {
    if (generateInFlight || generateBootStarted) return false;
    const inflight = readGenInflight();
    if (!inflight?.requestId || inflight.redesign) return false;

    // Prefer finishing an already-done job without starting a new one.
    try {
      const base = workerUrl();
      if (!base) return false;
      const headers = await authHeaders();
      const activeRes = await fetch(base + "/generate/active", {
        headers,
        cache: "no-store",
      });
      const active = await activeRes.json().catch(() => ({}));
      if (activeRes.ok && !active.active) {
        const statusRes = await fetch(
          base + "/generate/status?requestId=" + encodeURIComponent(inflight.requestId),
          { headers, cache: "no-store" }
        );
        const statusData = await statusRes.json().catch(() => ({}));
        if (statusRes.ok && statusData.html) {
          generateBootStarted = true;
          beginFinderGenerateUi();
          generateInFlight = true;
          try {
            if (statusData.credits) {
              state.totalCredits = Number(statusData.credits.totalCredits) || 0;
              document.dispatchEvent(
                new CustomEvent("ms:credits-changed", { detail: statusData.credits })
              );
            }
            state.projectId = statusData.projectId || state.projectId;
            const html = ensureMobileFriendlyHtml(statusData.html || "");
            history.replaceState({}, "", editorPageUrl({ project_id: state.projectId }));
            await revealGeneratedSite(html, {
              status: "Generated. Watermark is on until payment.",
            });
            clearGenInflight();
            void loadProject(state.projectId).catch(() => {});
          } finally {
            generateInFlight = false;
            syncBuilderChannelGenerating();
          }
          return true;
        }
        // No active server job and no finished payload - drop the stale lock.
        clearGenInflight();
        return false;
      }
      if (activeRes.ok && active.active && active.requestId) {
        writeGenInflight({
          ...inflight,
          requestId: String(active.requestId),
          startedAt: inflight.startedAt || Date.now(),
        });
      }
    } catch (_) {
      /* fall through to resume generate() */
    }

    generateBootStarted = true;
    if (inflight.leadId) state.leadId = inflight.leadId;
    if (inflight.projectId) state.projectId = inflight.projectId;
    state.fromFinder = true;
    beginFinderGenerateUi();
    void generate({ fromFinder: true, resume: true });
    return true;
  }

  async function bootBuilderForm() {
    bindOnboard();
    setBuilderMode("google");
    document.addEventListener("ms:credits-changed", (e) => {
      applySubscriptionFromBalance(e.detail);
    });

    const p = params();
    if (p.get("project_id") || hasFreshLeadIntake(p)) {
      redirectToEditor();
      return;
    }

    if (document.body.dataset.msAuthFired !== "1") {
      await new Promise((resolve) => {
        window.StudioBoot?.whenAuthReady?.(resolve) ?? resolve();
      });
    }

    window.addEventListener("pagehide", () => {
      if (generateAbort) return;
      clearBuilderForNextVisit();
    });

    clearBuilderForNextVisit();
    showOnboardStep(1);
    setBuilderMode(state.builderMode || "google");
    await resumeGithubConnect(p);
    updateOnboardContinue();

    requestAnimationFrame(() => {
      clearBuilderForNextVisit();
      updateOnboardContinue();
    });
    window.setTimeout(() => {
      clearBuilderForNextVisit();
      updateOnboardContinue();
    }, 250);

    const maps = document.getElementById("onb-maps")?.value?.trim();
    if (maps && isLooseLink(maps)) void scrapeMapsLink();
    else if (isManualComplete()) updateOnboardContinue();
  }

  async function bootEditor() {
    syncBuilderShellLayout();
    bindNavSwitch();
    bindFullscreenControls();
    bindPreviewChromeActions();
    bindPreviewViewportResizer();
    bindPaneResizer();
    bindToolbar();
    bindQrBusinessCardUi();
    bindWebsiteFlyerUi();
    bindUnpublishConfirm();
    bindDeleteConfirm();
    bindRedesignConfirm();
    bindSiteSettings();
    document.addEventListener("ms:credits-changed", (e) => {
      applySubscriptionFromBalance(e.detail);
    });

    // Finder swipe: show preparing progress before any auth wait so preview is never blank.
    const projectIdEarly = params().get("project_id");
    const finderEarly = !projectIdEarly && hasFreshLeadIntake();
    if (finderEarly) {
      state.fromFinder = true;
      state.autoGeneratePending = params().get("auto_generate") !== "0";
      setBuilderPhase("workspace");
      beginFinderGenerateUi();
      intakeFromQuery();
      hydrateIntakeFromFinderUrl();
    }

    // Wait briefly for shell auth so project load / generate has a session.
    // Finder handoff uses a shorter wait - generate must start ASAP.
    if (document.body.dataset.msAuthFired !== "1") {
      await new Promise((resolve) => {
        window.StudioBoot?.whenAuthReady?.(resolve) ?? resolve();
      });
    }
    const [bootUser, profile] = await Promise.all([
      window.StudioAuth.getUser(),
      window.StudioAuth.getProfile(),
    ]);
    state.userId = bootUser?.id || "";
    state.profile = profile;
    syncBuilderOnboardedFromProfile(state.profile);
    await inferBuilderOnboardedFromProjects();
    await syncMvpFromProfile(state.profile);
    // Wipe blank editor visits on leave / bfcache restore. Never wipe while
    // opening a project_id or Finder swipe handoff (tab switches would blank the editor).
    window.addEventListener("pagehide", () => {
      // Don't wipe durable / in-flight generation - mobile fires pagehide on tab switch.
      if (generateAbort || readGenInflight()?.requestId) return;
      if (state.mode === "edit" && state.projectId) {
        flushEditHtmlToState();
      }
      if (hasOpenProject() || hasFinderHandoff()) return;
      clearBuilderForNextVisit();
    });
    window.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden" && state.mode === "edit") {
        void flushEditAutosaveNow();
      }
    });
    window.addEventListener("pageshow", (e) => {
      if (
        e.persisted &&
        !hasOpenProject() &&
        !hasFinderHandoff() &&
        !hasFreshLeadIntake() &&
        !generateAbort &&
        !readGenInflight()?.requestId
      ) {
        clearBuilderForNextVisit();
        setBuilderPhase("workspace");
        updatePreview();
      }
      if (e.persisted && readGenInflight()?.requestId) {
        void resumeStoredGenerationIfNeeded();
      }
    });
    const projectId = params().get("project_id");
    const finderHandoff = hasFreshLeadIntake();
    // URL-first: always paint the editor workspace.
    if (projectId || finderHandoff) setBuilderPhase("workspace");
    // Fresh blank visits only - never clear before Finder intake (wipes pick + flags).
    if (!projectId && !finderHandoff && !readGenInflight()?.requestId) {
      clearBuilderForNextVisit();
    }
    const fromFinder = intakeFromQuery();
    hydrateIntakeFromBuilderHandoff();
    const inflightEarly = readGenInflight();
    if (!state.leadId && inflightEarly?.leadId) state.leadId = inflightEarly.leadId;
    // Finder -> Editor: claim this lead so it stays hidden in Business Finder.
    if ((state.fromFinder || inflightEarly?.leadId) && state.leadId) {
      try {
        const key = "ms_lf_claimed_v1";
        const raw = JSON.parse(localStorage.getItem(key) || "{}");
        const map = raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
        const id = String(state.leadId).trim();
        if (id && !map[id]) {
          map[id] = {
            id,
            name: businessValue("businessName") || "",
            at: new Date().toISOString(),
            from: "editor",
          };
          localStorage.setItem(key, JSON.stringify(map));
        }
      } catch (_) {
        /* ignore */
      }
    }
    // Returning after slide-to-generate + leave: pick up the durable server job.
    if (!projectId && (await resumeStoredGenerationIfNeeded())) {
      return;
    }
    const skipSetup =
      !projectId &&
      state.fromFinder &&
      !!(businessValue("businessName") || state.leadId || businessValue("mapsUrl"));

    setBuilderPhase("workspace");
    if (params().get("paid") === "1" && projectId) {
      setStatus("Payment received - removing watermark...");
      const sessionId = String(params().get("session_id") || "").trim();
      if (sessionId.startsWith("cs_") && workerUrl()) {
        try {
          const res = await fetch(workerUrl() + "/fulfill-go-live", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ projectId, sessionId }),
          });
          const data = await res.json().catch(() => ({}));
          if (!res.ok) throw new Error(data.error || "Unlock failed");
          const amount = String(data.receipt?.amountLabel || "").trim();
          const hosting = String(data.receipt?.hostingLabel || "").trim();
          const bought = amount
            ? "We received " + amount + " for this website" + (hosting ? " and hosting at " + hosting : "") + "."
            : "Payment confirmed for this website.";
          window.StudioToast?.success?.(
            data.redeployed ? bought + " The watermark is off and the live site is updated." : bought + " The watermark is off."
          );
        } catch (e) {
          window.StudioToast?.error?.(e.message || "Could not unlock after payment");
        }
      }
      try {
        const url = new URL(location.href);
        url.searchParams.delete("paid");
        url.searchParams.delete("session_id");
        history.replaceState({}, "", url.pathname + url.search + url.hash);
      } catch (_) {
        /* ignore */
      }
    }
    if (projectId) {
      try {
        setStatus("Loading project...");
        document.body.classList.add("ms-lb-project-loading");
        syncEmptyState();
        await loadProject(projectId);
        // Existing projects always open in the editor - even with empty HTML.
        state.onboardDone = true;
        setBuilderPhase("workspace");
        setStatus("");
        updateEmptyCopy(fromFinder);
        updatePreview();
        schedulePreviewRepaint();
        // Empty project - resume durable job if any, otherwise generate.
        if (!(state.html && String(state.html).trim())) {
          const biz =
            businessValue("businessName") ||
            state.project?.business_name ||
            String(params().get("name") || "").trim();
          if (await resumeStoredGenerationIfNeeded()) {
            /* resumed */
          } else if (biz) {
            if (!businessValue("businessName")) setBusinessValue("businessName", biz);
            state.fromFinder = true;
            startFinderGenerateOnce();
          } else {
            setError("This project has no website yet. Use Builder to add business details, then generate.");
          }
        } else {
          // Site already exists - drop a leftover keep-building lock.
          clearGenInflight();
        }
      } catch (e) {
        setBuilderPhase("workspace");
        state.onboardDone = false;
        setError(e.message || "Could not open project");
        window.StudioToast?.error?.(e.message || "Could not open project");
        updateEmptyCopy(false);
        updatePreview();
      } finally {
        document.body.classList.remove("ms-lb-project-loading");
        syncEmptyState();
      }
    } else if (skipSetup || finderHandoff || finderEarly || params().get("from_builder") === "1") {
      state.onboardDone = false;
      setBuilderPhase("workspace");
      const fromBuilderHandoff = params().get("from_builder") === "1";
      const shouldAutoGen =
        fromBuilderHandoff ||
        finderEarly ||
        state.autoGeneratePending ||
        params().get("auto_generate") === "1" ||
        params().get("from_finder") === "1" ||
        !!state.fromFinder ||
        !!finderHandoff;
      if (shouldAutoGen) {
        state.autoGeneratePending = false;
        if (fromBuilderHandoff) {
          if (!generateBootStarted) {
            generateBootStarted = true;
            beginFinderGenerateUi();
            void generate({ fromOnboard: true });
          }
        } else {
          state.fromFinder = true;
          startFinderGenerateOnce();
        }
      } else {
        updateEmptyCopy(!!state.fromFinder);
        updatePreview();
      }
    } else {
      state.onboardDone = false;
      setBuilderPhase("workspace");
      updateEmptyCopy(fromFinder);
      updatePreview();
    }
  }

  async function boot() {
    if (isBuilderFormPage()) return bootBuilderForm();
    return bootEditor();
  }

  boot();
})();
