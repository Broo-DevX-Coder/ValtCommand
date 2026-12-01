/**
 * Renders the Bootstrap-style Home Landing Page (#/)
 */
export function renderHomePage(state) {
  const { rootConfig, activeVersionName, versionConfig, topSections, firstTutorialPath } = state;
  const versionMeta = rootConfig?.versions?.[activeVersionName] || {};
  const projectName = rootConfig?.project || "ValtCommand";
  const statusText = versionMeta.status || "stable";
  const description =
    versionConfig?.description ||
    versionMeta.description ||
    "A modern, embeddable command & scripting language.";

  const startHref = firstTutorialPath
    ? `#/${activeVersionName}/${firstTutorialPath}`
    : `#/${activeVersionName}/Tutorials/README.md`;

  const sectionIcons = {
    Tutorials: "bi-journal-code",
    "CLI Reference": "bi-terminal",
    "Language References": "bi-book",
    "Embedding Guide": "bi-cpu",
  };

  const cardsHtml = (topSections || [])
    .map((sec) => {
      const iconClass = sectionIcons[sec.title] || "bi-file-earmark-code";
      const targetHref = `#/${activeVersionName}/${sec.landingPath}`;
      const gradeClass = `vc-grade-${(sec.grade || "beginner").toLowerCase()}`;

      return `
        <div class="col-md-6">
          <a href="${targetHref}" class="vc-section-card">
            <div>
              <div class="d-flex align-items-center justify-content-between gap-2 mb-3">
                <div class="vc-section-card-icon">
                  <i class="bi ${iconClass}"></i>
                </div>
                ${sec.grade ? `<span class="vc-grade-badge ${gradeClass}">${sec.grade}</span>` : ""}
              </div>
              <h3 class="h5 fw-bold mb-2">${sec.title}</h3>
              <p class="text-secondary small mb-3">${sec.description || ""}</p>
            </div>
            <div class="d-flex align-items-center gap-1 small fw-semibold vc-gradient-text">
              <span>Explore ${sec.title}</span>
              <i class="bi bi-arrow-right"></i>
            </div>
          </a>
        </div>
      `;
    })
    .join("");

  return `
    <section class="vc-hero text-center px-3">
      <div class="vc-hero-inner">
        <!-- Centered ValtCommand SVG Icon with Brand Glow -->
        <div class="vc-hero-logo-wrap mb-4">
          <svg viewBox="0 0 512 512" width="96" height="96" aria-label="ValtCommand Logo">
            <defs>
              <linearGradient id="vcHeroGrad" x1="15%" y1="15%" x2="85%" y2="85%">
                <stop offset="0%" stop-color="#9BE15D" />
                <stop offset="50%" stop-color="#4FD1C5" />
                <stop offset="100%" stop-color="#19C2D8" />
              </linearGradient>
            </defs>
            <rect width="512" height="512" rx="112" fill="#0E1117" stroke="rgba(255,255,255,0.08)" stroke-width="8" />
            <path d="M 412 184 V 156 A 56 56 0 0 0 356 100 H 156 A 56 56 0 0 0 100 156 V 356 A 56 56 0 0 0 156 412 H 356 A 56 56 0 0 0 412 356 V 328"
                  fill="none" stroke="url(#vcHeroGrad)" stroke-width="44" stroke-linecap="round" />
            <path d="M 192 212 L 244 256 L 192 300"
                  fill="none" stroke="#FFFFFF" stroke-width="34" stroke-linecap="round" stroke-linejoin="round" />
            <line x1="272" y1="300" x2="326" y2="300"
                  stroke="#FFFFFF" stroke-width="34" stroke-linecap="round" />
          </svg>
        </div>

        <!-- Version Status Pill -->
        <div class="mb-3">
          <span class="vc-version-pill">
            <span class="vc-status-dot"></span>
            <span>v${activeVersionName} &bull; ${statusText}</span>
          </span>
        </div>

        <!-- Headline & Version Description -->
        <h1 class="vc-hero-title mb-3">${projectName}</h1>
        <p class="vc-hero-lead mb-4">${description}</p>

        <!-- Bootstrap-Style CTA Buttons -->
        <div class="d-flex flex-wrap justify-content-center align-items-center gap-3">
          <a href="${startHref}" class="btn btn-lg vc-btn-gradient px-4 py-2">
            <i class="bi bi-rocket-takeoff me-2"></i>Get Started / Read Docs
          </a>
          <a href="#/installation" class="btn btn-lg vc-btn-outline px-4 py-2">
            <i class="bi bi-download me-2"></i>Installation
          </a>
          <a href="#/roadmap" class="btn btn-link text-decoration-none fw-semibold px-3 py-2" style="color: var(--vc-cyan);">
            <i class="bi bi-signpost-split me-1"></i>Roadmap
          </a>
        </div>
      </div>
    </section>

    <!-- 2x2 Quick Sections Grid -->
    <section class="container-xxl px-3 px-lg-4 pb-5" style="max-width: 1040px;">
      <div class="row g-4">
        ${cardsHtml}
      </div>
    </section>
  `;
}

/**
 * Renders the Clean Placeholder Installation Page (#/installation)
 */
export function renderInstallationPage(state) {
  const { activeVersionName, topSections } = state;
  const tutorialsSec = (topSections || []).find((s) => s.title === "Tutorials");
  const cliSec = (topSections || []).find((s) => s.title === "CLI Reference");

  const tutorialsHref = tutorialsSec
    ? `#/${activeVersionName}/${tutorialsSec.landingPath}`
    : `#/${activeVersionName}/Tutorials/README.md`;
  const cliHref = cliSec
    ? `#/${activeVersionName}/${cliSec.landingPath}`
    : `#/${activeVersionName}/cli.md`;

  return `
    <div class="vc-install-wrap">
      <div class="d-flex flex-wrap align-items-center gap-3 mb-3">
        <h1 class="fw-bold mb-0">Installation</h1>
        <span class="vc-version-pill">
          <span class="vc-status-dot"></span>
          <span>v${activeVersionName}</span>
        </span>
      </div>
      <p class="lead text-secondary mb-4">
        Set up the <code>valtc</code> command-line interpreter and C++20 embedding runtime on your machine.
      </p>

      <div class="vc-placeholder-card mb-4">
        <div class="vc-callout vc-callout-lime mt-0 mb-4">
          <div class="d-flex align-items-start gap-3">
            <i class="bi bi-tools fs-4" style="color: var(--vc-lime);"></i>
            <div>
              <h2 class="h6 fw-bold mb-1">Installation Instructions Coming Soon</h2>
              <p class="text-secondary small mb-0">
                Prebuilt binary packages, package manager formulas, and platform-specific setup steps for
                <strong>ValtCommand v${activeVersionName}</strong> will be published here shortly.
              </p>
            </div>
          </div>
        </div>

        <p class="text-secondary mb-4">
          In the meantime, you can explore the step-by-step language tutorials or review the <code>valtc</code> CLI options and CMake embedding guide.
        </p>

        <div class="d-flex flex-wrap gap-3">
          <a href="${tutorialsHref}" class="btn vc-btn-gradient px-4">
            <i class="bi bi-journal-code me-2"></i>Explore Tutorials
          </a>
          <a href="${cliHref}" class="btn vc-btn-outline px-4">
            <i class="bi bi-terminal me-2"></i>CLI Reference
          </a>
        </div>
      </div>
    </div>
  `;
}