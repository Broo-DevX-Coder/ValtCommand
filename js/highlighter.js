import { createHighlighter } from "https://esm.sh/shiki@1.24.0";
import { fetchRepoJson, resolveRepoPath } from "./github.js";

let highlighterPromise = null;
const loadedGrammars = new Set();

const VALTCOMMAND_DARK_THEME = {
  name: "valtcommand-dark",
  type: "dark",
  colors: {
    "editor.background": "#1F2630",
    "editor.foreground": "#E6EDF3",
  },
  tokenColors: [
    { scope: ["comment", "punctuation.definition.comment"], settings: { foreground: "#6E7681", fontStyle: "italic" } },
    { scope: ["keyword", "storage.type", "storage.modifier"], settings: { foreground: "#9BE15D", fontStyle: "bold" } },
    { scope: ["entity.name.function", "support.function", "entity.name.type", "support.type"], settings: { foreground: "#19C2D8" } },
    { scope: ["string", "punctuation.definition.string"], settings: { foreground: "#A5F3FC" } },
    { scope: ["constant.numeric", "constant.language"], settings: { foreground: "#FBBF24" } },
    { scope: ["variable", "variable.parameter"], settings: { foreground: "#E6EDF3" } },
    { scope: ["keyword.operator", "punctuation"], settings: { foreground: "#4FD1C5" } },
  ],
};

const VALTCOMMAND_LIGHT_THEME = {
  name: "valtcommand-light",
  type: "light",
  colors: {
    "editor.background": "#F4F7FA",
    "editor.foreground": "#0F172A",
  },
  tokenColors: [
    { scope: ["comment", "punctuation.definition.comment"], settings: { foreground: "#64748B", fontStyle: "italic" } },
    { scope: ["keyword", "storage.type", "storage.modifier"], settings: { foreground: "#2F6F06", fontStyle: "bold" } },
    { scope: ["entity.name.function", "support.function", "entity.name.type", "support.type"], settings: { foreground: "#0284C7" } },
    { scope: ["string", "punctuation.definition.string"], settings: { foreground: "#0F766E" } },
    { scope: ["constant.numeric", "constant.language"], settings: { foreground: "#B45309" } },
    { scope: ["variable", "variable.parameter"], settings: { foreground: "#0F172A" } },
    { scope: ["keyword.operator", "punctuation"], settings: { foreground: "#0D9488" } },
  ],
};

async function getHighlighterInstance() {
  if (!highlighterPromise) {
    highlighterPromise = createHighlighter({
      themes: [VALTCOMMAND_DARK_THEME, VALTCOMMAND_LIGHT_THEME],
      langs: ["cpp", "bash", "cmake", "json", "markdown"],
    });
  }
  return highlighterPromise;
}

export async function registerVersionTextMate(versionRepoPath, textmateMeta) {
  if (!textmateMeta || !textmateMeta.path) return;

  const resolvedGrammarPath = resolveRepoPath(versionRepoPath, textmateMeta.path);
  if (loadedGrammars.has(resolvedGrammarPath)) return;

  try {
    const highlighter = await getHighlighterInstance();
    const grammarJson = await fetchRepoJson(resolvedGrammarPath);

    const fileTypes = Array.isArray(textmateMeta.fileTypes) ? textmateMeta.fileTypes : ["vlt"];
    const langName = "valtcommand";
    const aliases = [...new Set(["vlt", ...fileTypes])]
      .map((a) => a.toLowerCase())
      .filter((a) => a !== langName);

    const languageRegistration = {
      ...grammarJson,
      name: langName,
      scopeName: textmateMeta.scopeName || grammarJson.scopeName || "source.valtcommand",
      aliases,
    };

    await highlighter.loadLanguage(languageRegistration);
    loadedGrammars.add(resolvedGrammarPath);
  } catch (err) {
    console.warn("Could not load TextMate grammar, falling back to plain text:", err);
  }
}

export function normalizeLanguage(langOrExt) {
  const key = (langOrExt || "").toLowerCase().replace(/^\./, "").trim();
  const map = {
    vlt: "valtcommand",
    valtcommand: "valtcommand",
    cpp: "cpp",
    "c++": "cpp",
    cc: "cpp",
    h: "cpp",
    hpp: "cpp",
    sh: "bash",
    bash: "bash",
    shell: "bash",
    zsh: "bash",
    cmake: "cmake",
    "cmakelists.txt": "cmake",
    json: "json",
    md: "markdown",
    markdown: "markdown",
    expected: "text",
    txt: "text",
    text: "text",
  };
  return map[key] || key || "text";
}

export async function highlightCode(code, langOrExt = "text") {
  const highlighter = await getHighlighterInstance();
  const theme = document.documentElement.getAttribute("data-bs-theme") === "light"
    ? "valtcommand-light"
    : "valtcommand-dark";

  const lang = normalizeLanguage(langOrExt);
  const loaded = highlighter.getLoadedLanguages();
  const effectiveLang = loaded.includes(lang) ? lang : "text";

  return highlighter.codeToHtml(code, {
    lang: effectiveLang,
    theme,
  });
}