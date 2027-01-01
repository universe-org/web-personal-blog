// The image of each article for social networks: public/og/<slug>-<lang>.png.
// With `npm run dev` running:  node scripts/og.mjs <slug> [address]
// Uses the Edge or Chrome already installed; set BROWSER if it lives elsewhere.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const [slug, base = "http://localhost:4321"] = process.argv.slice(2);
if (!slug) throw new Error("Usage: node scripts/og.mjs <slug> [address]");
const browser = [
  process.env.BROWSER,
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "/usr/bin/google-chrome",
].find(p => p && existsSync(p));
if (!browser) throw new Error("No browser found; set BROWSER.");

mkdirSync("public/og", { recursive: true });
for (const lang of ["es", "en"]) {
  const url = `${base}/og/${slug}-${lang}/`, file = resolve(`public/og/${slug}-${lang}.png`);
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url} answered ${res.status}`);
  const profile = mkdtempSync(join(tmpdir(), "og-"));
  try {
    execFileSync(browser, ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1",
      `--user-data-dir=${profile}`, "--window-size=1200,630", "--virtual-time-budget=8000", `--screenshot=${file}`, url], { stdio: "ignore", timeout: 40000 });
  } finally {
    rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 });
  }
  console.log(file);
}
