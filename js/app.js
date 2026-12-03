import {
  fetchRepoText,
  fetchRootConfig,
  fetchVersionConfig,
  isPlaceholderConfigured,
  resolveRepoPath,
} from "./github.js";
import { highlightCode, registerVersionTextMate } from "./highlighter.js";
import { renderMarkdownDocument, wrapCodeBlockHtml } from "./markdown.js";
import { renderHomePage, renderInstallationPage } from "./pages.js";
import { initRouter, navigateTo } from "./router.js";
import {
  buildTableOfContents,
  formatDisplayName,
  renderDocsSidebar,
  setupSearchModal,
} from "./ui.js";

const appState = {
  rootConfig: null,
  activeVersionName: "1.0.0",
  versionConfig: null,
  treeNodes: [],
  flatFiles: [],
  topSections: [],
  firstTutorialPath: "Tutorials/README.md",
  lastRoute: null,
};

/**
 * Recursively transforms Config.json `parts` into a sorted tree (ascending by `num`)
 * and builds a flat file index for search, prev/next links, and .vlt + .expected pairing.
 */
function buildPartsIndex(partsObj, parentRelPath = "", sectionTitle = "", parentCategory = "") {
  if (!partsObj || typeof partsObj !== "object") return [];

  const entries = Object.entries(partsObj)
    .map(([key, meta]) => ({ key, ...meta }))
    .sort((a, b) => (a.num ?? 999) - (b.num ?? 999));

  const nodes = [];

  for (const item of entries) {
    const itemTitle = item.key;
    const currentRelPath = resolveRepoPath(parentRelPath, item.path || item.key);
    const currentSection = sectionTitle || itemTitle;
    const currentCategory = item.category || parentCategory;

    if (item.type === "folder") {
      const children = buildPartsIndex(
        item.parts,
        currentRelPath,
        currentSection,
        currentCategory
      );

      // num: 0 file (e.g., README.md) serves as folder landing page
      const landingChild =
        children.find((c) => c.type === "file" && c.num === 0) ||
        children.find((c) => c.type === "file") ||
        children[0];

      const folderNode = {
        id: currentRelPath,
        type: "folder",
        title: itemTitle,
        num: item.num ?? 999,
        grade: item.grade || "",
        description: item.description || "",
        category: currentCategory,
        folderRepoRelPath: currentRelPath,
        landingPath: landingChild
          ? landingChild.type === "folder"
            ? landingChild.landingPath
            : landingChild.repoRelPath
          : currentRelPath,
        children,
      };
      nodes.push(folderNode);
    } else {
      const fileNode = {
        id: currentRelPath,
        type: "file",
        name: itemTitle,
        num: item.num ?? 999,
        grade: item.grade || "",
        description: item.description || "",
        category: currentCategory,
        sectionTitle: currentSection,
        repoRelPath: currentRelPath,
      };
      appState.flatFiles.push(fileNode);
      nodes.push(fileNode);
    }
  }

  return nodes;
}

/**
 * Rewrites all installation links within a container (navbar, footer, home page)
 * to include the active version: #/<version>/installation
 */
function updateInstallationLinks(root = document) {
  const targetHref = `#/${appState.activeVersionName}/installation`;
  root
    .querySelectorAll('a[data-nav="installation"], a[data-install-link], a[href="#/installation"]')
    .forEach((link) => {
      link.dataset.installLink = "true";
      link.setAttribute("href", targetHref);
    });
}

/**
 * Loads a version's Config.json, registers its TextMate grammar in Shiki, and builds navigation indexes.
 */
async function loadActiveVersion(versionName) {
  const versions = appState.rootConfig?.versions || {};
  const targetName = versions[versionName]
    ? versionName
    : appState.rootConfig?.latest || Object.keys(versions)[0] || "1.0.0";

  const versionEntry = versions[targetName] || {
    PATH: `V${targetName}`,
    config: "Config.json",
    name: targetName,
  };

  appState.activeVersionName = targetName;
  appState.versionConfig = await fetchVersionConfig(versionEntry);

  // Register version-specific TextMate grammar in Shiki
  await registerVersionTextMate(versionEntry.PATH, appState.versionConfig.textmate);

  // Build sorted tree & flat search index
  appState.flatFiles = [];
  appState.treeNodes = buildPartsIndex(appState.versionConfig.parts);

  // Extract top-level sections for Home 2x2 grid & navbar links
  appState.topSections = appState.treeNodes.map((node) => ({
    title: node.title || formatDisplayName(node.name),
    description: node.description,
    grade: node.grade,
    category: node.category,
    landingPath: node.type === "folder" ? node.landingPath : node.repoRelPath,
  }));

  const tutorialsNode = appState.treeNodes.find((n) => n.title === "Tutorials");
  if (tutorialsNode) {
    const firstLesson =
      tutorialsNode.children?.find((c) => c.type === "file" && c.num === 1) ||
      tutorialsNode.children?.find((c) => c.type === "file");
    appState.firstTutorialPath = firstLesson ? firstLesson.repoRelPath : tutorialsNode.landingPath;
  } else if (appState.flatFiles.length > 0) {
    appState.firstTutorialPath = appState.flatFiles[0].repoRelPath;
  }

  updateChromeMetadata();
}

function updateChromeMetadata() {
  const project = appState.rootConfig?.project || "ValtCommand";
  document.getElementById("navProjectName").textContent = project;
  document.getElementById("versionDropdownBtn").textContent = `v${appState.activeVersionName}`;
  document.getElementById("footerVersionText").textContent = `v${appState.activeVersionName} Documentation`;

  const docsLink = document.getElementById("navDocsLink");
  if (docsLink && appState.firstTutorialPath) {
    docsLink.href = `#/${appState.activeVersionName}/${appState.firstTutorialPath}`;
  }

  updateInstallationLinks(document);

  // Populate version selector dropdown
  const menu = document.getElementById("versionDropdownMenu");
  const versions = appState.rootConfig?.versions || {};
  if (menu) {
    menu.innerHTML = Object.values(versions)
      .map(
        (v) => `
        <li>
          <button class="dropdown-item d-flex align-items-center justify-content-between gap-3 ${
            v.name === appState.activeVersionName ? "active" : ""
          }" type="button" data-select-version="${v.name}">
            <span>v${v.name}</span>
            <span class="badge bg-secondary-subtle text-secondary-emphasis">${v.status || ""}</span>
          </button>
        </li>
      `
      )
      .join("");

    menu.querySelectorAll("[data-select-version]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const chosen = btn.dataset.selectVersion;
        if (chosen && chosen !== appState.activeVersionName) {
          await loadActiveVersion(chosen);
          if (appState.lastRoute?.view === "installation") {
            navigateTo(`#/${chosen}/installation`);
          } else {
            navigateTo(`#/${chosen}/${appState.firstTutorialPath}`);
          }
        }
      });
    });
  }
}

/**
 * Finds a matching .expected file in the parts tree for any .vlt example file.
 */
function findMatchingExpectedFile(vltRepoRelPath) {
  if (!vltRepoRelPath.toLowerCase().endsWith(".vlt")) return null;

  const fileName = vltRepoRelPath.split("/").pop();
  const expectedFileName = fileName.replace(/\.vlt$/i, ".expected");
  const sectionPrefix = vltRepoRelPath.split("/")[0];

  // Prefer match inside the same top-level section (e.g., Tutorials/examples or Language-references/exceptions)
  return (
    appState.flatFiles.find(
      (f) => f.name === expectedFileName && f.repoRelPath.startsWith(sectionPrefix + "/")
    ) ||
    appState.flatFiles.find((f) => f.name === expectedFileName) ||
    null
  );
}

/**
 * Renders a documentation file (.md or source code file like .vlt, .cpp, .cmake, .sh)
 */
async function renderDocsView(route) {
  const standaloneEl = document.getElementById("standaloneContainer");
  const docsEl = document.getElementById("docsContainer");
  const articleEl = document.getElementById("docsArticle");
  const sidebarEl = document.getElementById("docsSidebarNav");
  const tocEl = document.getElementById("docsTocNav");
  const mobileSidebarToggle = document.getElementById("mobileSidebarToggle");

  standaloneEl.classList.add("d-none");
  docsEl.classList.remove("d-none");
  mobileSidebarToggle?.classList.remove("d-none");

  if (route.version !== appState.activeVersionName) {
    await loadActiveVersion(route.version);
  }

  const targetRelPath = route.docPath || appState.firstTutorialPath;
  renderDocsSidebar(sidebarEl, appState.treeNodes, appState.activeVersionName, targetRelPath);

  articleEl.innerHTML = `
    <div class="py-5 text-center text-secondary">
      <div class="spinner-border spinner-border-sm me-2" role="status"></div>
      Loading <code>${targetRelPath}</code>...
    </div>
  `;

  try {
    const versionEntry = appState.rootConfig.versions[appState.activeVersionName];
    const fullRepoPath = resolveRepoPath(versionEntry.PATH, targetRelPath);
    const rawContent = await fetchRepoText(fullRepoPath);

    const fileMeta = appState.flatFiles.find((f) => f.repoRelPath === targetRelPath);
    const isMarkdown = /\.md$/i.test(targetRelPath);
    const grade = fileMeta?.grade || "";
    const description = fileMeta?.description || "";
    const fileName = targetRelPath.split("/").pop();

    let bodyHtml = "";

    if (isMarkdown) {
      const renderedMd = await renderMarkdownDocument(rawContent, {
        versionName: appState.activeVersionName,
        versionRepoPath: versionEntry.PATH,
        currentDocRelPath: targetRelPath,
        roadmapFile: appState.rootConfig.roadmap,
      });

      // Extract first H1 from rendered markdown if present so we can attach grade + lead description beneath it
      const tempDiv = document.createElement("div");
      tempDiv.innerHTML = renderedMd;
      const firstH1 = tempDiv.querySelector("h1");
      const pageTitle = firstH1 ? firstH1.textContent : formatDisplayName(fileName);
      if (firstH1) firstH1.remove();

      bodyHtml = `
        <header class="vc-doc-header">
          <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-2">
            <span class="small text-secondary font-monospace">${targetRelPath}</span>
            ${grade ? `<span class="vc-grade-badge vc-grade-${grade.toLowerCase()}">${grade}</span>` : ""}
          </div>
          <h1 class="vc-doc-title">${pageTitle}</h1>
          ${description ? `<p class="vc-doc-lead">${description}</p>` : ""}
        </header>
        <div class="vc-markdown">${tempDiv.innerHTML}</div>
      `;
    } else {
      // Render source files (.vlt, .cpp, CMakeLists.txt, .sh, .expected) with Shiki
      const ext = fileName.includes(".") ? fileName.split(".").pop() : fileName;
      const highlighted = await highlightCode(rawContent, ext);
      const codeBlockHtml = wrapCodeBlockHtml(highlighted, rawContent, fileName);

      // Check for paired .expected output if this is a .vlt example
      let expectedHtml = "";
      const expectedMeta = findMatchingExpectedFile(targetRelPath);
      if (expectedMeta) {
        try {
          const expectedFullPath = resolveRepoPath(versionEntry.PATH, expectedMeta.repoRelPath);
          const expectedText = await fetchRepoText(expectedFullPath);
          const highlightedExpected = await highlightCode(expectedText, "text");
          expectedHtml = `
            <div class="vc-expected-panel">
              <div class="vc-expected-header">
                <span><i class="bi bi-terminal-check me-2"></i>Expected Output (<code>${expectedMeta.name}</code>)</span>
                <a href="#/${appState.activeVersionName}/${expectedMeta.repoRelPath}" class="small text-decoration-none" style="color: inherit;">Open file &rarr;</a>
              </div>
              <div class="vc-code-body">${highlightedExpected}</div>
            </div>
          `;
        } catch {
          // Ignore if .expected cannot be fetched
        }
      }

      bodyHtml = `
        <header class="vc-doc-header">
          <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-2">
            <span class="small text-secondary font-monospace">${targetRelPath}</span>
            ${grade ? `<span class="vc-grade-badge vc-grade-${grade.toLowerCase()}">${grade}</span>` : ""}
          </div>
          <h1 class="vc-doc-title">${fileName}</h1>
          ${description ? `<p class="vc-doc-lead">${description}</p>` : ""}
        </header>
        ${codeBlockHtml}
        ${expectedHtml}
      `;
    }

    // Build Prev / Next pagination across ordered flatFiles
    const currentIdx = appState.flatFiles.findIndex((f) => f.repoRelPath === targetRelPath);
    const prevFile = currentIdx > 0 ? appState.flatFiles[currentIdx - 1] : null;
    const nextFile =
      currentIdx >= 0 && currentIdx < appState.flatFiles.length - 1
        ? appState.flatFiles[currentIdx + 1]
        : null;

    const paginationHtml = `
      <nav class="row g-3 mt-5 pt-4 border-top" aria-label="Page pagination">
        <div class="col-6">
          ${
            prevFile
              ? `<a href="#/${appState.activeVersionName}/${prevFile.repoRelPath}" class="vc-section-card p-3">
                  <span class="small text-secondary mb-1">&larr; Previous</span>
                  <span class="fw-semibold small text-truncate">${formatDisplayName(prevFile.name)}</span>
                </a>`
              : ""
          }
        </div>
        <div class="col-6 text-end">
          ${
            nextFile
              ? `<a href="#/${appState.activeVersionName}/${nextFile.repoRelPath}" class="vc-section-card p-3">
                  <span class="small text-secondary mb-1">Next &rarr;</span>
                  <span class="fw-semibold small text-truncate">${formatDisplayName(nextFile.name)}</span>
                </a>`
              : ""
          }
        </div>
      </nav>
    `;

    articleEl.innerHTML = bodyHtml + paginationHtml;
    buildTableOfContents(articleEl, tocEl);
    window.scrollTo({ top: 0, behavior: "instant" });
  } catch (err) {
    articleEl.innerHTML = `
      <div class="vc-callout vc-callout-warning">
        <h2 class="h5 fw-bold mb-2">Unable to load document</h2>
        <p class="mb-2">${err.message}</p>
        <p class="small text-secondary mb-0">Verify that <code>RAW_BASE_URL</code> in <code>js/config.js</code> points to your public GitHub repository and branch.</p>
      </div>
    `;
    tocEl.innerHTML = "";
  }
}

/**
 * Renders the version-specific Installation page (#/<version>/installation)
 * from the active version's `installation` Markdown file, falling back to the placeholder page.
 */
async function renderInstallationView(route) {
  const standaloneEl = document.getElementById("standaloneContainer");
  const docsEl = document.getElementById("docsContainer");
  document.getElementById("mobileSidebarToggle")?.classList.add("d-none");

  docsEl.classList.add("d-none");
  standaloneEl.classList.remove("d-none");

  if (route.version && route.version !== appState.activeVersionName) {
    await loadActiveVersion(route.version);
  }

  const canonicalHash = `#/${appState.activeVersionName}/installation`;
  if (window.location.hash !== canonicalHash) {
    window.history.replaceState(null, "", canonicalHash);
  }

  const versionEntry = appState.rootConfig?.versions?.[appState.activeVersionName] || {
    PATH: `V${appState.activeVersionName}`,
  };
  const installFile = appState.versionConfig?.installation || versionEntry.installation;

  if (!installFile) {
    standaloneEl.innerHTML = renderInstallationPage(appState);
    window.scrollTo({ top: 0, behavior: "instant" });
    return;
  }

  const fullRepoPath = resolveRepoPath(versionEntry.PATH, installFile);

  standaloneEl.innerHTML = `
    <div class="vc-install-wrap">
      <div class="py-5 text-center text-secondary">
        <div class="spinner-border spinner-border-sm me-2" role="status"></div>
        Loading <code>${fullRepoPath}</code>...
      </div>
    </div>
  `;

  try {
    const mdText = await fetchRepoText(fullRepoPath);
    const rendered = await renderMarkdownDocument(mdText, {
      versionName: appState.activeVersionName,
      versionRepoPath: versionEntry.PATH,
      currentDocRelPath: installFile,
      roadmapFile: appState.rootConfig?.roadmap,
    });

    const statusText = versionEntry.status ? ` &bull; ${versionEntry.status}` : "";

    standaloneEl.innerHTML = `
      <div class="vc-install-wrap">
        <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
          <span class="vc-version-pill">
            <span class="vc-status-dot"></span>
            <span>v${appState.activeVersionName}${statusText}</span>
          </span>
          <span class="small text-secondary font-monospace">${fullRepoPath}</span>
        </div>
        <article class="vc-article vc-markdown">${rendered}</article>
      </div>
    `;
    window.scrollTo({ top: 0, behavior: "instant" });
  } catch (err) {
    standaloneEl.innerHTML = `
      <div class="vc-install-wrap">
        <div class="vc-callout vc-callout-warning">
          <h2 class="h5 fw-bold mb-2">Installation Guide Not Available</h2>
          <p class="mb-0">${err.message}</p>
        </div>
      </div>
    `;
    window.scrollTo({ top: 0, behavior: "instant" });
  }
}

/**
 * Renders the Roadmap page (#/roadmap) from root Config.json's `roadmap` file.
 */
async function renderRoadmapView() {
  const standaloneEl = document.getElementById("standaloneContainer");
  const docsEl = document.getElementById("docsContainer");
  document.getElementById("mobileSidebarToggle")?.classList.add("d-none");

  docsEl.classList.add("d-none");
  standaloneEl.classList.remove("d-none");

  const roadmapFile = appState.rootConfig?.roadmap || "Roadmap.md";
  const versionEntry = appState.rootConfig?.versions?.[appState.activeVersionName] || {
    PATH: `V${appState.activeVersionName}`,
  };

  standaloneEl.innerHTML = `
    <div class="vc-install-wrap">
      <div class="py-5 text-center text-secondary">
        <div class="spinner-border spinner-border-sm me-2" role="status"></div>
        Loading <code>${roadmapFile}</code>...
      </div>
    </div>
  `;

  try {
    const mdText = await fetchRepoText(roadmapFile);
    const rendered = await renderMarkdownDocument(mdText, {
      versionName: appState.activeVersionName,
      versionRepoPath: versionEntry.PATH,
      currentDocRelPath: roadmapFile,
      roadmapFile,
    });

    standaloneEl.innerHTML = `
      <div class="vc-install-wrap">
        <article class="vc-article vc-markdown">${rendered}</article>
      </div>
    `;
    window.scrollTo({ top: 0, behavior: "instant" });
  } catch (err) {
    standaloneEl.innerHTML = `
      <div class="vc-install-wrap">
        <div class="vc-callout vc-callout-warning">
          <h2 class="h5 fw-bold mb-2">Roadmap Not Available</h2>
          <p class="mb-0">${err.message}</p>
        </div>
      </div>
    `;
    window.scrollTo({ top: 0, behavior: "instant" });
  }
}

function updateActiveNav(view) {
  document.querySelectorAll(".vc-nav-link").forEach((link) => {
    link.classList.toggle("active", link.dataset.nav === view);
  });
}

async function handleRouteChange(route) {
  appState.lastRoute = route;
  updateActiveNav(route.view);

  const standaloneEl = document.getElementById("standaloneContainer");
  const docsEl = document.getElementById("docsContainer");
  const mobileSidebarToggle = document.getElementById("mobileSidebarToggle");

  if (route.view === "home") {
    docsEl.classList.add("d-none");
    mobileSidebarToggle?.classList.add("d-none");
    standaloneEl.classList.remove("d-none");
    standaloneEl.innerHTML = renderHomePage(appState);
    updateInstallationLinks(standaloneEl);
    window.scrollTo({ top: 0, behavior: "instant" });
  } else if (route.view === "installation") {
    await renderInstallationView(route);
  } else if (route.view === "roadmap") {
    await renderRoadmapView();
  } else {
    await renderDocsView(route);
  }
}

/**
 * Global delegated click & copy handlers inside rendered content.
 */
function setupContentInteractions() {
  document.addEventListener("click", async (e) => {
    // 1. Copy button on code blocks
    const copyBtn = e.target.closest("[data-copy-code]");
    if (copyBtn) {
      const rawCode = decodeURIComponent(copyBtn.dataset.copyCode);
      await navigator.clipboard.writeText(rawCode);
      const label = copyBtn.querySelector("span");
      const icon = copyBtn.querySelector("i");
      if (label) label.textContent = "Copied!";
      if (icon) icon.className = "bi bi-check2 text-success";
      setTimeout(() => {
        if (label) label.textContent = "Copy";
        if (icon) icon.className = "bi bi-clipboard";
      }, 1800);
      return;
    }

    // 2. Smooth-scroll anchor links inside Markdown
    const anchorLink = e.target.closest("a[data-vc-anchor]");
    if (anchorLink) {
      e.preventDefault();
      const target = document.getElementById(anchorLink.dataset.vcAnchor);
      if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }

    // 3. Internal relative Markdown links (.md, .vlt, .cpp, etc.)
    const internalLink = e.target.closest("a[data-vc-internal]");
    if (internalLink) {
      e.preventDefault();
      const targetHash = internalLink.getAttribute("href");
      const targetAnchor = internalLink.dataset.vcTargetAnchor;
      navigateTo(targetHash);
      if (targetAnchor) {
        setTimeout(() => {
          document.getElementById(targetAnchor)?.scrollIntoView({ behavior: "smooth" });
        }, 250);
      }
      return;
    }

    // 4. Close mobile offcanvas sidebar when a link is selected
    const mobileNavLink = e.target.closest("[data-bs-dismiss-mobile]");
    if (mobileNavLink && window.innerWidth < 992) {
      const offcanvasEl = document.getElementById("docsSidebarOffcanvas");
      const instance = offcanvasEl && bootstrap.Offcanvas.getInstance(offcanvasEl);
      instance?.hide();
    }
  });
}

/**
 * Light / Dark theme switcher with Shiki re-render support.
 */
function setupThemeToggle() {
  const btn = document.getElementById("themeToggleBtn");
  const icon = document.getElementById("themeToggleIcon");
  const saved = localStorage.getItem("vc-theme") || "dark";

  const applyTheme = (theme) => {
    document.documentElement.setAttribute("data-bs-theme", theme);
    if (icon) {
      icon.className = theme === "dark" ? "bi bi-moon-stars-fill" : "bi bi-sun-fill";
    }
  };

  applyTheme(saved);

  btn?.addEventListener("click", async () => {
    const current = document.documentElement.getAttribute("data-bs-theme") || "dark";
    const next = current === "dark" ? "light" : "dark";
    localStorage.setItem("vc-theme", next);
    applyTheme(next);

    // Re-render current route so Shiki code blocks switch between dark and light themes
    if (appState.lastRoute) {
      await handleRouteChange(appState.lastRoute);
    }
  });
}

/**
 * Application Bootstrap
 */
async function bootstrapApp() {
  setupThemeToggle();
  setupContentInteractions();
  setupSearchModal(
    () => appState.flatFiles,
    () => appState.activeVersionName,
    (hash) => navigateTo(hash)
  );

  const bannerEl = document.getElementById("globalAlertBanner");

  if (isPlaceholderConfigured()) {
    bannerEl.classList.remove("d-none");
    bannerEl.innerHTML = `
      <div class="vc-callout vc-callout-warning my-0 py-2 px-3 small">
        <i class="bi bi-exclamation-triangle-fill me-2 text-warning"></i>
        <strong>Repository URL not configured:</strong> Set <code>RAW_BASE_URL</code> in <code>js/config.js</code> to load live documentation from GitHub.
      </div>
    `;
  }

  try {
    appState.rootConfig = await fetchRootConfig();
    await loadActiveVersion(appState.rootConfig.latest || "1.0.0");
  } catch (err) {
    console.error("Failed to initialize ValtCommand configs:", err);
    if (!isPlaceholderConfigured()) {
      bannerEl.classList.remove("d-none");
      bannerEl.innerHTML = `
        <div class="vc-callout vc-callout-warning my-0 py-2 px-3 small">
          <strong>Configuration Error:</strong> ${err.message}
        </div>
      `;
    }
  }

  initRouter(() => appState.activeVersionName, handleRouteChange);
}

bootstrapApp();