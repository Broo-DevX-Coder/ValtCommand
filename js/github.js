import { RAW_BASE_URL } from "./config.js";

const textCache = new Map();
const jsonCache = new Map();

/**
 * Normalizes path segments (resolving "." and "..") cleanly without URL encoding issues.
 */
export function resolveRepoPath(...segments) {
  const joined = segments.filter(Boolean).join("/");
  const parts = joined.split("/");
  const stack = [];

  for (const part of parts) {
    if (!part || part === ".") continue;
    if (part === "..") {
      if (stack.length > 0) stack.pop();
    } else {
      stack.push(part);
    }
  }
  return stack.join("/");
}

/**
 * Builds a full GitHub Raw URL derived strictly from RAW_BASE_URL.
 */
export function buildRawUrl(repoRelativePath) {
  const base = RAW_BASE_URL.replace(/\/+$/, "");
  const cleanPath = resolveRepoPath(repoRelativePath);
  return cleanPath ? `${base}/${cleanPath}` : base;
}

/**
 * Checks whether RAW_BASE_URL still contains the default placeholder tokens.
 */
export function isPlaceholderConfigured() {
  return (
    RAW_BASE_URL.includes("[USERNAME]") ||
    RAW_BASE_URL.includes("[REPO]") ||
    RAW_BASE_URL.includes("[BRANCH]")
  );
}

/**
 * Fetches and caches plain text files (.md, .vlt, .cpp, .expected, .sh, etc.)
 */
export async function fetchRepoText(repoRelativePath) {
  const cleanPath = resolveRepoPath(repoRelativePath);
  if (textCache.has(cleanPath)) {
    return textCache.get(cleanPath);
  }

  const url = buildRawUrl(cleanPath);
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Failed to fetch ${cleanPath} (${res.status} ${res.statusText})`);
  }

  const text = await res.text();
  textCache.set(cleanPath, text);
  return text;
}

/**
 * Fetches and caches JSON files (root Config.json, version Config.json, TextMate JSON)
 */
export async function fetchRepoJson(repoRelativePath) {
  const cleanPath = resolveRepoPath(repoRelativePath);
  if (jsonCache.has(cleanPath)) {
    return jsonCache.get(cleanPath);
  }

  const url = buildRawUrl(cleanPath);
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Failed to fetch JSON ${cleanPath} (${res.status} ${res.statusText})`);
  }

  const data = await res.json();
  jsonCache.set(cleanPath, data);
  return data;
}

/**
 * Fetches root Config.json
 */
export async function fetchRootConfig() {
  return fetchRepoJson("Config.json");
}

/**
 * Fetches version-specific Config.json using version entry from root Config.json
 */
export async function fetchVersionConfig(versionEntry) {
  const configFile = versionEntry.config || "Config.json";
  const path = resolveRepoPath(versionEntry.PATH, configFile);
  return fetchRepoJson(path);
}