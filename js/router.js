/**
 * Parses window.location.hash into a structured route object without page reloads.
 * Supported routes:
 *   #/                        -> { view: "home" }
 *   #/installation            -> { view: "installation" }
 *   #/<version>/installation  -> { view: "installation", version: "1.0.0" }
 *   #/roadmap                 -> { view: "roadmap" }
 *   #/<version>/<docPath>     -> { view: "docs", version: "1.0.0", docPath: "Tutorials/README.md" }
 */
export function parseHashRoute(defaultVersion = "1.0.0") {
  const rawHash = window.location.hash || "#/";
  const cleaned = rawHash.replace(/^#\/?/, "");

  if (!cleaned) {
    return { view: "home", version: defaultVersion, docPath: "" };
  }

  const segments = cleaned.split("/").filter(Boolean);
  const first = segments[0].toLowerCase();

  if (first === "installation") {
    return { view: "installation", version: defaultVersion, docPath: "" };
  }

  if (first === "roadmap") {
    return { view: "roadmap", version: defaultVersion, docPath: "" };
  }

  // Otherwise treat first segment as version name (e.g., "1.0.0")
  const version = decodeURIComponent(segments[0]);
  const second = segments[1]?.toLowerCase();

  if (segments.length === 2 && second === "installation") {
    return { view: "installation", version, docPath: "" };
  }

  const docPath = segments
    .slice(1)
    .map((s) => decodeURIComponent(s))
    .join("/");

  return {
    view: "docs",
    version,
    docPath,
  };
}

/**
 * Navigates to a hash route programmatically.
 */
export function navigateTo(hashPath) {
  const normalized = hashPath.startsWith("#") ? hashPath : `#${hashPath}`;
  if (window.location.hash === normalized) {
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  } else {
    window.location.hash = normalized;
  }
}

/**
 * Starts listening to hash changes and passes parsed routes to the callback.
 */
export function initRouter(getDefaultVersion, onRouteChange) {
  const handle = () => {
    const route = parseHashRoute(getDefaultVersion());
    onRouteChange(route);
  };

  window.addEventListener("hashchange", handle);
  handle();
}