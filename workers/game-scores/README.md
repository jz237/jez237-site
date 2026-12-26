# game-scores

Shared leaderboard API for the games on jez237.com, served at
`https://game-scores.jez237.workers.dev`. Boards live in the `SCORES` KV
namespace under `lb:<gameId>`; each keeps the best 50 entries.

- `GET /scores/:gameId` returns the board as a JSON array, best first.
- `POST /scores/:gameId` takes `{ initials, score }` plus optional `wave`,
  `level`, `wallsCleared`, `phase`. Initials are stored as 1–4 letters or
  digits and every other field as a whole number, so a board never holds
  markup.
- `GET /games` lists the ids of boards that have a score.
- `GET /runs/:gameId/:id` returns `{ run }`, the run behind one row (see below).

Any game may use any id (letters, digits, `-`, `_`, up to 64 characters);
there is no list to register a new game in. Daily and per-table boards rely
on that.

## Runs

Boards whose id starts with `marble-diorama-` may keep the run itself, so that
others can race its ghost. A post to such a board may carry `run`: up to 8,192
letters, digits, `-` and `_`, opaque to this service (the game packs it with
`encodeRun` in `scripts/marble-diorama-reimagined/src/meta/challenge.mjs` and
checks every number in it before use).

- A run is kept only if its row enters the **top 10**, in KV under
  `run:<gameId>:<id>` with a random twelve-letter id. The public row then has
  `run: "<id>"`. When the row leaves the top 10 the run is deleted and the row
  loses the field; the score stays on the board.
- A run that is malformed or too long is ignored and the score still counts.
- These boards accept a body of up to 16 KB, for the run alone: everything else
  must fit in the usual 2 KB. All other boards behave exactly as before and
  ignore a `run` field.
- One post is still one post for every limit. `GET /runs` uses the read limit;
  answers may be cached for a day because an id never changes its run.
- Entering the top 10 with a run costs one more KV write, and one delete when it
  pushes another run out. Two posts to one board in the same instant can leave a
  run without a row or a row without its run (`404`, which the game expects).

Deploy this before the version of the game that sends runs, or after it: the
game sends the score again without the run if an older service refuses the size.

## Limits

The API is public, so abuse is bounded per visitor address:

| Limit | Value | Why |
| --- | --- | --- |
| Posts, all boards | 8 per minute | Changing the board id used to dodge the cooldown. |
| New boards | 3 per minute | Stops one address filling storage with junk ids. |
| Reads | 240 per minute | A hub page loads many boards at once; a scraper does not need more. |
| Posts to one board | 1 per minute | Original cooldown, unchanged. |

A request over a limit gets `429` with `{"error":"too fast, wait a moment"}`,
the same answer the games already handle. The first three use Workers Rate
Limiting bindings, which count per Cloudflare location and cost no storage
writes. A score that cannot enter a full board is acknowledged without a write.

## Deploy

    node --test workers/game-scores/index.test.mjs
    cd workers/game-scores && npx wrangler deploy

Roll back with `npx wrangler rollback` from the same directory.

Ranked arcade clients may include a v4 UUID as `submissionId`. Retrying the
same ID returns the existing rank while it remains on that board instead of
adding another row. IDs are not part of the public scores response. The
cross-board write limit still applies to retries.
