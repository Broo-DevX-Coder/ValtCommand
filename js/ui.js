/**
 * Builds the categorized left sidebar (TUTORIALS first, then REFERENCES),
 * recursively sorted ascending by `num`.
 */
export function renderDocsSidebar(containerEl, treeNodes, activeVersion, activeDocPath) {
  if (!containerEl) return;

  // Group top-level nodes by category: TUTORIALS first, then REFERENCES, then others
  const categoryOrder = ["TUTORIALS", "REFERENCES"];
  const grouped = new Map();

  for (const node of treeNodes) {
    const cat = (node.category || "OTHER").toUpperCase();
    if (!grouped.has(cat)) grouped.set(cat, []);
    grouped.get(cat).push(node);
  }

  const sortedCategories = [...grouped.keys()].sort((a, b) => {
    const idxA = categoryOrder.indexOf(a);
    const idxB = categoryOrder.indexOf(b);
    if (idxA !== -1 && idxB !== -1) return idxA - idxB;
    if (idxA !== -1) return -1;
    if (idxB !== -1) return 1;
    return a.localeCompare(b);
  });

  let html = "";
  for (const cat of sortedCategories) {
    html += `<div class="vc-sidebar-category">${cat}</div>`;
    const items = grouped.get(cat);
    html += renderTreeList(items, activeVersion, activeDocPath, 0);
  }

  containerEl.innerHTML = html;
}

function renderTreeList(nodes, activeVersion, activeDocPath, depth) {
  let html = `<ul class="list-unstyled mb-1 ${depth > 0 ? "vc-sidebar-children" : ""}">`;

  for (const node of nodes) {
    if (node.type === "folder") {
      const isAncestorActive =
        activeDocPath === node.landingPath ||
        activeDocPath.startsWith(node.folderRepoRelPath + "/");
      const collapseId = `vc-nav-${node.id.replace(/[^a-zA-Z0-9_-]/g, "_")}`;
      const landingHref = `#/${activeVersion}/${node.landingPath}`;

      html += `
        <li class="my-1">
          <div class="d-flex align-items-center">
            <a href="${landingHref}"
               class="vc-sidebar-link flex-grow-1 fw-semibold ${activeDocPath === node.landingPath ? "active" : ""}"
               data-bs-dismiss-mobile="true">
              <span class="text-truncate">${node.title}</span>
            </a>
            <button type="button"
                    class="vc-sidebar-group-btn w-auto px-2"
                    data-bs-toggle="collapse"
                    data-bs-target="#${collapseId}"
                    aria-expanded="${isAncestorActive ? "true" : "false"}"
                    aria-label="Toggle ${node.title}">
              <i class="bi bi-chevron-right"></i>
            </button>
          </div>
          <div class="collapse ${isAncestorActive ? "show" : ""}" id="${collapseId}">
            ${renderTreeList(node.children, activeVersion, activeDocPath, depth + 1)}
          </div>
        </li>
      `;
    } else {
      const isActive = activeDocPath === node.repoRelPath;
      const href = `#/${activeVersion}/${node.repoRelPath}`;
      const label = node.num === 0 && depth > 0 ? "Overview" : formatDisplayName(node.name);

      html += `
        <li class="my-1">
          <a href="${href}" class="vc-sidebar-link ${isActive ? "active" : ""}" data-bs-dismiss-mobile="true">
            <span class="text-truncate">${label}</span>
          </a>
        </li>
      `;
    }
  }

  html += `</ul>`;
  return html;
}

export function formatDisplayName(fileName) {
  if (/^readme\.md$/i.test(fileName)) return "Overview";
  return fileName.replace(/\.md$/i, "");
}

/**
 * Generates the sticky right-hand "On this page" TOC from H2 and H3 headings
 * and sets up IntersectionObserver scroll-spy highlighting.
 */
let tocObserver = null;

export function buildTableOfContents(articleEl, tocContainerEl) {
  if (!tocContainerEl) return;
  if (tocObserver) {
    tocObserver.disconnect();
    tocObserver = null;
  }

  const headings = articleEl ? [...articleEl.querySelectorAll("h2[id], h3[id]")] : [];
  if (headings.length === 0) {
    tocContainerEl.innerHTML = `<p class="small text-secondary mb-0">No subsections on this page.</p>`;
    return;
  }

  tocContainerEl.innerHTML = headings
    .map((h) => {
      const levelClass = h.tagName === "H3" ? "vc-toc-h3" : "vc-toc-h2";
      return `<a href="#${h.id}" class="vc-toc-link ${levelClass}" data-toc-target="${h.id}">${h.textContent}</a>`;
    })
    .join("");

  // Smooth scroll on TOC click without altering SPA hash route
  tocContainerEl.querySelectorAll("a[data-toc-target]").forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      const target = document.getElementById(link.dataset.tocTarget);
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  });

  // Active scroll-spy highlighting
  const tocLinks = [...tocContainerEl.querySelectorAll(".vc-toc-link")];
  tocObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          tocLinks.forEach((l) =>
            l.classList.toggle("active", l.dataset.tocTarget === entry.target.id)
          );
        }
      }
    },
    { rootMargin: "-80px 0px -70% 0px", threshold: 0.1 }
  );

  headings.forEach((h) => tocObserver.observe(h));
}

/**
 * Initializes the Ctrl+K instant search modal across file names, descriptions, and grades.
 */
export function setupSearchModal(getSearchIndex, getActiveVersion, onSelectItem) {
  const modalEl = document.getElementById("searchModal");
  const inputEl = document.getElementById("searchInput");
  const resultsEl = document.getElementById("searchResultsContainer");
  const countEl = document.getElementById("searchCountLabel");
  const filterBtns = [...document.querySelectorAll("#searchGradeFilters .vc-filter-pill")];

  if (!modalEl || !inputEl || !resultsEl) return;

  const bsModal = new bootstrap.Modal(modalEl);
  let selectedGrade = "all";
  let activeIndex = 0;
  let currentMatches = [];

  const renderResults = () => {
    const query = inputEl.value.trim().toLowerCase();
    const index = getSearchIndex() || [];

    currentMatches = index
      .filter((item) => {
        if (selectedGrade !== "all" && (item.grade || "").toLowerCase() !== selectedGrade) {
          return false;
        }
        if (!query) return true;
        return (
          item.name.toLowerCase().includes(query) ||
          item.repoRelPath.toLowerCase().includes(query) ||
          (item.description || "").toLowerCase().includes(query) ||
          (item.grade || "").toLowerCase().includes(query) ||
          (item.sectionTitle || "").toLowerCase().includes(query)
        );
      })
      .slice(0, 40);

    activeIndex = 0;
    countEl.textContent = `${currentMatches.length} result${currentMatches.length === 1 ? "" : "s"}`;

    if (currentMatches.length === 0) {
      resultsEl.innerHTML = `<div class="text-center text-secondary py-4 small">No matching documentation files found.</div>`;
      return;
    }

    const version = getActiveVersion();
    resultsEl.innerHTML = currentMatches
      .map((item, idx) => {
        const gradeClass = `vc-grade-${(item.grade || "beginner").toLowerCase()}`;
        return `
          <a href="#/${version}/${item.repoRelPath}"
             class="vc-search-item ${idx === 0 ? "active" : ""}"
             data-search-idx="${idx}">
            <div class="d-flex align-items-center justify-content-between gap-2 mb-1">
              <span class="fw-semibold small">
                <i class="bi bi-file-earmark-text me-1 text-secondary"></i>${item.name}
              </span>
              <div class="d-flex align-items-center gap-2">
                <span class="badge bg-secondary-subtle text-secondary-emphasis fw-normal">${item.sectionTitle}</span>
                ${item.grade ? `<span class="vc-grade-badge ${gradeClass}">${item.grade}</span>` : ""}
              </div>
            </div>
            <div class="small text-secondary text-truncate">${item.description || item.repoRelPath}</div>
          </a>
        `;
      })
      .join("");

    resultsEl.querySelectorAll(".vc-search-item").forEach((el) => {
      el.addEventListener("click", (e) => {
        e.preventDefault();
        const idx = Number(el.dataset.searchIdx);
        const chosen = currentMatches[idx];
        if (chosen) {
          bsModal.hide();
          onSelectItem(`#/${version}/${chosen.repoRelPath}`);
        }
      });
    });
  };

  // Grade filter buttons
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      selectedGrade = btn.dataset.grade;
      renderResults();
      inputEl.focus();
    });
  });

  inputEl.addEventListener("input", renderResults);

  // Keyboard navigation inside modal
  inputEl.addEventListener("keydown", (e) => {
    const items = [...resultsEl.querySelectorAll(".vc-search-item")];
    if (!items.length) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      activeIndex = (activeIndex + 1) % items.length;
      items.forEach((el, i) => el.classList.toggle("active", i === activeIndex));
      items[activeIndex].scrollIntoView({ block: "nearest" });
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      activeIndex = (activeIndex - 1 + items.length) % items.length;
      items.forEach((el, i) => el.classList.toggle("active", i === activeIndex));
      items[activeIndex].scrollIntoView({ block: "nearest" });
    } else if (e.key === "Enter") {
      e.preventDefault();
      const chosen = currentMatches[activeIndex];
      if (chosen) {
        bsModal.hide();
        onSelectItem(`#/${getActiveVersion()}/${chosen.repoRelPath}`);
      }
    }
  });

  modalEl.addEventListener("shown.bs.modal", () => {
    inputEl.focus();
    inputEl.select();
    renderResults();
  });

  // Trigger buttons & global Ctrl+K / Cmd+K shortcut
  document.getElementById("openSearchModalBtn")?.addEventListener("click", () => bsModal.show());
  document.getElementById("mobileSearchBtn")?.addEventListener("click", () => bsModal.show());

  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      bsModal.show();
    }
  });
}