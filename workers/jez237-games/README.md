# jez237-games

The zone route jez237.com/games/* is managed separately from Wrangler. Do not
attach duplicate routes or enable workers.dev. The shared asset tree serves
game files at their original paths. Entry HTML, catalog files and sw.js stay
on Pages behind the Worker to preserve analytics, redirects, browser saves,
Astra multiplayer CSP and service-worker update policies. Static misses go to
Pages. A retired game returns 410 with just an offline uninstaller at sw.js.

Pinball's frozen server and D1 binding come from ../pinball-dreams-ii-jez237;
only that server receives the leaderboard binding. Its 407 assets are checked
against the original manifest. Do not deploy that legacy config separately.
Keep the verified recovery asset directory outside Git. To refresh that copy
while the live game is healthy, run node workers/pinball-dreams-ii-jez237/stage-assets.mjs
with an absolute path to a **new** empty directory.

Run python3 workers/jez237-games/stage.py COMMIT ABSOLUTE_EMPTY_BUILD_DIRECTORY
ABSOLUTE_PINBALL_ASSET_DIRECTORY from the repository on one line. Use a verified,
pushed commit. This reads the Git tree directly, never untracked local files.
Review inputs, scan secrets and run wrangler deploy inside that build directory.
Never deploy --pilot over the shared route. Check /games/hosting-version.json
against git rev-parse COMMIT:games and exercise the catalog, games and Pinball
scores. Restore the previous Worker version and corresponding Pages release
together if an update fails. Never delete the D1 database during a rollback.
