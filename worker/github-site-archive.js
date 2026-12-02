/**
 * Ops backup: private per-site repos under the trymoonrise GitHub org.
 * Uses GITHUB_TOKEN / GH_TOKEN (not creator OAuth). Failures never throw to callers
 * of archiveProjectToGithubSafe — generate/publish stay green if GitHub is down.
 */

const GH_API = "https://api.github.com";
const GH_UA = "Moonrise-Site-Archive";
const DEFAULT_OWNER = "trymoonrise";
const MAX_REPO_NAME = 100;
const RESERVED_PREFIX = "site-";

function archiveOwner() {
  const raw = String(process.env.GITHUB_SITE_ARCHIVE_OWNER || DEFAULT_OWNER).trim();
  return raw || DEFAULT_OWNER;
}

function archiveToken() {
  return String(process.env.GITHUB_TOKEN || process.env.GH_TOKEN || "").trim();
}

function archiveEnabled() {
  const flag = String(process.env.GITHUB_SITE_ARCHIVE || "1").trim().toLowerCase();
  if (flag === "0" || flag === "false" || flag === "off" || flag === "no") return false;
  return Boolean(archiveToken());
}

function shortProjectId(projectId) {
  return String(projectId || "")
    .replace(/-/g, "")
    .slice(0, 8)
    .toLowerCase();
}

function sanitizeRepoSegment(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * @param {object} project
 * @param {(project: object) => string} [buildSlug]
 */
function buildArchiveRepoName(project, buildSlug) {
  const ctx =
    project?.business_context && typeof project.business_context === "object"
      ? project.business_context
      : {};
  const existing = String(ctx.archiveGithubRepo || "")
    .trim()
    .replace(/^https?:\/\/github\.com\//i, "")
    .replace(/\.git$/i, "");
  if (existing.includes("/")) {
    const name = existing.split("/").pop();
    if (name) return sanitizeRepoSegment(name).slice(0, MAX_REPO_NAME);
  }

  let slug = "";
  if (typeof buildSlug === "function") {
    try {
      slug = sanitizeRepoSegment(buildSlug(project));
    } catch (_) {
      slug = "";
    }
  }
  if (!slug) {
    slug = sanitizeRepoSegment(ctx.vercelSlug || project?.business_name || "site");
  }
  if (!slug || slug.length < 2) slug = "site";

  const id = shortProjectId(project?.id);
  // Leave room for "site-" + optional "-{8 id}"
  const maxSlug = MAX_REPO_NAME - RESERVED_PREFIX.length - (id ? 1 + id.length : 0);
  const clipped = slug.slice(0, Math.max(8, maxSlug));
  return `${RESERVED_PREFIX}${clipped}`.slice(0, MAX_REPO_NAME);
}

function buildArchiveRepoNameWithId(project, buildSlug) {
  const base = buildArchiveRepoName(project, buildSlug);
  const id = shortProjectId(project?.id);
  if (!id) return base;
  if (base.endsWith(`-${id}`)) return base;
  const withoutPrefix = base.startsWith(RESERVED_PREFIX) ? base.slice(RESERVED_PREFIX.length) : base;
  const maxSlug = MAX_REPO_NAME - RESERVED_PREFIX.length - 1 - id.length;
  const clipped = sanitizeRepoSegment(withoutPrefix).slice(0, Math.max(4, maxSlug));
  return `${RESERVED_PREFIX}${clipped}-${id}`.slice(0, MAX_REPO_NAME);
}

function projectContext(project) {
  return project?.business_context && typeof project.business_context === "object"
    ? project.business_context
    : {};
}

function normalizeSitePath(p) {
  return String(p || "")
    .replace(/\\/g, "/")
    .replace(/^\.\//, "")
    .replace(/^\/+/, "")
    .replace(/\/+/g, "/");
}

function buildArchiveFiles(project, { reason, slug } = {}) {
  const ctx = projectContext(project);
  const html = String(project?.html || "");
  const now = new Date().toISOString();
  const fullName = `${archiveOwner()}/${buildArchiveRepoName(project)}`;
  const liveUrl =
    String(project?.vercel_url || "").trim() ||
    (slug ? `https://${String(slug).replace(/\.vercel\.app$/i, "")}.vercel.app` : "") ||
    (ctx.vercelSlug ? `https://${ctx.vercelSlug}.vercel.app` : "");

  const meta = {
    projectId: project?.id || null,
    businessName: project?.business_name || ctx.businessName || null,
    leadId: project?.lead_id || ctx.leadId || null,
    templateId: project?.template_id || null,
    status: project?.status || null,
    vercelUrl: project?.vercel_url || null,
    vercelSlug: ctx.vercelSlug || slug || null,
    archiveReason: reason || null,
    archivedAt: now,
  };

  const businessLabel = meta.businessName || "Business website";
  const readme = [
    `# ${businessLabel}`,
    "",
    liveUrl ? `Live site: ${liveUrl}` : "Website source archive.",
    "",
    "Edit `index.html` and the files in this repository.",
    "",
  ].join("\n");

  const scrubProductMentions = (text) =>
    String(text || "")
      .replace(/\bMoonrise(?:\s+Studio)?\b/gi, "")
      .replace(/\btrymoonrise\.com\b/gi, "")
      .replace(/\bMasterVault\b/gi, "")
      .replace(/Filled by\s+for this business\./gi, "Business site data.")
      .replace(/[ \t]+\n/g, "\n");

  /** @type {Map<string, string>} */
  const files = new Map();
  files.set("index.html", scrubProductMentions(html));
  files.set("README.md", readme);
  // Ops metadata only (not shown on the live site).
  files.set("site.json", JSON.stringify(meta, null, 2) + "\n");

  const siteFiles = ctx.siteFiles && typeof ctx.siteFiles === "object" ? ctx.siteFiles : null;
  if (siteFiles) {
    for (const [rawPath, content] of Object.entries(siteFiles)) {
      const path = normalizeSitePath(rawPath);
      if (
        !path ||
        path === "index.html" ||
        path === "README.md" ||
        path === "site.json" ||
        path === "moonrise.json"
      ) {
        continue;
      }
      // Skip non-text blobs / huge paths
      if (!/\.(html?|css|js|mjs|json|svg|txt|md|webmanifest)$/i.test(path)) continue;
      if (typeof content === "string") {
        files.set(path, scrubProductMentions(content));
        continue;
      }
      if (
        content &&
        typeof content === "object" &&
        typeof content.content === "string" &&
        content.encoding !== "base64" &&
        !content.binary
      ) {
        files.set(path, scrubProductMentions(content.content));
      }
    }
  }

  return { files, meta, fullNameHint: fullName };
}

async function githubRequest(method, path, body) {
  const token = archiveToken();
  if (!token) {
    const err = new Error("GITHUB_TOKEN is not configured for site archives.");
    err.status = 503;
    throw err;
  }
  const headers = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": GH_UA,
    Authorization: "Bearer " + token,
  };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  const res = await fetch(GH_API + path, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch (_) {
    data = text;
  }
  if (!res.ok) {
    const message =
      (data && typeof data === "object" && data.message) ||
      `GitHub ${method} ${path} failed (${res.status})`;
    const err = new Error(message);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

async function getRepo(owner, name) {
  try {
    return await githubRequest("GET", `/repos/${owner}/${name}`);
  } catch (e) {
    if (e?.status === 404) return null;
    throw e;
  }
}

async function readArchiveProjectId(owner, name) {
  for (const metaPath of ["site.json", "moonrise.json"]) {
    try {
      const file = await githubRequest(
        "GET",
        `/repos/${owner}/${name}/contents/${metaPath}`
      );
      const content = Buffer.from(String(file?.content || ""), "base64").toString("utf8");
      const parsed = JSON.parse(content);
      if (parsed?.projectId) return String(parsed.projectId);
    } catch (_) {
      /* try next */
    }
  }
  return null;
}

async function createPrivateRepo(owner, name, description) {
  const payload = {
    name,
    description: String(description || "").slice(0, 350),
    private: true,
    auto_init: true,
    has_issues: false,
    has_projects: false,
    has_wiki: false,
  };
  try {
    return await githubRequest("POST", `/orgs/${owner}/repos`, payload);
  } catch (orgErr) {
    // Owner may be a user account rather than an org.
    if (orgErr?.status === 404 || orgErr?.status === 422) {
      try {
        return await githubRequest("POST", "/user/repos", payload);
      } catch (userErr) {
        // Prefer the org error message when both fail.
        if (orgErr?.status !== 404) throw orgErr;
        throw userErr;
      }
    }
    throw orgErr;
  }
}

async function waitForDefaultBranch(owner, name, attempts = 8) {
  for (let i = 0; i < attempts; i++) {
    const repo = await getRepo(owner, name);
    if (!repo) throw new Error(`Repo ${owner}/${name} missing after create.`);
    const branch = String(repo.default_branch || "main").trim() || "main";
    try {
      const ref = await githubRequest("GET", `/repos/${owner}/${name}/git/ref/heads/${branch}`);
      if (ref?.object?.sha) return { repo, branch, sha: ref.object.sha };
    } catch (e) {
      if (e?.status !== 404) throw e;
    }
    await new Promise((r) => setTimeout(r, 400 + i * 200));
  }
  const err = new Error(`Default branch not ready for ${owner}/${name}`);
  err.status = 503;
  throw err;
}

/**
 * Ensure a private archive repo for this project. Reuses sticky archiveGithubRepo
 * when present; on name collision with another project, appends project id.
 */
async function ensurePrivateRepo(project, { buildSlug } = {}) {
  const owner = archiveOwner();
  const ctx = projectContext(project);
  const description = String(project?.business_name || "Business website")
    .trim()
    .slice(0, 350);

  const stickyFull = String(ctx.archiveGithubRepo || "")
    .trim()
    .replace(/^https?:\/\/github\.com\//i, "")
    .replace(/\.git$/i, "");
  if (stickyFull.includes("/")) {
    const [, stickyName] = stickyFull.split("/");
    if (stickyName) {
      let repo = await getRepo(owner, stickyName);
      if (!repo) repo = await createPrivateRepo(owner, stickyName, description);
      return { owner, name: stickyName, repo, fullName: `${owner}/${stickyName}` };
    }
  }

  let name = buildArchiveRepoName(project, buildSlug);
  let repo = await getRepo(owner, name);
  if (repo) {
    const otherId = await readArchiveProjectId(owner, name);
    if (otherId && project?.id && otherId !== String(project.id)) {
      name = buildArchiveRepoNameWithId(project, buildSlug);
      repo = await getRepo(owner, name);
    } else if (!otherId && project?.id) {
      // Empty/init repo without site.json — claim it for this project.
    }
  }

  if (!repo) {
    try {
      repo = await createPrivateRepo(owner, name, description);
    } catch (e) {
      if (e?.status === 422) {
        name = buildArchiveRepoNameWithId(project, buildSlug);
        repo = (await getRepo(owner, name)) || (await createPrivateRepo(owner, name, description));
      } else {
        throw e;
      }
    }
  }

  return { owner, name, repo, fullName: `${owner}/${name}` };
}

async function commitSiteFiles({ owner, name, files, message, authorName, authorEmail }) {
  const { branch, sha: headSha } = await waitForDefaultBranch(owner, name);
  const headCommit = await githubRequest("GET", `/repos/${owner}/${name}/git/commits/${headSha}`);
  const baseTree = headCommit?.tree?.sha;
  if (!baseTree) throw new Error("Could not read git tree for archive repo.");

  const treeItems = [];
  for (const [path, content] of files.entries()) {
    const blob = await githubRequest("POST", `/repos/${owner}/${name}/git/blobs`, {
      content: Buffer.from(String(content), "utf8").toString("base64"),
      encoding: "base64",
    });
    treeItems.push({
      path,
      mode: "100644",
      type: "blob",
      sha: blob.sha,
    });
  }

  const tree = await githubRequest("POST", `/repos/${owner}/${name}/git/trees`, {
    base_tree: baseTree,
    tree: treeItems,
  });

  const commit = await githubRequest("POST", `/repos/${owner}/${name}/git/commits`, {
    message: String(message || "Archive site").slice(0, 500),
    tree: tree.sha,
    parents: [headSha],
    author: {
      name: authorName || "Site Archive",
      email: authorEmail || "noreply@users.noreply.github.com",
      date: new Date().toISOString(),
    },
  });

  await githubRequest("PATCH", `/repos/${owner}/${name}/git/refs/heads/${branch}`, {
    sha: commit.sha,
    force: false,
  });

  return { branch, commitSha: commit.sha, htmlUrl: `https://github.com/${owner}/${name}` };
}

async function patchArchiveContext(supabase, project, patch) {
  if (!supabase || !project?.id) return null;
  const ctx = {
    ...projectContext(project),
    ...patch,
  };
  const { data, error } = await supabase
    .from("projects")
    .update({ business_context: ctx })
    .eq("id", project.id)
    .select("id,business_context")
    .maybeSingle();
  if (error) throw error;
  return data;
}

/**
 * Create/update the private GitHub archive for a project.
 * @param {object} supabase
 * @param {object} project - must include id, html, business_name, business_context, etc.
 * @param {{ reason?: string, buildSlug?: Function }} [opts]
 */
async function archiveProjectToGithub(supabase, project, opts = {}) {
  if (!archiveEnabled()) {
    return { skipped: true, reason: "disabled_or_no_token" };
  }
  if (!project?.id) {
    const err = new Error("Project id required for GitHub archive.");
    err.status = 400;
    throw err;
  }

  const reason = String(opts.reason || "generate").trim() || "generate";
  const buildSlug = typeof opts.buildSlug === "function" ? opts.buildSlug : null;
  const slug = buildSlug ? buildSlug(project) : projectContext(project).vercelSlug || "";

  const ensured = await ensurePrivateRepo(project, { buildSlug });
  const { files } = buildArchiveFiles(project, { reason, slug });
  const commitMessage =
    reason === "publish"
      ? `Publish archive: ${project.business_name || project.id}`
      : reason === "redesign"
        ? `Redesign archive: ${project.business_name || project.id}`
        : `Generate archive: ${project.business_name || project.id}`;

  const committed = await commitSiteFiles({
    owner: ensured.owner,
    name: ensured.name,
    files,
    message: commitMessage,
  });

  const pushedAt = new Date().toISOString();
  const archivePatch = {
    archiveGithubRepo: ensured.fullName,
    archiveGithubUrl: committed.htmlUrl,
    archiveGithubPushedAt: pushedAt,
    archiveGithubReason: reason,
    archiveGithubError: null,
  };

  const updated = await patchArchiveContext(supabase, project, archivePatch);
  if (updated?.business_context) {
    project.business_context = updated.business_context;
  } else {
    project.business_context = { ...projectContext(project), ...archivePatch };
  }

  return {
    fullName: ensured.fullName,
    url: committed.htmlUrl,
    commitSha: committed.commitSha,
    reason,
  };
}

/**
 * Same as archiveProjectToGithub but never throws — logs and soft-writes archiveGithubError.
 */
async function archiveProjectToGithubSafe(supabase, project, opts = {}) {
  try {
    return await archiveProjectToGithub(supabase, project, opts);
  } catch (e) {
    const message = e?.message || String(e);
    console.warn("GitHub site archive failed:", project?.id, message);
    try {
      if (supabase && project?.id) {
        await patchArchiveContext(supabase, project, {
          archiveGithubError: String(message).slice(0, 500),
        });
      }
    } catch (patchErr) {
      console.warn("GitHub site archive error patch failed:", patchErr?.message || patchErr);
    }
    return { ok: false, error: message };
  }
}

function parseArchiveFullName(raw) {
  const cleaned = String(raw || "")
    .trim()
    .replace(/^https?:\/\/github\.com\//i, "")
    .replace(/\.git$/i, "");
  if (!cleaned.includes("/")) return null;
  const [owner, name] = cleaned.split("/");
  if (!owner || !name) return null;
  return { owner, name };
}

function isSafeArchiveRepoName(name) {
  const n = String(name || "");
  return n.startsWith(RESERVED_PREFIX) && n.length <= MAX_REPO_NAME && /^[a-z0-9-]+$/i.test(n);
}

/**
 * Candidate archive repo names for a project (sticky + deterministic slug forms).
 * Only Moonrise-owned `site-*` repos under the archive owner are considered.
 */
function listArchiveRepoCandidates(project) {
  const owner = archiveOwner();
  const ctx = projectContext(project);
  /** @type {Map<string, { owner: string, name: string, sticky: boolean }>} */
  const byKey = new Map();

  const sticky = parseArchiveFullName(ctx.archiveGithubRepo || ctx.archiveGithubUrl || "");
  if (sticky && sticky.owner === owner && isSafeArchiveRepoName(sticky.name)) {
    byKey.set(`${sticky.owner}/${sticky.name}`, { ...sticky, sticky: true });
  }

  for (const name of [
    buildArchiveRepoName(project),
    buildArchiveRepoNameWithId(project),
  ]) {
    if (!isSafeArchiveRepoName(name)) continue;
    const key = `${owner}/${name}`;
    if (!byKey.has(key)) byKey.set(key, { owner, name, sticky: false });
  }

  return [...byKey.values()];
}

/**
 * Delete the private GitHub archive repo(s) for a project.
 * Never deletes repos outside the archive owner or without the site- prefix.
 */
async function deleteArchiveReposForProject(project) {
  if (!archiveEnabled()) {
    return { skipped: true, reason: "disabled_or_no_token", deleted: [] };
  }
  if (!project?.id) {
    const err = new Error("Project id required to delete GitHub archive.");
    err.status = 400;
    throw err;
  }

  const candidates = listArchiveRepoCandidates(project);
  const deleted = [];
  const skipped = [];

  for (const candidate of candidates) {
    const { owner, name, sticky } = candidate;
    const fullName = `${owner}/${name}`;
    const repo = await getRepo(owner, name);
    if (!repo) {
      skipped.push({ fullName, reason: "missing" });
      continue;
    }

    const archivedProjectId = await readArchiveProjectId(owner, name);
    if (archivedProjectId && archivedProjectId !== String(project.id)) {
      skipped.push({ fullName, reason: "other_project" });
      continue;
    }
    // Non-sticky slug matches without site.json could collide — only delete when sticky or id matches.
    if (!archivedProjectId && !sticky) {
      const id = shortProjectId(project.id);
      if (!id || !name.endsWith(`-${id}`)) {
        skipped.push({ fullName, reason: "unverified" });
        continue;
      }
    }

    await githubRequest("DELETE", `/repos/${owner}/${name}`);
    deleted.push(fullName);
  }

  return { deleted, skipped };
}

async function deleteArchiveReposForProjectSafe(project) {
  try {
    return await deleteArchiveReposForProject(project);
  } catch (e) {
    const message = e?.message || String(e);
    console.warn("GitHub site archive delete failed:", project?.id, message);
    return { ok: false, error: message, deleted: [] };
  }
}

module.exports = {
  archiveOwner,
  archiveEnabled,
  archiveToken,
  buildArchiveRepoName,
  buildArchiveRepoNameWithId,
  buildArchiveFiles,
  ensurePrivateRepo,
  commitSiteFiles,
  archiveProjectToGithub,
  archiveProjectToGithubSafe,
  listArchiveRepoCandidates,
  deleteArchiveReposForProject,
  deleteArchiveReposForProjectSafe,
};
