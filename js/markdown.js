import { marked } from "https://esm.sh/marked@12.0.2";
import { buildRawUrl, resolveRepoPath } from "./github.js";
import { highlightCode } from "./highlighter.js";

function escapeHtml(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function slugify(text) {
  return text
    .toLowerCase()
    .replace(/<[^>]*>/g, "")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

/**
 * Wraps highlighted code HTML in a Bootstrap-styled header bar with language label & Copy button.
 */
export function wrapCodeBlockHtml(highlightedHtml, rawCode, displayLang) {
  const encodedRaw = encodeURIComponent(rawCode);
  return `
    <div class="vc-code-block">
      <div class="vc-code-header">
        <span class="vc-code-lang">${escapeHtml(displayLang || "text")}</span>
        <button type="button" class="vc-copy-btn" data-copy-code="${encodedRaw}">
          <i class="bi bi-clipboard"></i>
          <span>Copy</span>
        </button>
      </div>
      <div class="vc-code-body">${highlightedHtml}</div>
    </div>
  `;
}

/**
 * Parses Markdown to HTML, syntax-highlights fenced code blocks via Shiki,
 * and rewrites relative links & images for SPA navigation and GitHub Raw assets.
 */
export async function renderMarkdownDocument(markdownText, context) {
  const { versionName, versionRepoPath, currentDocRelPath, roadmapFile } = context;
  const currentDir = currentDocRelPath.includes("/")
    ? currentDocRelPath.slice(0, currentDocRelPath.lastIndexOf("/"))
    : "";

  const codeTokens = [];
  const usedSlugs = new Map();

  const renderer = new marked.Renderer();

  // Generate clean IDs for H1-H4 headings so TOC and #anchors work seamlessly
  renderer.heading = (text, level) => {
    const baseSlug = slugify(text) || `section-${level}`;
    const count = usedSlugs.get(baseSlug) || 0;
    usedSlugs.set(baseSlug, count + 1);
    const id = count === 0 ? baseSlug : `${baseSlug}-${count}`;
    return `<h${level} id="${id}">${text}</h${level}>`;
  };

  // Defer code block highlighting to async batch step
  renderer.code = (code, infostring) => {
    const lang = (infostring || "").trim().split(/\s+/)[0] || "text";
    const placeholder = `<!--VC_CODE_BLOCK_${codeTokens.length}-->`;
    codeTokens.push({ code, lang });
    return placeholder;
  };

  // Rewrite relative <img> sources directly to GitHub Raw URLs
  renderer.image = (href, title, text) => {
    let finalSrc = href || "";
    if (finalSrc && !/^(https?:|data:|\/\/)/i.test(finalSrc)) {
      const repoImgPath = resolveRepoPath(versionRepoPath, currentDir, finalSrc);
      finalSrc = buildRawUrl(repoImgPath);
    }
    const titleAttr = title ? ` title="${escapeHtml(title)}"` : "";
    return `<img src="${escapeHtml(finalSrc)}" alt="${escapeHtml(text || "")}"${titleAttr} loading="lazy" />`;
  };

  // Rewrite links: external -> _blank, #anchor -> smooth scroll, relative -> SPA hash route
  renderer.link = (href, title, text) => {
    const rawHref = (href || "").trim();
    const titleAttr = title ? ` title="${escapeHtml(title)}"` : "";

    // 1. External links
    if (/^(https?:|mailto:|tel:)/i.test(rawHref)) {
      return `<a href="${escapeHtml(rawHref)}" target="_blank" rel="noopener noreferrer"${titleAttr}>${text} <i class="bi bi-box-arrow-up-right small"></i></a>`;
    }

    // 2. Same-page heading anchor links
    if (rawHref.startsWith("#")) {
      return `<a href="${escapeHtml(rawHref)}" data-vc-anchor="${escapeHtml(rawHref.slice(1))}"${titleAttr}>${text}</a>`;
    }

    // 3. Relative internal repository links
    const [pathPart, hashPart] = rawHref.split("#");
    const targetRepoPath = resolveRepoPath(versionRepoPath, currentDir, pathPart);
    const cleanRoadmap = resolveRepoPath(roadmapFile || "Roadmap.md");

    let spaHash = "";
    if (targetRepoPath.toLowerCase() === cleanRoadmap.toLowerCase()) {
      spaHash = "#/roadmap";
    } else if (
      versionRepoPath &&
      targetRepoPath.toLowerCase().startsWith(versionRepoPath.toLowerCase() + "/")
    ) {
      const relInsideVersion = targetRepoPath.slice(versionRepoPath.length + 1);
      spaHash = `#/${versionName}/${relInsideVersion}`;
    } else {
      // Fallback for root-level files or cross-version paths
      spaHash = `#/${versionName}/${resolveRepoPath(currentDir, pathPart)}`;
    }

    const anchorAttr = hashPart ? ` data-vc-target-anchor="${escapeHtml(hashPart)}"` : "";
    return `<a href="${escapeHtml(spaHash)}" data-vc-internal="true"${anchorAttr}${titleAttr}>${text}</a>`;
  };

  marked.setOptions({
    gfm: true,
    breaks: false,
    renderer,
  });

  let html = marked.parse(markdownText || "");

  // Highlight all captured code blocks concurrently with Shiki
  const highlightedBlocks = await Promise.all(
    codeTokens.map(async ({ code, lang }) => {
      const highlighted = await highlightCode(code, lang);
      return wrapCodeBlockHtml(highlighted, code, lang);
    })
  );

  highlightedBlocks.forEach((blockHtml, idx) => {
    html = html.replace(`<!--VC_CODE_BLOCK_${idx}-->`, blockHtml);
  });

  return html;
}