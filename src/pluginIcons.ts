// DeckyHub's store publishes plugin.json's publish.image alongside each plugin's release ZIPs.
// Names aren't unique (especially for forks). Use the repository of the ZIP the image came from.
const release = /^https:\/\/github\.com\/([\w.-]+\/[\w.-]+)\/releases\/download\/[^/]+\/[^/]+$/i;

function imageUrl(value: unknown): string | undefined {
  if (typeof value !== "string" || !value.startsWith("https://")) return;
  try {
    const url = new URL(value);
    // Only regular HTTPS hosts. Exclude IP literals, local names and GitHub's wide preview cards.
    if (url.username || url.password || url.port || !/\.[a-z]{2,}$/.test(url.hostname)) return;
    if (/\.(localhost|local|internal|lan|home|arpa)$/.test(url.hostname)) return;
    if (url.hostname === "opengraph.githubassets.com") return;
    return url.href;
  } catch {
    return;
  }
}

export function pluginIcons(catalog: unknown): Map<string, string> | null {
  if (!Array.isArray(catalog)) return null;
  const icons = new Map<string, string>();
  for (const entry of catalog) {
    const artifact = entry?.versions?.[0]?.artifact;
    if (typeof artifact !== "string") continue;
    const repo = release.exec(artifact)?.[1].toLowerCase();
    const image = imageUrl(entry.image_url);
    if (repo && image) icons.set(repo, image);
  }
  return icons;
}
