# slop-audit

Find AI-generated slop in a UI, a codebase or a piece of copy, with evidence and a fix order.

![slop-audit](assets/hero.png)

A page can pass every visual check and still leak a secret, race a fetch and carry `any` through its whole boundary. A codebase can be immaculate and still render the same card grid as every other generated product. This skill scans both surfaces: what the user sees, and the source that produced it.

It is the operational half of [slop-design](https://github.com/Remostarts/slop-design). Design prevents; audit detects, tracks and orders the fixes.

## How it works

Four passes, run in order, each finding carrying a pattern ID, a rule ID where one applies (`R-XX`), a file and line citation, an evidence class, a confidence level and a severity.

1. **Quality failures.** WCAG AA contrast, text against the viewport edge, justified text without hyphenation, skipped heading levels, tiny body text, dead interactive elements, happy-path-only states. Contrast is verified by the bundled checker, formula, or reference table, never by eye; keyboard, focus, 200% zoom, 44px targets and colour-only status are checked here too.
2. **Catalogued patterns.** 245 patterns across 18 categories: visual, typography, colour, layout, motion, copy, imagery, quality, composition, accessibility, design tokens, state coverage, real content, responsive, interaction, dark mode, hospitality and engineering. Copy findings also run the deeper pass in `references/copywriting.md`.
3. **Composition.** The page as a whole: archetype uniformity, card-grid and price-pill aggregation, signature footer, graded embeds, retail menu chrome. For hospitality targets, the H1-H18 venue contract. App screens run the dashboard checks in `references/app-comments.md`.
4. **Source.** The E1-E58 code contract: derived state, effects without cleanup, fetch in `useEffect` with no abort, god components, index keys, `any` and non-null assertions at the trust boundary, secrets in the client bundle, `dangerouslySetInnerHTML`. Comment hygiene lives in `references/app-comments.md`.

Stage 1 blockers outrank every aesthetic finding: Q9 (broken JS contract), H15 (fabricated venue claim) and the E security tier (E38, E39, E41-E43). The Hard Gate rules (R-02, R-03, R-17, R-18, R-23 to R-28, R-32 to R-38) are blocker or major by definition, never nits.

Before remediation, a triage step classifies the result as heavy, light, or none. Heavy runs the full fix order; light is polish only, with larger ideas left in the report; none means at most two or three suggested refinements with exact values and no edits without agreement.

## What is in the repo

| Path | Purpose |
|---|---|
| `SKILL.md` | The skill entry point: modes, passes, evidence model, report format |
| `references/slop-patterns.md` | The full 245-pattern catalog with detection rules |
| `references/design-spec.md` | The construction contract the audit measures against |
| `references/code-slop-guide.md` | E1-E58 source contract, grep signatures, per-framework equivalents |
| `references/fix-order.md` | Prioritised fix sequence to prevent cosmetic churn |
| `references/fix-order-summary.md` | Condensed eight-stage sequence with per-stage pattern IDs |
| `references/report-template.md` | Direction / findings / needs verification / exemptions / validation |
| `references/hallmark-gates.md` | 57 slop-test gates and 20 theme checks |
| `references/luxury-hospitality-protocol.md` | H1-H18 detection catalog, heuristics, exemptions |
| `references/content-quality-guidelines.md` | Copy and content quality rules |
| `references/regex-debugging.md` | Pattern-extraction pitfalls for the scan |
| `references/rule-gate.md` | 38 rules, three tiers, liveliness dials, four-block Delivery Gate |
| `references/copywriting.md` | Copy patterns, human-writing guardrails, voice calibration |
| `references/accessibility-mobile.md` | Contrast formula and table, keyboard, focus, states, reflow |
| `references/app-comments.md` | Dashboard screens and code-comment hygiene |
| `references/contrast-check.py` | WCAG contrast checker, with a self-test against the table |

## Install

### With an AI agent

Paste [`prompt.md`](prompt.md). It detects the OS, asks where skills live, copies the skill, verifies the frontmatter and tells you how to run a first scan.

### Manually

```bash
git clone https://github.com/Remostarts/slop-audit.git
mkdir -p ~/.agents/skills/slop-audit
cp -R slop-audit/SKILL.md slop-audit/references slop-audit/README.md ~/.agents/skills/slop-audit/
```

On Windows PowerShell, the same target is `%USERPROFILE%\.agents\skills\slop-audit`. If your agent reads skills from another directory, use that one instead.

Restart the session, then:

```text
/skill slop-audit --scan .
```

## Use

| Command | What it does |
|---|---|
| `/skill slop-audit` | Audit the current working directory |
| `/skill slop-audit --scan PATH` | Audit a specific directory |
| `/skill slop-audit --list` | List tracked findings with status, grouped by category |
| `/skill slop-audit --clear` | Remove resolved entries from the tracker |

A scan writes to the target project, never to this repo:

```bash
mkdir -p ./.slop-tracker/references ./.slop-tracker/notes
```

Findings are stored in `./.slop-tracker/slop-log.json` with an exemption trail. Read `references/report-template.md` before presenting results, and `references/fix-order.md` before fixing anything: it stops a cosmetic pass from hiding a Stage 1 blocker.

## Evidence model

Every finding states how it was established, not just that it exists:

- **Evidence:** Observed, Measured, Inferred or Unknown.
- **Confidence:** Confirmed, Probable, Candidate or Exempted.
- **Severity:** blocker, major or nit.

An inference is never promoted to a fact. Unknown scope is stated, not filled in.

## The pair

[slop-design](https://github.com/Remostarts/slop-design) is the contract an agent reads before generating UI. This repo audits what already exists. Install both for the full loop.

Each repo is self-contained. A few references are byte-identical between them so either can be installed alone.

## Scope

- Reads the target project; writes only inside its `.slop-tracker/` directory.
- No network calls, no telemetry, no remote upload.
- It reports and orders fixes; it does not edit the audited project unless you ask.

## Credits and lineage

Built by Remostarts. Integrates slop patterns from `miqdadbadjuber/anti-slop`, `discountry/ritmex-skills` (anti-ui-slop), and the motion principles popularised by Emil Kowalski: transform/opacity only, named transitions, duration scaled to frequency.

v3.5.0 extends the source-code catalog with material from `Vanszs/Anti-AI-UI` (MIT), `design-taste-frontend`, `emilkowalski/skills`, `impeccable` (Apache 2.0) and `leeskills` (MIT): the E category, A9-A16, and the evidence-class and completion-rule discipline.

v3.6.0 merges the antislop rule system (MIT, `miqdadbadjuber/anti-slop`) as four references and a contrast checker. The 245 pattern IDs are unchanged.

Third-party material remains under its own license. See [`LICENSE`](LICENSE) for this repository's terms.

v3.7.0 adapts the five direction lines (Product, Character, World, Moments, Signature), the heavy/light/none triage, the spacing and detail tokens, the copy-mechanics table, and the chart and stat-card rules from [`heydamir/unslop`](https://github.com/heydamir/unslop) by Damir Sokolovsky ([@heydamir](https://x.com/heydamir)), licensed CC BY 4.0. The wording has been rewritten to fit this catalog, and the source's story-video pipeline and scripts are not included.

## Version

3.7.0. The skill frontmatter is the source of truth.


## Support & Contributing

Maintained by **Remostarts** under the [MIT License](LICENSE).

- **Issues & Feature Requests:** Open an issue in the [Remostarts/slop-audit](https://github.com/Remostarts/slop-audit/issues) repository.
- **Contributions:** Pull requests are welcome.
