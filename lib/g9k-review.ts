/**
 * Game9K review — a static quality rubric for generated games, derived from
 * the Game9K Starter Kit validator (`src/lib/manifestValidator.js` in
 * khanhlegood1/Game9K-Starter-Kit).
 *
 * The portal validator checks real game packages (manifest, NĐ 147 legal
 * classification, gzip budget, an eval/escape security scanner). Benchmark
 * runs are single self-contained HTML documents instead of packages, so this
 * module adapts the same concerns into checks that can be evaluated from the
 * HTML alone — no browser, no API keys, computed at build/display time.
 *
 * See docs/G9K-REVIEW.md for the rubric and tier definitions.
 */

export type G9kCheckStatus = "pass" | "warn" | "fail" | "info";

export type G9kCheck = {
  id: string;
  label: string;
  status: G9kCheckStatus;
  /** Human detail for non-passing checks (e.g. measured size). */
  detail?: string;
  /** Score weight; info checks carry 0 and never affect the score. */
  weight: number;
};

/** Mirrors the Game9K CLI `decide` language (GO_FOR_LAUNCH readiness). */
export type G9kTier = "GO_FOR_LAUNCH" | "NEEDS_WORK" | "BLOCKED";

export type G9kReview = {
  /** 0–100 weighted score across scored checks. */
  score: number;
  tier: G9kTier;
  checks: G9kCheck[];
  /** Number of scored checks that passed. */
  passed: number;
  /** Total number of scored checks (excludes info checks). */
  scored: number;
  /** Uncompressed document size in KB (the G9K budget is measured on gzip; raw ≤ budget is a conservative stand-in). */
  rawKb: number;
};

/** Game9K instant-play budget for portal packages (README: "trần 125 KB"). */
export const G9K_BUDGET_KB = 125;

export const G9K_TIER_LABELS: Record<G9kTier, string> = {
  GO_FOR_LAUNCH: "Go for launch",
  NEEDS_WORK: "Needs work",
  BLOCKED: "Blocked"
};

const TIER_GO_MIN = 85;
const TIER_NEEDS_WORK_MIN = 60;

function has(html: string, pattern: RegExp) {
  return pattern.test(html);
}

type Spec = {
  id: string;
  label: string;
  weight: number;
  /** Return pass/fail (or warn) with an optional detail string. */
  run: (html: string) => { ok: boolean; warn?: boolean; detail?: string };
};

const SPECS: Spec[] = [
  {
    id: "self-contained",
    label: "No external assets",
    weight: 12,
    run: (html) => {
      const external =
        /<script[^>]*\bsrc\s*=\s*["'](?:https?:)?\/\//i.test(html) ||
        /<link[^>]*\bhref\s*=\s*["'](?:https?:)?\/\//i.test(html) ||
        /<(?:img|source|iframe|video|audio|embed|object)\b[^>]*\b(?:src|data)\s*=\s*["'](?:https?:)?\/\//i.test(
          html
        ) ||
        /url\(\s*["']?(?:https?:)?\/\//i.test(html) ||
        /@import\s+(?:url\()?["']?(?:https?:)?\/\//i.test(html);
      return { ok: !external, detail: external ? "references a remote asset" : undefined };
    }
  },
  {
    id: "budget",
    label: `Within ${G9K_BUDGET_KB} KB budget`,
    weight: 8,
    run: (html) => {
      const rawKb = Math.round((new TextEncoder().encode(html).length / 1024) * 10) / 10;
      return {
        ok: rawKb <= G9K_BUDGET_KB,
        detail: rawKb <= G9K_BUDGET_KB ? `${rawKb} KB` : `${rawKb} KB exceeds ${G9K_BUDGET_KB} KB`
      };
    }
  },
  {
    id: "document-shell",
    label: "Mobile-ready document shell",
    weight: 5,
    run: (html) => {
      const missing: string[] = [];
      if (!/^\s*<!doctype html>/i.test(html)) missing.push("doctype");
      if (!/<meta[^>]+charset/i.test(html)) missing.push("charset");
      if (!/<meta[^>]+name\s*=\s*["']viewport/i.test(html)) missing.push("viewport");
      return {
        ok: missing.length === 0,
        detail: missing.length ? `missing ${missing.join(", ")}` : undefined
      };
    }
  },
  {
    id: "no-dynamic-exec",
    label: "No eval / new Function",
    weight: 12,
    run: (html) => {
      const bad = has(html, /\beval\s*\(/) || has(html, /\bnew\s+Function\s*\(/);
      return { ok: !bad, detail: bad ? "dynamic code execution is forbidden" : undefined };
    }
  },
  {
    id: "no-frame-escape",
    label: "No frame navigation or cookie access",
    weight: 12,
    run: (html) => {
      const bad =
        has(html, /(?:window\.)?(?:top|parent)\s*\.\s*location/i) ||
        has(html, /(?:top|parent)\s*\.\s*document/i) ||
        has(html, /document\s*\.\s*cookie/i);
      return { ok: !bad, detail: bad ? "parent/top escape attempt detected" : undefined };
    }
  },
  {
    id: "no-network",
    label: "No runtime network calls",
    weight: 10,
    run: (html) => {
      const bad =
        has(html, /\bfetch\s*\(/) ||
        has(html, /\bXMLHttpRequest\b/) ||
        has(html, /\bnew\s+WebSocket\b/) ||
        has(html, /\bsendBeacon\s*\(/);
      return { ok: !bad, detail: bad ? "calls the network at runtime" : undefined };
    }
  },
  {
    id: "no-localhost",
    label: "No localhost endpoints",
    weight: 3,
    run: (html) => {
      const bad = has(html, /https?:\/\/(?:localhost|127\.0\.0\.1)\b/i);
      return { ok: !bad, warn: bad, detail: bad ? "points at localhost" : undefined };
    }
  },
  {
    id: "no-dialogs",
    label: "No blocking alert/confirm/prompt",
    weight: 5,
    run: (html) => {
      const bad = has(html, /\b(?:alert|confirm|prompt)\s*\(/);
      return { ok: !bad, warn: bad, detail: bad ? "blocking dialog" : undefined };
    }
  },
  {
    id: "game-loop",
    label: "Animation loop",
    weight: 10,
    run: (html) => ({
      ok: has(html, /\brequestAnimationFrame\s*\(/) || has(html, /\bsetInterval\s*\(/)
    })
  },
  {
    id: "keyboard",
    label: "Keyboard controls",
    weight: 6,
    run: (html) => ({
      ok:
        has(html, /\bkeydown\b|\bkeyup\b/i) ||
        has(html, /\bkeyCode\b/) ||
        has(html, /\bevent\s*\.\s*key\b|\be\s*\.\s*key\b/)
    })
  },
  {
    id: "pointer",
    label: "Pointer or touch controls",
    weight: 6,
    run: (html) => ({
      ok: has(
        html,
        /addEventListener\(\s*["'](?:click|pointerdown|mousedown|touchstart|touchend|pointermove|mousemove)/i
      ) || has(html, /\bon(?:click|touchstart|pointerdown|mousedown)\s*=/i)
    })
  },
  {
    id: "score",
    label: "Score or progress display",
    weight: 5,
    run: (html) => ({ ok: has(html, /\b(?:score|points|distance|level)\b/i) })
  },
  {
    id: "restart",
    label: "Game-over and restart flow",
    weight: 5,
    run: (html) => ({
      ok: has(html, /\b(?:game\s*over|restart|play\s*again|try\s*again|retry)\b/i)
    })
  },
  {
    id: "title",
    label: "Has a page title",
    weight: 3,
    run: (html) => ({ ok: has(html, /<title>\s*\S[^<]*<\/title>/i) })
  }
];

/** Advisory-only check: portal candidacy needs the Game9K SDK/ads lifecycle. */
function sdkHookCheck(html: string): G9kCheck {
  const integrated = has(html, /\bGame9K\b/);
  return {
    id: "g9k-sdk",
    label: "Game9K SDK hooks",
    weight: 0,
    status: integrated ? "pass" : "info",
    detail: integrated ? undefined : "not integrated — add when porting to Game9K Portal"
  };
}

/**
 * Evaluate a generated game document against the Game9K rubric.
 * Pure string analysis — safe to run at build time and on the client.
 */
export function reviewGameHtml(html: string, options?: { broken?: boolean }): G9kReview {
  const checks: G9kCheck[] = SPECS.map((spec) => {
    const result = spec.run(html);
    const status: G9kCheckStatus = result.ok ? "pass" : result.warn ? "warn" : "fail";
    return {
      id: spec.id,
      label: spec.label,
      status,
      detail: result.detail,
      weight: spec.weight
    };
  });

  checks.push(sdkHookCheck(html));

  const scored = checks.filter((check) => check.weight > 0);
  const passed = scored.filter((check) => check.status === "pass").length;
  const totalWeight = scored.reduce((sum, check) => sum + check.weight, 0);
  const earned = scored.reduce((sum, check) => {
    if (check.status === "pass") return sum + check.weight;
    if (check.status === "warn") return sum + check.weight / 2;
    return sum;
  }, 0);

  const score = totalWeight > 0 ? Math.round((earned / totalWeight) * 100) : 0;
  const tier: G9kTier = options?.broken
    ? "BLOCKED"
    : score >= TIER_GO_MIN
      ? "GO_FOR_LAUNCH"
      : score >= TIER_NEEDS_WORK_MIN
        ? "NEEDS_WORK"
        : "BLOCKED";

  const rawKb = Math.round((new TextEncoder().encode(html).length / 1024) * 10) / 10;

  return { score, tier, checks, passed, scored: scored.length, rawKb };
}
