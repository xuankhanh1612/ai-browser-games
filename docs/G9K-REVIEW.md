# Game9K review rubric

Every run on this site is scored by a static **Game9K review** — a quality
rubric derived from the
[Game9K Starter Kit](https://github.com/khanhlegood1/Game9K-Starter-Kit)
validator (`src/lib/manifestValidator.js` + the `g9k` CLI `validate`/`decide`
commands). The implementation lives in `lib/g9k-review.ts`; scores are computed
at build/display time from the generated HTML alone — no browser, no API keys,
no model calls.

## Why Game9K

Game9K is the standards-compliant portal standard this benchmark treats as the
serious reviewer: instant-play package budgets, an iframe sandbox security
scan, NĐ 147/2024 legal classification, and a deterministic `decide` command
that returns `GO_FOR_LAUNCH` / `NEEDS_WORK` readiness. The benchmark runs are
single self-contained HTML documents rather than portal packages, so the rubric
adapts the same concerns into checks that can be evaluated statically.

## Checks and weights

Scored checks (weight → status `pass` = full weight, `warn` = half, `fail` = 0):

| # | Check | Weight | Derived from Game9K |
|---|-------|-------:|---------------------|
| 1 | No external assets (`<script>/<link>/<img>/css url()` to http(s)) | 12 | self-contained package rule |
| 2 | Within 125 KB budget (raw document size stand-in for the gzip budget) | 8 | README budget "trần 125 KB" / `budgets.max_gzip_kb` |
| 3 | Mobile-ready document shell (doctype + charset + viewport) | 5 | WebView/mobile packaging |
| 4 | No `eval` / `new Function` | 12 | static scanner: "Dynamic code execution is forbidden" |
| 5 | No frame navigation or cookie access (`top/parent.location`, `document.cookie`) | 12 | static scanner: "Forbidden parent frame navigation or cookie access" |
| 6 | No runtime network calls (`fetch`, `XMLHttpRequest`, `WebSocket`, `sendBeacon`) | 10 | offline instant-play requirement |
| 7 | No `localhost` endpoints *(warn)* | 3 | validator warning |
| 8 | No blocking `alert`/`confirm`/`prompt` *(warn)* | 5 | portal UX: blocking dialogs are forbidden in embeds |
| 9 | Animation loop (`requestAnimationFrame` or `setInterval`) | 10 | runnable game requirement |
| 10 | Keyboard controls | 6 | benchmark prompt requirements |
| 11 | Pointer or touch controls | 6 | benchmark prompt requirements (mobile) |
| 12 | Score or progress display | 5 | game completeness |
| 13 | Game-over and restart flow | 5 | game completeness |
| 14 | Has a page title | 3 | document sanity |

Advisory (never affects the score):

- **Game9K SDK hooks** — reports `not integrated` until a run references
  `Game9K` (ads lifecycle / portal bridge). Needed for real portal
  candidacy, not for this benchmark.

Score = earned / total weight × 100, rounded.

## Tiers

Mirrors the Game9K CLI `decide` language:

| Tier | Condition |
|------|-----------|
| `GO_FOR_LAUNCH` | score ≥ 85 |
| `NEEDS_WORK` | score ≥ 60 |
| `BLOCKED` | score < 60, **or** the generated HTML fails to parse (the existing `broken` flag) |

## Where it shows up

- **Gallery cards** — a `G9K <score>` chip (border turns solid for
  `GO_FOR_LAUNCH`, dashed for `BLOCKED`).
- **Game page player** — a `Game9K review` block with score, tier, every
  flagged check, `passed/total`, document size, and advisory notes.
- **Compare table** — a `G9K` column with the score per run.

## Notes and limits

- The rubric is a **static approximation**: it reads source text, so it can
  over- or under-report (e.g. a `score` string in a comment). It intentionally
  mirrors what the Game9K static scanner can also prove without executing the
  game; runtime behavior (physics feel, difficulty curve) still needs a human
  or model review pass.
- The Game9K budget is measured on **gzip** (`gzipSync` in the CLI); this
  rubric reports **raw** KB and applies the 125 KB ceiling to it as a
  conservative stand-in (all current runs are far below it).
- Scores are recomputed whenever `generated/*.json` changes — regenerate runs
  with `pnpm generate:games-together` / `pnpm generate:games-other` and the
  chips update on the next build.
