# R2 media storage

Music and selected standalone videos migrated on October 11, 2026. The canonical
public origin is `https://media.jez237.com`, backed by `jez237-site-media` R2.
`media-r2-manifest.json` records exact object paths, byte counts and SHA-256 hashes.
Keep these pointers in Git; do not recommit the migrated binaries.

The Amiga player fetches both MP3 soundtracks and original MOD files directly
from R2. Video pages use R2 too. Cloudflare Pages middleware redirects exact old
URLs, including known retired video aliases. The global CSP permits this origin.
R2 CORS allows the existing site, mirror and local test origins.

The SID player library (`experiments/sid-player/sids/`, 2,465 files) moved to R2 at the
same path on December 11, 2026 to keep Pages under its 20,000-file limit. Every object was
checked against its Git SHA-256 by public download. `app.js` loads `sids/` paths from
`https://media.jez237.com/experiments/sid-player/`; `_redirects` forwards old URLs. Add new
SID tunes to R2, not Git. The files stay in Git history if they are ever needed.

As of December 11, 2026, the GitHub Pages mirror no longer runs
`scripts/restore_legacy_media.py` to rehydrate the 21 legacy R2 videos (~421 MiB)
into its disposable payload, keeping the mirror well under GitHub's 1 GB limit
and avoiding deploy sync timeouts. `scripts/restore_legacy_media.py` remains in
Git for reference only; never run it for Cloudflare. `jez237.com` (Cloudflare
Pages) continues serving and redirecting all manifest objects from `media.jez237.com`.

Bulk game assets are the next candidates (prepared December 11, 2026, not yet moved):
`python3 scripts/move_game_assets_to_r2.py` lists a proposed 2,061 files (511 MB) in five game folders.
`--upload` needs `CLOUDFLARE_API_TOKEN` and verifies every object by public download; `--apply` then adds the
`_redirects` rules and removes the files from Git. Play-test each game touched before committing.

## GitHub mirror size budget (November 9, 2026)

GitHub Pages is a secondary mirror, not the canonical host. Its previous payload
grew to 5.7 GiB on disk (4.97 GB uploaded) and intermittently timed out while
syncing. Successful retries did not resolve the unsupported payload size.

Only in the GitHub workflow, `games/` and `demos/` are now lightweight HTML
entry points opening the matching page on `https://jez237.com/`, preserving
query strings and fragments. All source/game/media files remain in Git and
Cloudflare unchanged. The build derives entry points from the Git tree without
downloading those sections' large assets. Old mirror service workers unregister
and move their own open windows to the canonical game; unrelated apps and caches
are untouched. The mirror 404 also forwards deep navigation in those two sections.
The shared `demos/assets/` thumbnails remain local for the main landing page.
The mirror is no longer an independent offline host for games/demos; raw asset
fetches must use the canonical site. Legacy R2 video rehydration on the mirror
was subsequently retired on December 11, 2026 (see above).

`scripts/prepare_pages_mirror.py check _site` rejects
payloads exceeding 900,000,000 bytes including a per-file tar-header reserve. This
is an aggregate GitHub limit, separate from the Cloudflare 25 MiB per-file guard.
Do not raise the budget or pass this GitHub-only payload to Cloudflare. Further
growth must be addressed by offloading media or routing additional sections.

For new media: upload to R2 without overwriting different existing objects,
verify full public-download checksums and playback, add a manifest entry, and
update the relevant catalog/player URL. Canonical redirects are derived directly
from the manifest by `shared/media-redirects.mjs`; do not duplicate those entries
in a separate map. Only retired URL aliases and separately hosted masters need
explicit legacy mappings. Version parameters in manifest URLs and incoming
query strings are both retained. Run `node --test scripts/media-r2.test.mjs`
before publishing manifest or redirect changes.
The Pages entry point uses a bundler-compatible JSON import; the portable
handler is tested directly. Verify Functions compilation against the hosted
Pages compiler (currently Wrangler 3.114.17), not only the newer local CLI.
Never delete a source copy until verification and an independent backup exist.

The separate `jz237/multimedia` repository holds full-resolution-master pointers
and the legacy-video deployment workflow. Both repositories' selected media history was cleaned with Jez's authorization.
The website's protected main branch normally forbids force pushes. The one-time
rewrite temporarily allows the coordinated update, then restores that protection.
Old clones must resynchronize or transplant only their unpublished changes onto
the rewritten history; never merge or force-push the old history back. The
deployment baseline retains the same protected tree with its mapped commit ID.
GitHub's reported storage may lag until server-side garbage collection.

Deployment watch paths skip root documentation, local agent instructions and
test-only changes. Public content, runtime code and deployment guards still run
their existing validation; genuine site updates are not delayed.

## GitHub Pages sync-timeout recovery (November 9, evening)

The under-budget mirror can still stall in GitHub's `deployment_queued` or
`syncing_files` states. Observed uploads around 823 MB passed all build/size
checks but hit `deploy-pages`' ten-minute client timeout; a later near-identical
payload succeeded in 23 seconds. This is separate from the repaired size issue.

The action hard-caps each attempt at ten minutes (`MAX_TIMEOUT = 600000`),
even when its input requests more. The workflow uses that supported limit
inside a 25-minute job cap, with a separate bounded recovery attempt. On an action failure, `.github/scripts/pages_recovery.py`
reads the backend status for that exact repository/commit. A late `succeed`
result is accepted without another submission. Only a confirmed
`deployment_cancelled` permits a single retry of the same artifact after a
30-second backoff. Active, unknown, missing, or explicitly failed status blocks
retry. User/run cancellation never triggers recovery. Build/size/auth errors
are not weakened; a final success gate keeps exhausted or blocked recovery red.
Recovery is recorded in the job summary, not silently reported as first-try
success. The workflow keeps serialization and all existing payload/media guards.
