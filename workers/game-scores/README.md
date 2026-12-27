# game-scores

Shared leaderboard API for the games on jez237.com, served at
`https://game-scores.jez237.workers.dev`. Boards live in the `SCORES` KV
namespace under `lb:<gameId>`; each keeps the best 50 entries.

- `GET /scores/:gameId` returns the board as a JSON array, best first.
- `POST /scores/:gameId` takes `{ initials, score }` plus optional `wave`,
  `level`, `wallsCleared`, `phase` (and `player` on one board, see "The World
  ranking"). Initials are stored as 1–4 letters or
  digits and every other field as a whole number, so a board never holds
  markup.
- `GET /games` lists the ids of boards that have a score.
- `GET /runs/:gameId/:id` returns `{ run }`, the run behind one row (see below).

Any game may use any id (letters, digits, `-`, `_`, up to 64 characters);
there is no list to register a new game in. Daily and per-table boards rely
on that.

## Runs

The boards of the thirteen Marble Madness courses, `marble-diorama-<course>` and
`marble-diorama-<course>-mirror` (`RUN_BOARDS` in `index.mjs`; add a new course
there), may keep the run itself, so that others can race its ghost. A post to
such a board may carry `run`: up to 6,000 letters, digits, `-` and `_`, opaque to this service (the game packs it with
`encodeRun` in `scripts/marble-diorama-reimagined/src/meta/challenge.mjs` and
checks every number in it before use).

- A run is kept only if its row enters the **top 10**, in KV under
  `run:<gameId>:<id>` with a random twelve-letter id. The public row then has
  `run: "<id>"`. When the row leaves the top 10 the public row loses the field;
  the score stays on the board.
- A run pushed out after standing for a day or more is kept for another 30 days,
  and its row remembers it (`run` and `rest` in the stored row, never in public).
  So after a flood of false scores, delete the false rows from `lb:<gameId>` and
  the ghosts are back; the next score posted makes them permanent. A younger run
  is deleted at once, or one address could fill the storage by pushing out its own.
- Every run ends by itself after two years, so one that no row names goes too.
- These boards refuse a score over 200,000 (`400`); an honest run stays below
  40,000. All other boards take up to 999,999,999 as before.
- A run that is malformed or too long is ignored and the score still counts.
- These boards accept a body of up to 16 KB, for the run alone: everything else
  must fit in the usual 2 KB. All other boards behave exactly as before and
  ignore a `run` field.
- One post is still one post for every limit. `GET /runs` uses the read limit;
  answers may be cached for a day because an id never changes its run.
- Entering the top 10 with a run costs one more KV write, and one delete (or, for
  a run older than a day, one read and one write) when it pushes another run out.
  Two posts to one board in the same instant can leave a run without a row or a
  row without its run (`404`, which the game expects).

Deploy this before the version of the game that sends runs, or after it: the
game sends the score again without the run if an older service refuses the size.

## The World ranking

`marble-diorama-world` adds up a player's best score on each of the thirteen
Marble Madness courses (`COURSES` in `index.mjs`; `level` says how many of them
are in the total). It is the one board with a **single row per player**.

- A post needs `player`, a random secret of 22 to 64 letters, digits, `-` and `_`
  that the browser keeps for itself. Without one it is refused (`400`), before it
  uses up the minute. Stored with the row is only a sixteen-letter piece of its
  SHA-256 hash; `GET` and the answer to a post show `initials`, `score`, `ts` and
  `level` and never the hash, and the hash would not open the row either.
- A better total replaces the player's row. A lower or equal one changes nothing
  but the initials. The answer adds `score`, `level` and `ts` of the row as it now
  stands, which is how the game finds its own row in the public list.
- `level` must be 1 to 13 and `score` at most 40,000 for each course counted.
- Initials say nothing about who somebody is: two players may both be `JEZ`. Who
  clears the browser's storage, or plays in a second browser, is a new player.
- To take a row off by hand, delete it from `lb:marble-diorama-world`. The player
  returns with the next run that is signed.
- All other boards ignore a `player` field and work as before.

**Deploy this service before the game that posts to that board.** An older service
takes the board for an ordinary one and adds a row, without an owner, with every post.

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
