#!/usr/bin/env python3
"""Append one generated GPT Image 2 prompt entry to archive JSON.

Usage:
  append-entry.py --title "..." --prompt "..." --image /path/to/generated.png \
    --tests "..." --slot morning
"""
from __future__ import annotations

import argparse
import datetime as dt
import fcntl
import importlib.util
import json
import mimetypes
import os
import re
import shlex
import shutil
import subprocess
from pathlib import Path
from PIL import Image, ImageOps
from urllib.parse import urlparse

from duplicate_guard import assert_unique_candidate, build_metadata
from factual_groups import GROUPS as FACTUAL_GROUPS, classify as classify_factual_group

ROOT = Path(__file__).resolve().parent
DATA = ROOT / "gallery-data.json"
PROMPTS = ROOT / "prompts.json"
WORLDS = ROOT / "worlds-data.json"
FACTUAL_INFOGRAPHICS = ROOT / "factual-infographics-data.json"
HYBRID_CREATURES = ROOT / "hybrid-creatures-data.json"
CREATURE_DESIGNS = ROOT / "creature-designs-data.json"
RANDOM_RENDERING_STYLES = ROOT / "random-rendering-style-data.json"
WORLD_THAT_NEVER_WAS = ROOT / "world-that-never-was-data.json"
MACHINE_DREAMS = ROOT / "machine-dreams-data.json"
IMPOSSIBLE_DOCUMENTARY = ROOT / "impossible-documentary-data.json"
STRANGE_BOTANICALS = ROOT / "strange-botanicals-data.json"
# Retro series (Jez, 2026-12-10, 1580775659264020634): one collection per daily series.
RETRO_SERIES = {
    "ghost-sign": ROOT / "ghost-signs-data.json",
    "one-corner-four-eras": ROOT / "four-eras-data.json",
    "worlds-fair": ROOT / "worlds-fairs-data.json",
    "lost-prog-album": ROOT / "lost-prog-albums-data.json",
    "retro-tech-ad": ROOT / "retro-tech-ads-data.json",
}
OCEAN_SCENES = ROOT / "ocean-scenes-data.json"
GALACTIC_PICTURES = ROOT / "galactic-pictures-data.json"
IMAGES = ROOT / "images"
THUMBS = ROOT / "thumbs"
MANIFEST = ROOT / "manifest.json"
DEFAULT_R2_ACCOUNT_ID = "ac73a259dff5a3cbeccbb78824ac0db6"
DEFAULT_R2_BUCKET = "jez237-site-media"
DEFAULT_R2_PREFIX = "image-gen-2-benchmark/images"
DEFAULT_R2_THUMB_PREFIX = "image-gen-2-benchmark/thumbs"
DEFAULT_R2_PUBLIC_BASE_URL = "https://media.jez237.com/image-gen-2-benchmark/images/"
GENERATED_SOURCE_ROOT = Path("/home/jez237/.openclaw/media/tool-image-generation").resolve()
APPEND_LOCK = Path("/home/jez237/.openclaw/state/daily-image-archive-append.lock")
FACTUAL_SOURCE_TYPES = {
    "government-agency",
    "university",
    "peer-reviewed-journal",
    "professional-scientific-organization",
    "veterinary-reference",
    "animal-welfare-organization",
    "museum",
    "standards-body",
    "manufacturer-technical-documentation",
}


def article_builder():
    """build-infographic-articles.py as a module: it owns the checks and the file for the factual page text."""
    spec = importlib.util.spec_from_file_location("build_infographic_articles", ROOT / "build-infographic-articles.py")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def slugify(value: str) -> str:
    value = value.lower().strip()
    value = re.sub(r"[^a-z0-9]+", "-", value)
    return value.strip("-")[:70] or "daily-prompt"


def load(path: Path) -> list[dict]:
    if not path.exists():
        return []
    return json.loads(path.read_text())


def save(path: Path, data: list[dict]) -> None:
    path.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n")


def upload_to_r2(dest: Path, bucket: str, prefix: str, wrangler_bin: str) -> str:
    key = f"{prefix.strip('/')}/{dest.name}"
    content_type = mimetypes.guess_type(dest.name)[0] or "application/octet-stream"
    cmd = [
        *shlex.split(wrangler_bin),
        "r2",
        "object",
        "put",
        f"{bucket}/{key}",
        "--file",
        str(dest),
        "--remote",
        "--content-type",
        content_type,
        "--cache-control",
        "public, max-age=31536000, immutable",
    ]
    env = os.environ.copy()
    env.setdefault("CLOUDFLARE_ACCOUNT_ID", DEFAULT_R2_ACCOUNT_ID)
    subprocess.run(cmd, check=True, env=env)
    return key


def save_archive_jpeg(src: Path, dest: Path) -> None:
    with Image.open(src) as im:
        # Stock image generation already retains verified, upright JPEGs.
        # Keep those exact bytes rather than introducing another lossy encode.
        if im.format == "JPEG" and im.getexif().get(274, 1) == 1:
            im.load()
            shutil.copyfile(src, dest)
            return
        im = ImageOps.exif_transpose(im)
        if im.mode in ("RGBA", "LA") or (im.mode == "P" and "transparency" in im.info):
            rgba = im.convert("RGBA")
            bg = Image.new("RGB", rgba.size, (255, 255, 255))
            bg.paste(rgba, mask=rgba.getchannel("A"))
            im = bg
        elif im.mode != "RGB":
            im = im.convert("RGB")
        im.save(dest, "JPEG", quality=92, optimize=True, progressive=True, subsampling=0)


def save_thumb(src: Path, dest: Path) -> str:
    """Write a 640px WebP thumbnail and return the image's dominant color."""
    with Image.open(src) as im:
        im = ImageOps.exif_transpose(im).convert("RGB")
        r, g, b = im.resize((1, 1), Image.LANCZOS).getpixel((0, 0))
        im.thumbnail((640, 640), Image.LANCZOS)
        im.save(dest, "WEBP", quality=78, method=6)
    return f"#{r:02x}{g:02x}{b:02x}"


def rebuild_monthly(data: list[dict]) -> None:
    """Regenerate gallery-YYYY-MM.json chunks + manifest.json from full data."""
    def sort_key(item: dict):
        return (str(item.get("date") or ""), str(item.get("slot") or ""), str(item.get("id") or ""))

    data = sorted(data, key=sort_key, reverse=True)
    months: dict[str, list[dict]] = {}
    for item in data:
        months.setdefault(str(item.get("date") or "")[:7] or "undated", []).append(item)
    manifest: dict = {"total": len(data), "months": []}
    for key, items in months.items():
        fname = f"gallery-{key}.json"
        (ROOT / fname).write_text(json.dumps(items, indent=2, ensure_ascii=False) + "\n")
        dates: dict[str, int] = {}
        for it in items:
            d = str(it.get("date") or "undated")
            dates[d] = dates.get(d, 0) + 1
        manifest["months"].append({
            "key": key,
            "file": fname,
            "count": len(items),
            "dates": [{"date": d, "count": c} for d, c in dates.items()],
        })
    MANIFEST.write_text(json.dumps(manifest, indent=2, ensure_ascii=False) + "\n")


def normalized_text(value: object) -> str:
    return " ".join(str(value or "").split()).casefold()


def source_urls_from_note(source_note: str) -> set[str]:
    return {
        match.rstrip(".])},;:")
        for match in re.findall(r"https://[^\s,;]+", source_note)
    }


def validate_factual_evidence(
    evidence_path: Path,
    factual_topic: str,
    source_note: str,
) -> dict:
    """Load and validate the durable, claim-level provenance for one infographic."""
    if not evidence_path.is_file():
        raise SystemExit(f"Factual evidence file not found: {evidence_path}")
    try:
        evidence = json.loads(evidence_path.read_text())
    except (OSError, json.JSONDecodeError) as exc:
        raise SystemExit(f"Invalid factual evidence JSON: {exc}") from exc
    if not isinstance(evidence, dict):
        raise SystemExit("Factual evidence must be a JSON object.")
    if evidence.get("schemaVersion") != 1:
        raise SystemExit("Factual evidence schemaVersion must be 1.")
    if normalized_text(evidence.get("topic")) != normalized_text(factual_topic):
        raise SystemExit("Factual evidence topic must exactly match --factual-topic.")

    checked_at = evidence.get("checkedAt")
    if not isinstance(checked_at, str) or not checked_at.strip():
        raise SystemExit("Factual evidence requires a non-empty checkedAt timestamp.")
    try:
        dt.datetime.fromisoformat(checked_at.replace("Z", "+00:00"))
    except ValueError as exc:
        raise SystemExit("Factual evidence checkedAt must be ISO-8601.") from exc

    sources = evidence.get("sources")
    if not isinstance(sources, list) or len(sources) < 2:
        raise SystemExit("Factual evidence requires at least two independent sources.")

    source_ids: set[str] = set()
    publishers: set[str] = set()
    source_urls: set[str] = set()
    validated_sources: list[dict] = []
    for index, source in enumerate(sources, start=1):
        if not isinstance(source, dict):
            raise SystemExit(f"Factual evidence source {index} must be an object.")
        source_id = source.get("id")
        publisher = source.get("publisher")
        title = source.get("title")
        source_type = source.get("sourceType")
        url = source.get("url")
        if not all(isinstance(value, str) and value.strip() for value in (source_id, publisher, title, source_type, url)):
            raise SystemExit(
                f"Factual evidence source {index} requires id, publisher, title, sourceType, and url."
            )
        if source_id in source_ids:
            raise SystemExit(f"Factual evidence source id is duplicated: {source_id}")
        if source_type not in FACTUAL_SOURCE_TYPES:
            allowed = ", ".join(sorted(FACTUAL_SOURCE_TYPES))
            raise SystemExit(f"Unsupported factual sourceType {source_type!r}; use one of: {allowed}")
        parsed = urlparse(url)
        if parsed.scheme != "https" or not parsed.netloc:
            raise SystemExit(f"Factual evidence source {source_id} must use a direct https:// URL.")
        source_ids.add(source_id)
        publishers.add(normalized_text(publisher))
        source_urls.add(url)
        validated_sources.append({
            "id": source_id,
            "publisher": publisher.strip(),
            "title": title.strip(),
            "sourceType": source_type,
            "url": url,
        })

    if len(publishers) < 2:
        raise SystemExit("Factual evidence sources must come from at least two independent publishers.")
    if len(source_urls) < 2:
        raise SystemExit("Factual evidence sources must use at least two distinct direct URLs.")

    claims = evidence.get("claims")
    if not isinstance(claims, list) or not claims:
        raise SystemExit("Factual evidence requires a non-empty claim sheet.")
    validated_claims: list[dict] = []
    for index, claim in enumerate(claims, start=1):
        if not isinstance(claim, dict):
            raise SystemExit(f"Factual evidence claim {index} must be an object.")
        statement = claim.get("claim")
        supporting_ids = claim.get("sourceIds")
        if not isinstance(statement, str) or not statement.strip():
            raise SystemExit(f"Factual evidence claim {index} requires non-empty claim text.")
        if not isinstance(supporting_ids, list) or not supporting_ids:
            raise SystemExit(f"Factual evidence claim {index} requires at least one source id.")
        if any(not isinstance(source_id, str) or source_id not in source_ids for source_id in supporting_ids):
            raise SystemExit(f"Factual evidence claim {index} cites an unknown source id.")
        validated_claims.append({
            "claim": statement.strip(),
            "sourceIds": supporting_ids,
        })

    note_urls = source_urls_from_note(source_note)
    if len(note_urls) < 2:
        raise SystemExit(
            "Factual infographics require --factual-source-note with at least two distinct direct https:// source URLs."
        )
    if not note_urls.issubset(source_urls):
        raise SystemExit(
            "Every URL in --factual-source-note must exactly match a source in --factual-evidence-file."
        )

    return {
        "schemaVersion": 1,
        "checkedAt": checked_at,
        "sources": validated_sources,
        "claims": validated_claims,
    }


def validate_factual_text(
    text_path: Path,
    title: str,
    factual_topic: str,
    factual_description: str,
    source_note: str,
    evidence: dict,
) -> dict:
    """Load and check one infographic's page text against its own record, before anything is made or saved.

    The daily pipeline calls this before it generates the picture, and main() calls it before it saves or
    uploads anything, so a text that needs fixing never leaves a half-finished entry behind.
    """
    builder = article_builder()
    text = builder.read_text_file(Path(text_path).expanduser().resolve())
    draft_row = {
        "title": title,
        "factualInfographic": {
            "topic": factual_topic.strip(),
            "description": factual_description.strip(),
            "sourceNote": source_note.strip(),
        },
    }
    problems = builder.check_text("page text", text, draft_row, evidence)
    if problems:
        raise SystemExit(f"The factual page text needs fixing (see {builder.GUIDE}):\n  " + "\n  ".join(problems))
    return text


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--title", required=True)
    ap.add_argument("--prompt", required=True)
    ap.add_argument("--image", required=True, help="Path to generated image file")
    ap.add_argument("--tests", default="")
    ap.add_argument("--date", default=dt.datetime.now().astimezone().date().isoformat())
    ap.add_argument("--slot", default=dt.datetime.now().astimezone().strftime("%H%M"))
    ap.add_argument("--batch", default="Daily Prompt")
    ap.add_argument("--model", default="openai/gpt-image-2")
    ap.add_argument("--size", default="1024x1024")
    ap.add_argument("--enforce-unique", action="store_true", help="Reject archive-wide duplicate concepts, styles, and image pixels")
    ap.add_argument("--concept-key", default="", help="Stable subject/action/setting identity used by the duplicate gate")
    ap.add_argument("--no-style-reuse", action="store_true", help="Reject previously used rendering families even if approved for reuse")
    ap.add_argument("--style-family", default="", help="Canonical broad rendering family; required for scheduled random-style entries")
    ap.add_argument("--world-name", default="")
    ap.add_argument("--world-description", default="")
    ap.add_argument("--world-continuity", default="")
    ap.add_argument("--world-entry-description", default="")
    ap.add_argument("--world-only", action="store_true", help="Append to worlds-data.json only, not the main prompt gallery")
    ap.add_argument("--factual-topic", default="")
    ap.add_argument("--factual-description", default="")
    ap.add_argument("--factual-source-note", default="")
    ap.add_argument(
        "--factual-group", default="", choices=("",) + FACTUAL_GROUPS,
        help="Topic page for a factual infographic. Omit to derive it from the factual_subtype note and the title.",
    )
    ap.add_argument(
        "--factual-evidence-file",
        default="",
        help="JSON claim sheet with the independently fetched sources supporting a factual infographic",
    )
    ap.add_argument(
        "--factual-text-file",
        default="",
        help="JSON with the infographic's page text (dek, glance, sections), written from the claim sheet as "
             "INFOGRAPHIC_TEXT.md describes; checked here and saved to infographic-article-text.json",
    )
    ap.add_argument("--factual-infographic-only", action="store_true", help="Append to factual-infographics-data.json only, not the main prompt gallery")
    ap.add_argument("--hybrid-name", default="")
    ap.add_argument("--hybrid-image-kind", choices=["infographic", "wild"], default="infographic")
    ap.add_argument("--hybrid-description", default="")
    ap.add_argument("--hybrid-continuity", default="")
    ap.add_argument("--hybrid-creature-only", action="store_true", help="Append to hybrid-creatures-data.json only, not the main prompt gallery")
    ap.add_argument("--creature-design-name", default="")
    ap.add_argument("--creature-design-description", default="")
    ap.add_argument("--creature-design-template", default="")
    ap.add_argument("--creature-design-only", action="store_true", help="Append to creature-designs-data.json only, not the main prompt gallery")
    ap.add_argument("--random-rendering-style-medium", default="")
    ap.add_argument("--random-rendering-style-description", default="")
    ap.add_argument("--random-rendering-style-template", default="")
    ap.add_argument("--random-rendering-style-only", action="store_true", help="Append to random-rendering-style-data.json only, not the main prompt gallery")
    ap.add_argument("--world-that-never-was-artifact", default="")
    ap.add_argument("--world-that-never-was-description", default="")
    ap.add_argument("--world-that-never-was-template", default="")
    ap.add_argument("--world-that-never-was-only", action="store_true", help="Append to world-that-never-was-data.json only, not the main prompt gallery")
    ap.add_argument("--skip-r2-upload", action="store_true", help="Copy the image locally but do not upload it to Cloudflare R2")
    ap.add_argument(
        "--delete-source-after-success",
        action="store_true",
        help="Delete the exact generated source after JPEG conversion, R2 upload, and archive writes succeed",
    )
    ap.add_argument("--r2-bucket", default=os.environ.get("IMAGE_ARCHIVE_R2_BUCKET", DEFAULT_R2_BUCKET))
    ap.add_argument("--r2-prefix", default=os.environ.get("IMAGE_ARCHIVE_R2_PREFIX", DEFAULT_R2_PREFIX))
    ap.add_argument("--r2-thumb-prefix", default=os.environ.get("IMAGE_ARCHIVE_R2_THUMB_PREFIX", DEFAULT_R2_THUMB_PREFIX))
    ap.add_argument("--r2-public-base-url", default=os.environ.get("IMAGE_ARCHIVE_R2_PUBLIC_BASE_URL", DEFAULT_R2_PUBLIC_BASE_URL))
    ap.add_argument("--wrangler-bin", default=os.environ.get("WRANGLER_BIN", "wrangler"))
    args = ap.parse_args()

    if args.slot in {"serious-cinematic-cat", "visual-thought-experiment"} or normalized_text(args.batch) in {
        "data as artifact", "subject as artifact", "cats doing people things", "visual thought experiments",
    }:
        ap.error("This image collection has been retired.")

    if args.slot == "quietly-uncanny-domestic":
        raise SystemExit("Quietly Uncanny was retired by the owner on 2026-10-15; do not upload or republish it.")

    # Serialize check-and-append so two scheduler/retry processes cannot both
    # pass uniqueness against the same archive snapshot.
    APPEND_LOCK.parent.mkdir(parents=True, exist_ok=True)
    append_lock_handle = APPEND_LOCK.open("a+")
    fcntl.flock(append_lock_handle.fileno(), fcntl.LOCK_EX)

    is_factual_infographic = (
        args.factual_topic.strip()
        or args.slot == "factual-infographic"
        or args.title.lower().startswith("factual infographic:")
    )
    source_note = args.factual_source_note.strip()
    factual_evidence: dict | None = None
    if is_factual_infographic:
        if not args.title.lower().startswith("factual infographic:"):
            raise SystemExit("Factual infographic titles must begin exactly with 'Factual infographic:'.")
        if not args.factual_topic.strip() or not args.factual_description.strip():
            raise SystemExit("Factual infographics require non-empty --factual-topic and --factual-description.")
        if not args.factual_evidence_file.strip():
            raise SystemExit("Factual infographics require --factual-evidence-file with a source-backed claim sheet.")
        factual_evidence = validate_factual_evidence(
            Path(args.factual_evidence_file).expanduser().resolve(),
            args.factual_topic.strip(),
            source_note,
        )

    # The text for the infographic's text page. It is checked now, before anything is saved or uploaded,
    # against the same record the page builder will check it against.
    factual_text: dict | None = None
    builder = None
    if args.factual_text_file.strip():
        if not is_factual_infographic:
            raise SystemExit("--factual-text-file is only for factual infographics.")
        builder = article_builder()
        factual_text = validate_factual_text(
            Path(args.factual_text_file), args.title, args.factual_topic, args.factual_description,
            source_note, factual_evidence,
        )

    src = Path(args.image).expanduser().resolve()
    if not src.exists():
        raise SystemExit(f"Image not found: {src}")
    if args.delete_source_after_success and GENERATED_SOURCE_ROOT not in src.parents:
        raise SystemExit(
            "Refusing source deletion outside the generated-image directory: "
            f"{GENERATED_SOURCE_ROOT}"
        )

    if args.enforce_unique:
        if not args.concept_key.strip():
            raise SystemExit("--enforce-unique requires --concept-key.")
        assert_unique_candidate(
            ROOT,
            title=args.title,
            prompt=args.prompt,
            slot=args.slot,
            concept_key=args.concept_key,
            style_family=args.style_family,
            image=src,
            allow_style_reuse=not args.no_style_reuse,
        )

    IMAGES.mkdir(parents=True, exist_ok=True)
    base_slug = slugify(f"{args.date}-{args.slot}-{args.title}")
    dest = IMAGES / f"{base_slug}.jpg"
    n = 2
    while dest.exists():
        dest = IMAGES / f"{base_slug}-{n}.jpg"
        n += 1
    save_archive_jpeg(src, dest)
    THUMBS.mkdir(parents=True, exist_ok=True)
    thumb_dest = THUMBS / f"{dest.stem}.webp"
    color = save_thumb(dest, thumb_dest)
    if args.skip_r2_upload:
        r2_key = ""
    else:
        r2_key = upload_to_r2(dest, args.r2_bucket, args.r2_prefix, args.wrangler_bin)
        upload_to_r2(thumb_dest, args.r2_bucket, args.r2_thumb_prefix, args.wrangler_bin)

    entry = {
        "id": dest.stem,
        "title": args.title,
        "tests": args.tests,
        "prompt": args.prompt,
        "image": f"images/{dest.name}",
        "thumb": f"thumbs/{thumb_dest.name}",
        "color": color,
        "date": args.date,
        "batch": args.batch,
        "slot": args.slot,
        "model": args.model,
        "size": args.size,
    }
    if args.enforce_unique:
        entry["dedup"] = build_metadata(args.concept_key, args.style_family, src)
    if args.world_name.strip():
        entry["world"] = {
            "name": args.world_name.strip(),
            "description": args.world_description.strip(),
            "continuity": args.world_continuity.strip(),
            "entryDescription": args.world_entry_description.strip() or args.tests,
        }
    if is_factual_infographic:
        entry["factualInfographic"] = {
            "topic": args.factual_topic.strip(),
            "description": args.factual_description.strip(),
            "sourceNote": source_note,
            "evidence": factual_evidence,
            "group": args.factual_group or classify_factual_group(args.title, args.tests),
        }
    if args.hybrid_name.strip() or args.slot in {"hybrid-creature-infographic", "hybrid-creature-wild"}:
        entry["hybridCreature"] = {
            "name": args.hybrid_name.strip() or args.title,
            "imageKind": args.hybrid_image_kind,
            "description": args.hybrid_description.strip() or args.tests,
            "continuity": args.hybrid_continuity.strip(),
        }
    if args.creature_design_name.strip() or args.slot == "creature-design":
        entry["creatureDesign"] = {
            "name": args.creature_design_name.strip() or args.title,
            "description": args.creature_design_description.strip() or args.tests,
            "template": args.creature_design_template.strip(),
        }
    if args.random_rendering_style_medium.strip() or args.slot == "random-image-style":
        entry["randomRenderingStyle"] = {
            "medium": args.random_rendering_style_medium.strip() or args.title,
            "description": args.random_rendering_style_description.strip() or args.tests,
            "template": args.random_rendering_style_template.strip(),
        }
    if args.world_that_never_was_artifact.strip() or args.slot == "world-that-never-was":
        entry["worldThatNeverWas"] = {
            "artifact": args.world_that_never_was_artifact.strip() or args.title,
            "description": args.world_that_never_was_description.strip() or args.tests,
            "template": args.world_that_never_was_template.strip(),
        }

    exclusive = [args.world_only, args.factual_infographic_only, args.hybrid_creature_only, args.creature_design_only, args.random_rendering_style_only, args.world_that_never_was_only]
    if sum(1 for flag in exclusive if flag) > 1:
        raise SystemExit("--world-only, --factual-infographic-only, --hybrid-creature-only, --creature-design-only, --random-rendering-style-only, and --world-that-never-was-only are mutually exclusive")
    if args.world_only:
        paths = (WORLDS,)
    elif args.factual_infographic_only:
        paths = (FACTUAL_INFOGRAPHICS,)
    elif args.hybrid_creature_only:
        paths = (HYBRID_CREATURES,)
    elif args.creature_design_only:
        paths = (CREATURE_DESIGNS,)
    elif args.random_rendering_style_only:
        paths = (RANDOM_RENDERING_STYLES,)
    elif args.world_that_never_was_only:
        paths = (WORLD_THAT_NEVER_WAS,)
    else:
        paths = (DATA, PROMPTS)
        if entry.get("factualInfographic"):
            paths = (DATA, PROMPTS, FACTUAL_INFOGRAPHICS)
        if entry.get("hybridCreature"):
            paths = (*paths, HYBRID_CREATURES)
        if entry.get("creatureDesign"):
            paths = (*paths, CREATURE_DESIGNS)
        if entry.get("randomRenderingStyle"):
            paths = (*paths, RANDOM_RENDERING_STYLES)
        if entry.get("worldThatNeverWas"):
            paths = (*paths, WORLD_THAT_NEVER_WAS)
        if args.slot == "machine-dream":
            paths = (*paths, MACHINE_DREAMS)
        if args.slot == "impossible-documentary":
            paths = (*paths, IMPOSSIBLE_DOCUMENTARY)
        if args.slot == "strange-botanical":
            paths = (*paths, STRANGE_BOTANICALS)
        if args.slot in RETRO_SERIES:
            paths = (*paths, RETRO_SERIES[args.slot])
        if args.slot == "ocean-exploration":
            paths = (*paths, OCEAN_SCENES)
        if args.slot == "outer-space-exploration":
            paths = (*paths, GALACTIC_PICTURES)
    for path in paths:
        data = load(path)
        data.append(entry)
        save(path, data)
        if path == DATA:
            rebuild_monthly(data)
    in_factual_archive = FACTUAL_INFOGRAPHICS in paths and bool(entry.get("factualInfographic"))
    if factual_text is not None and in_factual_archive:
        builder.store_text(entry["id"], factual_text)

    if args.delete_source_after_success:
        src.unlink()
        print(f"Deleted generated source after successful archive transaction: {src}")

    if r2_key:
        base = args.r2_public_base_url.rstrip("/") + "/"
        print(f"Uploaded image to R2: {base}{dest.name}")
    print(json.dumps(entry, indent=2, ensure_ascii=False))
    if in_factual_archive:
        if factual_text is not None:
            print(f"Saved the page text for {entry['id']}. Run build-infographic-articles.py to build its page.")
        else:
            print(article_builder().missing_text_notice([entry["id"]]))


if __name__ == "__main__":
    main()
