# ValtCommand Documentation Website — Comprehensive Architecture & Code Report

## 1. Executive Summary & Core Vision

The **ValtCommand Documentation Website** is a zero-build, purely static Single-Page Application (SPA) modeled after the **Bootstrap 5.3** documentation user experience. It dynamically ingests versioned documentation, version-specific installation guides (`installation.md`), runnable code examples (`.vlt`, `.cpp`, `CMakeLists.txt`, `.sh`), expected output fixtures (`.expected`), and custom **TextMate** syntax grammars directly from a GitHub repository at runtime.

### Key Architectural Pillars
1. **Zero-Build Static Architecture:** Built exclusively with HTML5, CSS3, and standard ES6 Modules (`type="module"`), importing `marked` and `shiki` directly via ESM CDNs (`https://esm.sh/`). No Node.js, bundlers, or static site generators are required, allowing immediate deployment on **GitHub Pages**.
2. **Single Source of Truth (`RAW_BASE_URL`):** Every network request—root configuration, version manifests, versioned installation guides, TextMate grammars, Markdown articles, code examples, and relative images—is dynamically resolved from a single constant in `js/config.js`.
3. **Brand-Authentic Visual Identity:** Styled strictly around the ValtCommand application icon palette:
   - **Deep Obsidian Terminal Background:** `#0E1117`
   - **Elevated Surface Cards & Sidebars:** `#161B22`
   - **Signature Lime-to-Cyan Gradient:** `linear-gradient(135deg, #9BE15D 0%, #4FD1C5 50%, #19C2D8 100%)`
   - **Brand Glow:** `0 0 24px rgba(155, 225, 93, 0.18), 0 0 48px rgba(25, 194, 216, 0.12)`
4. **Dynamic Versioned Syntax Highlighting:** Reads the `textmate` pointer inside each version's `Config.json`, resolves relative paths (`../TextMates/V1.0.json`), registers the grammar into **Shiki** on the fly, and highlights both Markdown code fences and standalone `.vlt` source files.
5. **Versioned Dynamic Installation Guides:** Reads the `"installation"` pointer inside each version's `Config.json` (e.g., `V1.0.0/Config.json` $\rightarrow$ `"installation": "installation.md"`, with fallback to the root `Config.json` entry), renders the Markdown dynamically with Shiki highlighting, canonicalizes routes to `#/<version>/installation`, and gracefully falls back to the static placeholder page if an older or upcoming version omits the field.

---

## 2. Project File Structure

```text
/
├── index.html          # Application shell: sticky navbar, standalone container, 3-column docs grid, search modal
├── css/
│   ├── theme.css       # Design tokens, brand gradients, Dark/Light CSS variables, and difficulty grade badges
│   └── layout.css      # Bootstrap-style Home hero, Installation layout, 3-column CSS Grid, callouts, and code blocks
└── js/
    ├── config.js       # Single repository placeholder constant (RAW_BASE_URL)
    ├── github.js       # GitHub Raw fetcher, path normalizer (resolving "." and ".."), and in-memory response cache
    ├── highlighter.js  # Shiki initialization, custom ValtCommand themes, and dynamic TextMate grammar registration
    ├── markdown.js     # Marked renderer pipeline, heading slugification, async Shiki code highlighting, and link/image rewriting
    ├── pages.js        # HTML template generators for the Home landing page and Installation fallback placeholder page
    ├── router.js       # Hash-based SPA router (#/, #/installation, #/<version>/installation, #/roadmap, #/<version>/<path>)
    ├── ui.js           # Categorized recursive sidebar builder, IntersectionObserver TOC scroll-spy, and Ctrl+K search modal
    └── app.js          # Application orchestrator connecting state, routing, dynamic installation/docs/roadmap rendering, theme switching, and DOM events
```

---

## 3. File-by-File & Line-by-Line Technical Breakdown

---

### 3.1 `index.html` — Application Shell & Structural Containers

`index.html` establishes the semantic layout, loads external stylesheets/fonts, embeds inline brand SVGs, and defines the mutually exclusive containers toggled by the SPA router.

* **Lines 1–19 (`<head>` & Metadata):**
  * Sets `data-bs-theme="dark"` on `<html>` so Bootstrap 5.3 and custom CSS tokens default to the deep obsidian dark theme immediately upon first paint without a flash of white.
  * Embeds a Base64/URL-encoded inline SVG favicon matching the ValtCommand rounded terminal icon.
  * Loads **Bootstrap 5.3.3** CSS, **Bootstrap Icons 1.11.3**, **Inter** (UI font), and **JetBrains Mono** (code/terminal font), followed by `./css/theme.css` and `./css/layout.css`.
* **Lines 22–88 (`<header class="vc-navbar">`):**
  * **Lines 25–43:** Renders the sticky brand logo (an inline `<svg>` featuring `<linearGradient id="vcNavGrad">` from `#9BE15D` to `#19C2D8`) and dynamic `#navProjectName`.
  * **Lines 46–57:** Mobile-only controls (`#mobileSearchBtn`, `#mobileSidebarToggle` wired to Bootstrap's `offcanvas` drawer, and `.navbar-toggler`).
  * **Lines 61–74:** Primary navigation links (`Home`, `Docs`, `Installation`, `Roadmap`) annotated with `data-nav` attributes for active-state highlighting. Both `Docs` and `Installation` links are dynamically rewritten by `app.js` to include the active version segment.
  * **Lines 77–96:** Right-hand utility bar containing the `#openSearchModalBtn` (`Ctrl K` trigger), `#versionDropdownBtn` + `#versionDropdownMenu`, and `#themeToggleBtn`.
* **Lines 101–107 (`#globalAlertBanner` & `#standaloneContainer`):**
  * `#globalAlertBanner` displays configuration warnings if `RAW_BASE_URL` is unconfigured or unreachable.
  * `#standaloneContainer` hosts single-column views (`Home`, `Installation`, and `Roadmap`).
* **Lines 110–137 (`#docsContainer` — 3-Column Docs Grid):**
  * **Left Column (`.vc-sidebar-col`):** Wraps `#docsSidebarNav` inside `.offcanvas-lg` so it acts as a sticky sidebar on desktop (`>= 992px`) and a slide-out drawer on mobile.
  * **Center Column (`.vc-content-col`):** Contains `<article id="docsArticle">` where Markdown documents, standalone source files, expected outputs, and Prev/Next pagination render.
  * **Right Column (`.vc-toc-col`):** Sticky `#docsTocNav` ("On this page") visible on extra-large viewports (`>= 1200px`).
* **Lines 154–183 (`#searchModal`) & Lines 186–188 (Scripts):**
  * Defines the Bootstrap modal structure for `Ctrl + K` instant search, grade filter pills (`All`, `Beginner`, `Intermediate`, `Advanced`), keyboard navigation hints, and loads `bootstrap.bundle.min.js` followed by `<script type="module" src="./js/app.js">`.

---

### 3.2 `css/theme.css` — Design Tokens & Color System

`css/theme.css` isolates color palette definitions and difficulty badges from structural layout rules.

* **Lines 5–29 (`:root` Brand Constants):**
  * Defines `--vc-lime: #9BE15D`, `--vc-mint: #4FD1C5`, `--vc-cyan: #19C2D8`, `--vc-gradient`, `--vc-glow`, font stacks (`--vc-font-sans`, `--vc-font-mono`), and translucent pill colors for `beginner` (lime), `intermediate` (cyan), and `advanced` (amber).
* **Lines 32–54 (`[data-bs-theme="dark"]`):**
  * Maps `--vc-bg: #0E1117`, `--vc-surface: #161B22`, `--vc-surface-elevated: #1C222B`, `--vc-code-bg: #1F2630`, and overrides Bootstrap's internal variables (`--bs-body-bg`, `--bs-body-color`, `--bs-border-color`).
* **Lines 57–89 (`[data-bs-theme="light"]`):**
  * Provides a high-contrast slate/white light mode (`#F8FAFC` background, `#FFFFFF` surface) and deepens badge text colors (`#3B7E0B`, `#0B7A8C`, `#B45309`) to preserve WCAG contrast ratios on light backgrounds.
* **Lines 113–178 (Utility Classes):**
  * `.vc-gradient-text`: Clips `--vc-gradient` to text fill.
  * `.vc-btn-gradient`: Applies the signature gradient background with dark `#0E1117` bold text and hover elevation.
  * `.vc-grade-badge` & `.vc-grade-{level}`: Renders pill badges for `beginner`, `intermediate`, and `advanced` metadata.

---

### 3.3 `css/layout.css` — Bootstrap 5.3 Docs UX & Grid Architecture

`css/layout.css` implements the responsive 3-column documentation grid, hero styling, callouts, and code block chrome.

* **Lines 6–76 (Navbar & Controls):**
  * Uses `backdrop-filter: blur(12px)` on `.vc-navbar` for a translucent glass effect over scrolling content and styles `.vc-search-trigger` and `.vc-kbd` keycap badges.
* **Lines 81–194 (Hero & Quick Sections Grid):**
  * `.vc-hero::before` injects a subtle radial lime/cyan ambient glow behind the centered SVG icon (`.vc-hero-logo-wrap`).
  * `.vc-section-card` styles the 2×2 top-level section cards with hover border highlighting (`--vc-cyan`) and vertical lift (`translateY(-3px)`).
  * `.vc-install-wrap` constrains standalone pages (`Installation` and `Roadmap`) to a readable `max-width: 860px`.
* **Lines 199–222 (3-Column Responsive CSS Grid):**
  * Mobile (`< 992px`): Single-column stack (`1fr`).
  * Desktop (`>= 992px`): 2-column layout (`275px minmax(0, 1fr)`).
  * Wide Desktop (`>= 1200px`): Full 3-column Bootstrap docs grid (`275px minmax(0, 1fr) 225px`). Using `minmax(0, 1fr)` prevents wide code blocks from blowing out the center column width.
* **Lines 225–297 (Left Sidebar Tree):**
  * `.vc-sidebar-offcanvas` pins to `top: 4.75rem` with independent vertical scrolling (`max-height: calc(100vh - 5.5rem)`).
  * `.vc-sidebar-link.active` highlights the active file with a `2px` lime/cyan left border and tinted background.
  * `.vc-sidebar-children` indents nested folders with a subtle vertical guide line.
* **Lines 300–454 (Markdown Typography, Callouts & Code Blocks):**
  * Styles headings, inline `<code>`, bordered tables, and blockquotes (`border-left: 4px solid var(--vc-cyan)`).
  * `.vc-code-block` wraps Shiki `<pre>` output inside a bordered container with `.vc-code-header` (language badge + `.vc-copy-btn`).
  * `.vc-expected-panel` styles the paired `.expected` output box beneath `.vlt` example scripts.
* **Lines 457–538 (Right TOC & Search Modal):**
  * `.vc-toc-sticky` pins the "On this page" outline on the right and indents `H3` items under `H2` items.

---

### 3.4 `js/config.js` — Single Repository Endpoint

```javascript
export const RAW_BASE_URL = "https://raw.githubusercontent.com/[USERNAME]/[REPO]/[BRANCH]";
```
* **Line 1:** Exports the sole repository base URL constant. When pointed to a folder containing `Config.json` (e.g., `.../ValtCommand/main/DOCs`), every module derives its target paths from this value.

---

### 3.5 `js/github.js` — Path Resolution, Fetching & Caching

`js/github.js` abstracts all communication with `raw.githubusercontent.com`.

* **Lines 3–4:** Initializes `textCache` and `jsonCache` (`Map` instances) so navigating back and forth between pages is instantaneous without redundant HTTP requests.
* **Lines 9–24 (`resolveRepoPath(...segments)`):**
  * Joins path segments and iterates through tokens using a stack: ignores empty segments and `.`, and pops the previous directory whenever `..` is encountered.
  * *Why this matters:* `V1.0.0` combined with `../TextMates/V1.0.json` cleanly resolves to `TextMates/V1.0.json`, `V1.0.0` combined with `installation.md` resolves to `V1.0.0/installation.md`, and relative Markdown links like `../examples/01-first-script.vlt` resolve accurately without browser `URL()` mangling.
* **Lines 29–33 (`buildRawUrl(repoRelativePath)`):**
  * Strips trailing slashes from `RAW_BASE_URL` and appends the normalized repository path.
* **Lines 38–44 (`isPlaceholderConfigured()`):**
  * Detects whether `[USERNAME]`, `[REPO]`, or `[BRANCH]` remain unreplaced so `app.js` can show an informative banner.
* **Lines 49–83 (`fetchRepoText` & `fetchRepoJson`):**
  * Checks the corresponding `Map` cache first; on a miss, fetches from `buildRawUrl()`, validates `res.ok`, stores the result, and returns it.
* **Lines 88–99 (`fetchRootConfig` & `fetchVersionConfig`):**
  * Fetches root `Config.json` and resolves `<version.PATH>/<version.config>` (e.g., `V1.0.0/Config.json`).

---

### 3.6 `js/highlighter.js` — Shiki Engine & Dynamic TextMate Loader

`js/highlighter.js` integrates **Shiki v1.24.0** and registers ValtCommand's custom TextMate grammar.

* **Lines 1–5:** Imports `createHighlighter` from `esm.sh` and tracks `highlighterPromise` (singleton initialization) and `loadedGrammars` (`Set` preventing duplicate registrations).
* **Lines 7–42 (`VALTCOMMAND_DARK_THEME` & `VALTCOMMAND_LIGHT_THEME`):**
  * Defines custom Shiki TextMate themes tailored to the ValtCommand icon palette:
    * Dark background `#1F2630`, `#9BE15D` (lime) for keywords/storage types, `#19C2D8` (cyan) for functions/types, `#A5F3FC` for strings, and `#FBBF24` for numeric/language constants.
* **Lines 47–55 (`getHighlighterInstance()`):**
  * Lazily creates the Shiki instance preloaded with `cpp`, `bash`, `cmake`, `json`, and `markdown`.
* **Lines 60–86 (`registerVersionTextMate(versionRepoPath, textmateMeta)`):**
  * Resolves `textmateMeta.path` relative to the active version's `PATH` (e.g., `V1.0.0` + `../TextMates/V1.0.json` $\rightarrow$ `TextMates/V1.0.json`).
  * Fetches the TextMate JSON and registers it under `name: "valtcommand"` with `scopeName: "source.valtcommand"`.
  * Filters out `"valtcommand"` from `aliases` (leaving `["vlt"]`) to prevent Shiki's `Circular alias` validation error.
* **Lines 91–116 (`normalizeLanguage(langOrExt)`):**
  * Maps file extensions and Markdown fence tags (`vlt`, `cpp`, `c++`, `sh`, `cmake`, `cmakelists.txt`, `expected`) to their corresponding Shiki language identifiers.
* **Lines 121–136 (`highlightCode(code, langOrExt)`):**
  * Selects `valtcommand-light` or `valtcommand-dark` based on `<html data-bs-theme>`, falls back to `"text"` if a language is unrecognized, and returns syntax-highlighted HTML.

---

### 3.7 `js/markdown.js` — Markdown Pipeline, Link Interception & Image Rewriting

`js/markdown.js` converts Markdown strings into interactive SPA-ready HTML.

* **Lines 5–21 (`escapeHtml` & `slugify`):**
  * Sanitizes HTML attributes and generates deterministic URL-safe IDs for headings.
* **Lines 26–39 (`wrapCodeBlockHtml`):**
  * Wraps Shiki's `<pre>` output inside `.vc-code-block` with a language label and a `Copy` button storing the URI-encoded raw source in `data-copy-code`.
* **Lines 45–155 (`renderMarkdownDocument(markdownText, context)`):**
  * **Lines 56–62 (`renderer.heading`):** Assigns unique `id` attributes to headings (appending `-1`, `-2` if duplicate titles exist on the same page) so both TOC links and `#anchor` links scroll accurately.
  * **Lines 65–70 (`renderer.code`):** Because `marked.parse()` is synchronous while Shiki highlighting is asynchronous, code blocks are replaced with indexed HTML comment placeholders (`<!--VC_CODE_BLOCK_0-->`) and queued in `codeTokens`.
  * **Lines 73–81 (`renderer.image`):** Detects relative image paths (anything not starting with `http:`, `https:`, `data:`, or `//`) and rewrites `src` via `resolveRepoPath` + `buildRawUrl` so repository images load directly from GitHub Raw.
  * **Lines 84–124 (`renderer.link`):** Intercepts all three categories of links:
    1. **External links (`http://`, `https://`, `mailto:`):** Adds `target="_blank" rel="noopener noreferrer"` and an external-link icon.
    2. **Same-page anchors (`#section`):** Attaches `data-vc-anchor` for smooth scrolling without mutating the SPA hash route.
    3. **Relative repository links (`./...`, `../...`):** Resolves the path relative to the current Markdown file's directory (`currentDir`). If it matches `Roadmap.md`, routes to `#/roadmap`; otherwise converts it into an internal SPA hash (`#/<version>/<relativePath>`) tagged with `data-vc-internal="true"`.
  * **Lines 134–144 (Async Batch Highlighting):** Runs `Promise.all` across all captured `codeTokens`, highlights them via Shiki, and injects the resulting `.vc-code-block` HTML back into the parsed document.

---

### 3.8 `js/pages.js` — Standalone Bootstrap Landing & Installation Fallback Views

`js/pages.js` generates clean HTML templates for non-sidebar views.

* **Lines 4–95 (`renderHomePage(state)`):**
  * Pulls `project`, `status` (e.g., `stable`), and `description` dynamically from `rootConfig` and `versionConfig`.
  * Renders the centered `96×96` ValtCommand SVG icon inside `.vc-hero-logo-wrap` with brand glow, the version status pill, three CTA buttons (**Get Started / Read Docs** pointing to the first tutorial lesson, **Installation**—automatically rewritten by `app.js` to `#/<version>/installation`—and **Roadmap**), and a responsive 2×2 Bootstrap card grid (`col-md-6`) generated automatically from `topSections` (`Tutorials`, `CLI Reference`, `Language References`, `Embedding Guide`).
* **Lines 100–149 (`renderInstallationPage(state)`):**
  * Acts as a **fallback placeholder view** rendered automatically when a version's `Config.json` (and root `Config.json`) does not define an `"installation"` Markdown file. Displays the active version badge, a lime-accented `.vc-callout` notice, and quick-jump buttons to `Tutorials` and `CLI Reference`.

---

### 3.9 `js/router.js` — Hash-Based SPA Router

`js/router.js` manages client-side navigation using `window.location.hash` so refreshing or sharing deep links works natively on GitHub Pages without server-side rewrite rules.

* **Lines 10–44 (`parseHashRoute(defaultVersion)`):**
  * `#/` or empty hash $\rightarrow$ `{ view: "home", version: defaultVersion, docPath: "" }`
  * `#/installation` $\rightarrow$ `{ view: "installation", version: defaultVersion, docPath: "" }`
  * `#/<version>/installation` $\rightarrow$ `{ view: "installation", version, docPath: "" }` (matches two-segment routes where the second segment is `installation`)
  * `#/roadmap` $\rightarrow$ `{ view: "roadmap", version: defaultVersion, docPath: "" }`
  * `#/<version>/<docPath>` $\rightarrow$ `{ view: "docs", version, docPath }` (URL-decoding segments cleanly).
* **Lines 49–56 (`navigateTo(hashPath)`):**
  * Updates `window.location.hash` or manually dispatches a `HashChangeEvent` if the user clicks a link to the already-active route.
* **Lines 61–69 (`initRouter`):**
  * Binds the `hashchange` listener and immediately evaluates the initial URL on page load.

---

### 3.10 `js/ui.js` — Sidebar Tree, TOC Scroll-Spy & Ctrl+K Search Modal

`js/ui.js` builds the interactive navigation and discovery widgets.

* **Lines 5–36 (`renderDocsSidebar`):**
  * Groups top-level `parts` entries by `category`, enforcing `"TUTORIALS"` first, then `"REFERENCES"`, followed by any additional categories.
* **Lines 38–90 (`renderTreeList`):**
  * Recursively renders folders and files (already sorted ascending by `num`).
  * Folders link to their `num: 0` landing file (`README.md`, labeled `"Overview"` inside nested lists) and include an independent chevron collapse toggle (`data-bs-toggle="collapse"`).
  * Automatically expands ancestor folders (`show` class) whenever a nested document or example is active.
* **Lines 103–153 (`buildTableOfContents`):**
  * Queries all `h2[id], h3[id]` elements inside `#docsArticle`, builds the sticky right-hand "On this page" list, attaches smooth-scroll click handlers, and configures an `IntersectionObserver` (`rootMargin: "-80px 0px -70% 0px"`) to highlight the section currently in view.
* **Lines 158–285 (`setupSearchModal`):**
  * Filters `appState.flatFiles` in real time across file names, repository paths, `description` strings, section titles, and `grade` levels.
  * Supports grade filter pills (`All`, `Beginner`, `Intermediate`, `Advanced`), keyboard navigation (`ArrowUp`, `ArrowDown`, `Enter`), and global `Ctrl + K` / `Cmd + K` shortcut binding.

---

### 3.11 `js/app.js` — Application Orchestrator & State Management

`js/app.js` ties all modules together and manages application lifecycle.

* **Lines 17–26 (`appState`):**
  * Centralized state object holding `rootConfig`, `activeVersionName`, `versionConfig`, `treeNodes`, `flatFiles`, `topSections`, `firstTutorialPath`, and `lastRoute`.
* **Lines 32–93 (`buildPartsIndex`):**
  * Recursively traverses `versionConfig.parts`, sorts entries ascending by `num`, resolves repository-relative paths, identifies each folder's `num: 0` landing page, and populates `appState.flatFiles` for sequential pagination, search, and `.expected` pairing.
* **Lines 99–107 (`updateInstallationLinks(root = document)`):**
  * Queries all installation links (`a[data-nav="installation"]`, `a[data-install-link]`, `a[href="#/installation"]`) within the given DOM root and rewrites their `href` to `#/<activeVersionName>/installation`, tagging them with `data-install-link="true"` so subsequent version switches keep them updated across the navbar, footer, and home page.
* **Lines 112–157 (`loadActiveVersion`):**
  * Fetches the target version's `Config.json`, registers its TextMate grammar in Shiki via `registerVersionTextMate()`, rebuilds the navigation tree, and identifies the first tutorial lesson (`num === 1` inside `Tutorials`) for the Home CTA button.
* **Lines 159–206 (`updateChromeMetadata`):**
  * Updates navbar project title, version badge, footer version text, `Docs` navbar link, calls `updateInstallationLinks(document)`, and populates the version switcher dropdown.
  * When the user switches versions while on the `installation` view, navigates directly to `#/<chosen>/installation` instead of redirecting to docs.
* **Lines 211–226 (`findMatchingExpectedFile`):**
  * When a `.vlt` file is opened, searches `appState.flatFiles` for a matching `<basename>.expected` file (preferring matches within the same top-level section, such as `Tutorials/examples` or `Language-references/exceptions`).
* **Lines 231–366 (`renderDocsView`):**
  * Fetches the requested file from GitHub Raw, renders `.md` files through `renderMarkdownDocument()` (extracting the first `H1` to pair it with the `grade` badge and `description` lead paragraph), or highlights non-Markdown source files (`.vlt`, `.cpp`, `CMakeLists.txt`, `.sh`, `.expected`) directly via Shiki.
  * If a `.vlt` file has a paired `.expected` file, fetches and renders it below the code inside `.vc-expected-panel`.
  * Appends **Previous / Next** pagination cards based on the file's index in `appState.flatFiles` and initializes the right-hand TOC.
* **Lines 372–441 (`renderInstallationView(route)`):**
  * Loads `route.version` if it differs from `appState.activeVersionName`.
  * Canonicalizes the browser URL via `window.history.replaceState(null, "", canonicalHash)` so `#/installation` automatically reflects `#/<activeVersionName>/installation` without breaking browser history.
  * Resolves the installation file path from `appState.versionConfig?.installation || versionEntry.installation`. If undefined, falls back to `renderInstallationPage(appState)`.
  * Fetches `<versionEntry.PATH>/<installFile>` (e.g., `V1.0.0/installation.md`), renders it with `renderMarkdownDocument()`, displays the version status pill alongside the monospace repository path, and resets scroll to top.
* **Lines 446–492 (`renderRoadmapView`):**
  * Fetches `Roadmap.md` (from `rootConfig.roadmap`), renders it inside `#standaloneContainer`, and resets scroll to top (`window.scrollTo({ top: 0, behavior: "instant" })`).
* **Lines 500–524 (`handleRouteChange(route)`):**
  * Dispatches to `renderHomePage` (calling `updateInstallationLinks(standaloneEl)` right after injection), `renderInstallationView(route)`, `renderRoadmapView()`, or `renderDocsView(route)`.
* **Lines 529–577 (`setupContentInteractions`):**
  * Uses event delegation on `document` to handle:
    1. One-click clipboard copying (`[data-copy-code]`) with `Copied!` visual feedback.
    2. Smooth scrolling for same-page anchors (`a[data-vc-anchor]`).
    3. Seamless SPA routing for relative internal links (`a[data-vc-internal]`).
    4. Auto-closing the mobile offcanvas sidebar after clicking a navigation item.
* **Lines 582–608 (`setupThemeToggle`) & Lines 613–647 (`bootstrapApp`):**
  * Persists theme preference (`dark` / `light`) in `localStorage` under `"vc-theme"` and re-renders the current view on toggle so Shiki switches syntax themes dynamically.
  * `bootstrapApp()` initializes UI listeners, validates `RAW_BASE_URL`, fetches `Config.json`, loads the `latest` version, and starts `initRouter()`.