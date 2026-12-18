#!/usr/bin/env node
// Keeps Cloudflare Pages Git builds of jez237-site under the 20,000-file limit.
//
// Git builds publish the repository root. The repository also holds build
// tooling, tests, data and Worker sources that are never part of the site, and
// on 2026-12-10 the root crossed 20,000 files, so every Git build failed with
// "Pages only supports up to 20,000 files in a deployment".
//
// This removes the same non-public paths that the direct-upload release
// (workspace scripts/deploy_cloudflare_pages_site.sh) already leaves out, then
// counts what remains. `scripts/` itself is removed by the build command after
// this runs, so it is not counted.
//
// Modes:
//   (build)        CF_PAGES=1 node scripts/prune_pages_build_output.mjs
//                  Deletes non-public paths in the build container only.
//   --count-only   Never deletes. Prints the file count a Git build would
//                  publish, for headroom monitoring. Safe in any checkout.
//
// Exit codes: 0 ok, 1 over the limit (build mode) or refused, 3 count-only and
// at or above the warning threshold.
import { lstatSync, readdirSync, rmSync } from "node:fs";
import { join, relative, sep } from "node:path";

import {gameAsset, verifyGames} from './games_hosting.mjs';
const LIMIT = 20000;
const WARN_AT = 19500;
const MAX_FILE_BYTES = 25 * 1024 * 1024;

// Any path component with one of these names (mirrors the rsync excludes).
const ANY_NAME = new Set([
  ".github", ".claude", ".wrangler", ".dev.vars", ".env",
  "node_modules", "tmp", "tests",
]);
const ANY_NAME_PREFIX = [".dev.vars.", ".env."];
const ANY_SUFFIX = [".pem", ".key", ".p12", ".pfx", ".py", ".sh"];
// Root-relative paths.
const ROOT_PATHS = new Set([
  "stock-market-src",
  "workers",
  "ai-news/data",
  "ai-news/feeds.json",
  "experiments/image-gen-2-benchmark/images",
  "experiments/amiga-mod-player/audio-quarantine",
]);
const ROOT_PREFIX = ["wrangler."];
// Never counted or touched here: .git, and scripts/ (removed by the build command).
const SKIP_ROOT = new Set([".git", "scripts"]);

const args = new Set(process.argv.slice(2));
const countOnly = args.has("--count-only");
const inBuild = process.env.CF_PAGES === "1";
if (!countOnly && !inBuild) {
  console.error("REFUSED: this deletes files. It runs only inside a Cloudflare Pages build (CF_PAGES=1). Use --count-only to measure.");
  process.exit(1);
}

// Non-production Git previews keep their own game assets.
const sharedGames = countOnly || process.env.CF_PAGES_BRANCH === 'main';
if (!countOnly && sharedGames) await verifyGames();
const root = process.cwd();

function isNonPublic(rel, name, isDir) {
  const posix = rel.split(sep).join("/");
  if (!isDir && sharedGames && gameAsset(posix)) return true;
  if (ANY_NAME.has(name)) return true;
  if (ANY_NAME_PREFIX.some((p) => name.startsWith(p))) return true;
  if (!isDir && ANY_SUFFIX.some((s) => name.endsWith(s))) return true;
  if (ROOT_PATHS.has(posix)) return true;
  if (!posix.includes("/") && ROOT_PREFIX.some((p) => name.startsWith(p))) return true;
  if (posix.startsWith("ops/") && !posix.slice(4).includes("/") && name.endsWith(".mjs")) return true;
  return false;
}

let kept = 0;
let removedPaths = 0;
const oversized = [];
const perTop = new Map();

function walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    const rel = relative(root, full);
    if (dir === root && SKIP_ROOT.has(entry.name)) continue;
    const isDir = entry.isDirectory();
    if (isNonPublic(rel, entry.name, isDir)) {
      removedPaths += 1;
      if (!countOnly) rmSync(full, { recursive: true, force: true });
      continue;
    }
    if (isDir) { walk(full); continue; }
    if (entry.isFile() && lstatSync(full).size > MAX_FILE_BYTES) {
      oversized.push(rel);
      if (!countOnly) rmSync(full, { force: true });
      continue;
    }
    kept += 1;
    const top = rel.split(sep)[0];
    perTop.set(top, (perTop.get(top) || 0) + 1);
  }
}

if (!countOnly) await import('./build-discovery.mjs');
walk(root);

const biggest = [...perTop.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8)
  .map(([name, n]) => `${name} ${n}`).join(", ");
const verb = countOnly ? "would remove" : "removed";
console.log(`Pages output: ${kept} files (limit ${LIMIT}, warning at ${WARN_AT}); ${verb} ${removedPaths} non-public paths.`);
console.log(`Largest top-level folders: ${biggest}`);
for (const rel of oversized) {
  console.log(`WARN_OVERSIZED: ${rel} is over 25 MiB and is not published; host it on R2.`);
}

if (kept > LIMIT) {
  console.error(`OVER_LIMIT: ${kept} files exceeds Cloudflare Pages' ${LIMIT}-file limit. Move bulk assets to R2 (media.jez237.com) before publishing.`);
  process.exit(countOnly ? 3 : 1);
}
if (kept >= WARN_AT) {
  console.log(`WARN_HEADROOM: only ${LIMIT - kept} files left before Cloudflare Pages' ${LIMIT}-file limit.`);
  if (countOnly) process.exit(3);
}
