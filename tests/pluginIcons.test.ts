import assert from "node:assert/strict";
import { test } from "node:test";
import { pluginIcons } from "../src/pluginIcons";

const entry = (repo: string, image: unknown) => ({
  name: "Same name",
  image_url: image,
  versions: [{ artifact: "https://github.com/" + repo + "/releases/download/v1/Plugin.zip" }],
});

test("match store images to the ZIP repository, keeping same-name forks separate", () => {
  const icons = pluginIcons([
    entry("Owner/Plugin", "https://example.org/icon.png"),
    entry("Fork/Plugin", "https://example.org/other.png"),
    null,
    { name: "No assets", image_url: "https://example.org/image.png" },
  ]);
  assert.equal(icons?.get("owner/plugin"), "https://example.org/icon.png");
  assert.equal(icons?.get("fork/plugin"), "https://example.org/other.png");
  assert.equal(icons?.size, 2);
});

test("unavailable or malformed catalog data and unsuitable image URLs leave the initials", () => {
  assert.equal(pluginIcons({}), null);
  const invalid = [
    null,
    {},
    "",
    "data:image/png;base64,AA==",
    "http://example.org/icon.png",
    "https://",
    "https://user:password@example.org/logo",
    "https://127.0.0.1/a",
    "https://[::1]/a",
    "https://host.local/a",
    "https://localhost/a",
    "https://example.org:9999/a",
    "https://opengraph.githubassets.com/a/author/project",
  ];
  for (const value of invalid) assert.equal(pluginIcons([entry("owner/plugin", value)])?.size, 0);
  const spoofed = entry("owner/plugin", "https://example.org/icon.png");
  spoofed.versions[0].artifact = "https://example.org/owner/plugin/releases/download/v1/p.zip";
  assert.equal(pluginIcons([spoofed])?.size, 0);
});
