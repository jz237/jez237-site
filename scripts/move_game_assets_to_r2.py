#!/usr/bin/env python3
"""Move bulk game asset folders from Pages to R2 (media.jez237.com), the way the SID library was moved.

Why: Cloudflare Pages rejects deployments over 20,000 files and games/ is the largest folder.

Three steps, each run separately so nothing is deleted before it is proven to be on R2:

  1. plan     (default)  list the files of each folder with size and SHA-256. Changes nothing.
  2. --upload            PUT every file to r2://jez237-site-media/<same path> through the Cloudflare API,
                         skipping objects that already exist with the same size, then download each one
                         from https://media.jez237.com/ and compare its SHA-256. Needs CLOUDFLARE_API_TOKEN
                         (Workers R2 Storage: Edit) in the environment. Never overwrites a different object.
  3. --apply             only after --upload verified everything: add a 302 rule per folder to _redirects
                         and `git rm` the files. Review, play-test each game, then commit.

Folders are given as arguments (repository-relative). With none, the proposed set below is used.
Only data files belong here (audio, images, models): scripts, HTML, CSS, JSON manifests that a service worker
caches, and anything imported as a module must stay on Pages. Old URLs keep working through the redirect; a file
that a game reads with fetch() arrives cross-origin, which the bucket's CORS rules allow for the site's origins.
Play-test every game touched before committing: a game that draws redirected images into a canvas and then
reads pixels back, or caches assets in a service worker, may need its loader pointed at media.jez237.com.
"""
import argparse, hashlib, json, mimetypes, os, subprocess, sys, urllib.error, urllib.parse, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
ACCOUNT = "ac73a259dff5a3cbeccbb78824ac0db6"
BUCKET = "jez237-site-media"
PUBLIC = "https://media.jez237.com/"
PROPOSED = [                                   # about 2,080 files on 2026-12-11
    "games/2026-12-10/talonfall/assets/audio",
    "games/2026-07-06/turrican-2/assets/audio",
    "games/2026-09-10/after-the-storm/assets/audio",
    "games/2026-08-20/final-blow/assets/audio",
    "games/2026-11-03/descent-ii-astra/campaign/art",
]
DATA_EXT = {".mp3", ".ogg", ".wav", ".m4a", ".png", ".jpg", ".jpeg", ".webp", ".glb", ".bin", ".ktx2"}


def sha256(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def tracked(folder):
    out = subprocess.run(["git", "ls-files", "-z", "--", folder], cwd=ROOT, check=True, capture_output=True).stdout
    return [p for p in out.decode().split("\0") if p]


def plan(folders):
    items, skipped = [], []
    for folder in folders:
        for rel in tracked(folder):
            p = ROOT / rel
            if p.suffix.lower() not in DATA_EXT:
                skipped.append(rel)
                continue
            items.append({"path": rel, "size": p.stat().st_size, "sha256": sha256(p)})
    return items, skipped


def public_sha(rel):
    url = PUBLIC + urllib.parse.quote(rel)
    try:
        with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "jez237-site-migration"}), timeout=120) as r:
            h = hashlib.sha256()
            for chunk in iter(lambda: r.read(1 << 20), b""):
                h.update(chunk)
            return h.hexdigest()
    except urllib.error.HTTPError as e:
        return f"http-{e.code}"


def upload(items):
    token = os.environ.get("CLOUDFLARE_API_TOKEN")
    if not token:
        sys.exit("CLOUDFLARE_API_TOKEN is not set (needs Workers R2 Storage: Edit).")
    api = f"https://api.cloudflare.com/client/v4/accounts/{ACCOUNT}/r2/buckets/{BUCKET}/objects/"
    bad = 0
    for n, it in enumerate(items, 1):
        rel = it["path"]
        have = public_sha(rel)
        if have == it["sha256"]:
            continue                                   # already there and identical
        if not have.startswith("http-404"):
            print(f"REFUSED {rel}: a different object already exists ({have[:12]})"); bad += 1; continue
        ctype = mimetypes.guess_type(rel)[0] or "application/octet-stream"
        req = urllib.request.Request(api + urllib.parse.quote(rel, safe=""), data=(ROOT / rel).read_bytes(), method="PUT",
                                     headers={"Authorization": f"Bearer {token}", "Content-Type": ctype,
                                              "Cache-Control": "public, max-age=31536000, immutable"})
        try:
            urllib.request.urlopen(req, timeout=300).read()
        except urllib.error.HTTPError as e:
            print(f"FAILED {rel}: HTTP {e.code}"); bad += 1; continue
        if public_sha(rel) != it["sha256"]:
            print(f"MISMATCH {rel}: public download differs from Git"); bad += 1
        if n % 50 == 0:
            print(f"  {n}/{len(items)}")
    return bad


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("folders", nargs="*")
    ap.add_argument("--upload", action="store_true")
    ap.add_argument("--apply", action="store_true")
    a = ap.parse_args()
    folders = [f.strip("/") for f in (a.folders or PROPOSED)]
    items, skipped = plan(folders)
    total = sum(i["size"] for i in items)
    print(f"{len(items)} data files, {total / 1e6:.0f} MB in {len(folders)} folders; {len(skipped)} non-data files stay on Pages")
    if a.upload:
        bad = upload(items)
        print("upload verified" if not bad else f"{bad} problems: do not run --apply")
        sys.exit(1 if bad else 0)
    if a.apply:
        wrong = [i["path"] for i in items if public_sha(i["path"]) != i["sha256"]]
        if wrong:
            sys.exit(f"{len(wrong)} files are not on R2 with the same content (first: {wrong[0]}). Nothing changed.")
        red = ROOT / "_redirects"
        text = red.read_text()
        add = [f"/{f}/* {PUBLIC}{f}/:splat 302" for f in folders if f"/{f}/* " not in text]
        if add:
            red.write_text(text.rstrip("\n") + "\n" + "\n".join(add) + "\n")
        for i in range(0, len(items), 200):
            subprocess.run(["git", "rm", "-q", "--"] + [it["path"] for it in items[i:i + 200]], cwd=ROOT, check=True)
        print(f"removed {len(items)} files from Git and added {len(add)} redirect rules. Play-test, then commit.")
        return
    for f in folders:
        n = sum(1 for i in items if i["path"].startswith(f + "/"))
        print(f"  {n:5d}  {f}")
    print("Nothing changed. Next: --upload (needs CLOUDFLARE_API_TOKEN), then --apply.")


if __name__ == "__main__":
    main()
