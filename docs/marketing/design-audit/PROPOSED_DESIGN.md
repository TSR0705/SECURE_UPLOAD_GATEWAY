# Proposed design: SUG landing page

> **Status, 14 Dec 2026: the proposed redesign was rejected by the owner.** The current design stays.
> The pictures marked "proposed" below are kept only as a record. What was done instead: the small
> fixes listed at the end of [DESIGN_AUDIT.md](DESIGN_AUDIT.md).

Date: 14 Dec 2026. Status: **proposal only.** Nothing here is implemented. The pictures come from
the static prototype in [`prototype/`](prototype/proposed-landing.html). Decisions:
[DESIGN_DECISIONS.md](DESIGN_DECISIONS.md). Reasons: [DESIGN_AUDIT.md](DESIGN_AUDIT.md).

![Proposed landing page, desktop](previews/03-landing-page-desktop.jpg)

## A. Chosen visual direction

**"Evidence, not decoration."** Premium minimalism for a developer audience, with one cinematic
moment: the byte check at the verify gate.

Directions considered:

| Direction                        | Verdict                                                                                   |
| -------------------------------- | ----------------------------------------------------------------------------------------- |
| Premium minimalism               | **Chosen as the base.** Fits a security product: calm, precise, nothing to hide behind    |
| Developer-first                  | **Chosen for content.** Real statuses, rule IDs and code, at readable sizes               |
| Restrained 2.5D visualisation    | **Kept for one object:** the brand symbol as the gate                                     |
| Editorial technology             | Partly: large titles, one light band. Serif type rejected (the brand kit specifies Geist) |
| Futuristic technical (HUD, glow) | Rejected. It is what the current hero leans on, and it decorates instead of explaining    |
| Cinematic storytelling           | Rejected as a page concept: scroll-driven film sequences cost load time and hide content  |

**Brand personality.** Exact, calm, honest. The page should feel like a well-made instrument.

**Visual identity.** The symbol's two interlocking paths with a diagonal passage stay the central
image: a file passes through it at the verify gate. Lime means two things only: the primary action,
and "verified / trusted".

![Proposed visual system](previews/06-visual-system.png)

**Typography.** Geist for everything, Geist Mono for data. Inter is dropped (decision D15).

| Role           | Size / line height / weight       | Tracking  |
| -------------- | --------------------------------- | --------- |
| Display        | 40 to 72 px (fluid) / 1.0 / 500   | −0.045 em |
| Section title  | 34 to 56 px (fluid) / 1.04 / 500  | −0.035 em |
| State headline | 30 to 40 px (fluid) / 1.08 / 500  | −0.03 em  |
| Card title     | 28 px / 1.14 / 500                | −0.025 em |
| Body           | 17 px / 1.55 / 400                | 0         |
| Supporting     | 15 px / 1.5 / 400                 | 0         |
| Label and data | 13 px mono / 1.4 / 500, uppercase | +0.08 em  |

Nothing is set below 13 px.

**Colour palette.** The brand kit, unchanged. What changes is how it is used.

| Role                | Value                                         | Change                                                 |
| ------------------- | --------------------------------------------- | ------------------------------------------------------ |
| Background          | `#101110`                                     | Kept                                                   |
| Deep (panels)       | `#0D0E0E`                                     | Kept                                                   |
| Surface (cards)     | `#191B19`                                     | Kept                                                   |
| Raised (controls)   | `#222522`                                     | Kept                                                   |
| Lines               | `#292C28`, `#3A3E38`                          | Kept                                                   |
| Primary text        | `#F4F5F1`                                     | Kept                                                   |
| Secondary text      | `#A0A39C` (7.4 : 1 on the background)         | Kept; the dimmer greys used for small text are removed |
| Lime accent         | `#DFFF83`                                     | Kept; restricted to two meanings                       |
| Success / promoted  | `#24C875`                                     | Only on product states                                 |
| Warning / in review | `#E8B84C`                                     | Only on product states                                 |
| Critical / blocked  | `#EF5555`                                     | Only on product states                                 |
| Information         | `#5B9BF3`                                     | Only on product states                                 |
| Paper (new use)     | `#F4F5F1` as a background, ink `#101110` text | One light band for the product section (decision D5)   |

**Spacing, grid, layout.** 1200 px content width, 12 columns, 24 px gutters; 20 px side margin on
phones. Section padding 72 to 128 px (fluid). Spacing steps 8, 16, 24, 40, 56. Radii 6 (chips),
12 (controls), 20 (cards) and pill. One idea per section; no two neighbouring sections share a
composition.

**Components.** Primary button (lime, 48 px), secondary (outline), ink button (on lime or paper);
status pill; proof card; evidence table; stepper; code block; framed screenshot with pins.
Removed: beta pill, floating status chip, micro-interfaces inside cards, marquee strip.

## B. Proposed landing page

Seven sections plus navigation and footer. Desktop height in the prototype: 6,716 px (today
14,368 px).

### 1. Navigation

- **Layout:** full-width bar, 64 px, sticky, hairline below. Brand left; links and actions right.
- **Content:** Workflow, Security, Product, Developers · Sign in (text) · Start free (lime).
- **Interaction:** phone shows brand, Start free and a menu button (44 px).
- **Removed:** the boxed floating bar, Architecture and Pricing links, the boxed Sign in button.

### 2. Hero

![Proposed hero, desktop](previews/01-hero-desktop.png)

- **Layout:** centred text, then one stage panel 380 px high. All of it fits a 1440 × 900 screen;
  at 1366 × 768 the gates and the byte check are visible.
- **Content:** label "Quarantine-first file ingestion"; headline (D11); one sentence; "Start free"
  and "See how it works"; one line of facts: free developer beta, three API calls, no payment details.
- **Visual:** a rail with seven gates, UPLOAD, QUARANTINE, ANALYSE, DECIDE, VERIFY, ENCRYPT,
  PROMOTE. The symbol is the verify gate. Above it, two hash rows: the hash the decision was bound
  to and the re-read hash, with "match". Bottom left: two files held in quarantine (blocked by R3,
  in review by R4). Right of a dashed trust boundary: promoted files.
- **Animation:** one 14-second loop, see section C.
- **Removed:** rings, tick marks, floor grid, beta pill, status chip, marquee, the grey second
  headline line.

Phone: left-aligned text, one full-width button, a progress line of seven dots with the active gate
named, the hash rows, then the file and the held files.

<img src="previews/02-hero-mobile.png" alt="Proposed hero, phone" width="300">

### 3. Security workflow

![The four outcomes of the workflow panel](previews/04-workflow-four-outcomes.jpg)

- **Layout:** title, then one panel: file tabs on top, a seven-step line, a state on the left
  (status pill, headline, two sentences) and an evidence table on the right, a footer line.
- **Content:** four files with four documented outcomes: clean PDF (PROMOTED), malware test file
  (BLOCKED by R3), renamed text file (IN_REVIEW by R4), file changed after the scan (HASH_MISMATCH,
  promotion refused, 0 bytes written). Opens on the last one, the case only SUG's design catches.
- **Interaction:** tabs switch the file; the line shows where it stopped.
- **Animation:** on tab change the line fills step by step (about 250 ms per step), then the state
  and evidence fade in (320 ms).
- **Removed:** the seven-block scroll section and the separate simulation section. Their copy is
  the source for the four states. The per-step code samples move to the documentation links.
- **Kept:** the label "simulation only".

### 4. Security capabilities

- **Layout:** one wide card, two half cards, then three plain columns of text.
- **Content:** (1) the decision is bound to the bytes: two full hashes and the three-step check;
  (2) fixed rules R1 to R7, errors never become ALLOW; (3) the hash-chained audit trail and the
  verify call. Text columns: quarantine first, layered analysis (type and format checks, archive
  limits, ClamAV 1.4.6, YARA-X), a key for every file (AES-256-GCM). Then the "not included
  today" line, unchanged.
- **Animation:** none, except the hash rows drawing once when the card enters view (600 ms).
- **Removed:** the miniature interfaces, the pointer-following light, the endless loops.

### 5. Product showcase

![Proposed product showcase](previews/05-product-showcase.jpg)

- **Layout:** the one light band. Title, three tabs, flat framed screenshot (about 860 px wide)
  with three numbered pins, notes beside it.
- **Content:** the existing real screenshots (developer console, file explorer, operator
  overview) and the existing three notes.
- **Interaction:** tabs switch the screenshot and its notes (crossfade 320 ms).
- **Removed:** the 3D tilt and the captions under the image.
- **Open point:** re-capture the operator screenshots with a neutral name (audit P-20).

### 6. Developer experience (with use cases)

- **Layout:** title and three steps on the left, code block on the right; below, three columns
  "where it fits".
- **Content:** open a session, stream the bytes, wait for a final status; the cURL sample from the
  quick start; links to the quick start and API reference. Use cases: customer documents
  (`documents` preset), profile pictures (`images-only` preset), teams that must show what happened
  (audit verify).
- **Interaction:** cURL / TypeScript tabs, copy button (as today).
- **Removed:** the separate use-case section and the archive use case (decision D16). The four
  steps become the three API calls; creating a project and downloading files stay in the quick start.

### 7. Security architecture (compact)

- **Layout:** three zones in one row (untrusted, quarantine and analysis, trusted) and one audit
  bar. About 670 px instead of 987 px.
- **Content:** the same components as today; the three text columns under the current diagram are
  dropped because section 4 already says them. Link to the system architecture document.
- **Animation:** none.

### 8. Final call to action, plan and footer

- **Layout:** the lime panel: tagline left, plan right.
- **Content:** "Trust every file. Verify every byte." · "Free while in developer beta": 3 projects,
  10 active API keys, 1,000 uploads a month, 25 MB per file · Start free · Read the quick start.
- **Removed:** the separate pricing section. Its "good to know" notes move to the known-limitations
  link in the footer.
- **Footer:** one row: quick start, API reference, security controls, known limitations, GitHub,
  operator sign-in.

## C. Motion design

Rule: movement means a state change. Nothing loops except the hero.

![Six frames of the hero loop](previews/04-hero-loop-storyboard.jpg)

| Animation         | Trigger                | Duration and easing                                                       | Scroll behaviour              | Desktop                         | Phone                                          | Reduced motion                     |
| ----------------- | ---------------------- | ------------------------------------------------------------------------- | ----------------------------- | ------------------------------- | ---------------------------------------------- | ---------------------------------- |
| Hero loop         | Hero in view           | 14 s per pass; moves 0.6 s `cubic-bezier(.2,.8,.2,1)`; verify holds 2.8 s | Pauses when out of view       | File travels the rail           | File stays centred; the progress line advances | Still frame at verify with "match" |
| Hash check (hero) | File reaches verify    | Rows fade in 320 ms; "match" 160 ms later                                 | —                             | Above the gate                  | Under the progress line                        | Shown                              |
| Held files (hero) | Second and third pass  | A file stops at DECIDE and drops to the tray, 600 ms                      | —                             | Tray bottom left                | Tray below the file                            | Shown in the tray                  |
| Workflow tab      | Click or key           | Line fills about 250 ms per step; state 320 ms                            | None; no scroll-linked motion | Panel                           | Same; line without labels                      | Instant                            |
| Proof hashes      | Card enters view, once | 600 ms                                                                    | Once                          | Characters settle left to right | Same                                           | Shown                              |
| Screenshot tabs   | Click                  | Crossfade 320 ms                                                          | —                             | —                               | —                                              | Instant                            |
| Buttons and links | Hover, focus           | 160 ms                                                                    | —                             | 1 px lift                       | Press state                                    | No movement                        |

The prototype implements only the first row, as a timing sketch. The second and third passes
(blocked and held files) are specified here but not built.

Performance rules: transform and opacity only; no scroll listeners; one `IntersectionObserver`
pauses the hero loop off-screen; no animation below the hero runs until it is in view.

## D. Technical recommendations

Everything stays inside `apps/dashboard/src/app/welcome/`. No new dependency. No backend change.
Dashboard and console untouched, with one exception noted below.

| Part            | Approach                                                                                                                                         |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| Tokens          | Replace the size, radius and colour values in `welcome.module.css` with the seven sizes and four radii as CSS variables                          |
| Hero            | Rewrite `scene.tsx` as CSS keyframes on a server component plus a small client hook for pause and reduced motion. Motion is not needed for it    |
| Workflow        | Merge `pipeline.tsx`, `story-visual.tsx` and `simulation.tsx` into one client component with a four-state data object taken from `content.ts`    |
| Capabilities    | Reduce `capabilities.tsx` to three cards; delete the micro-visuals and `SpotCard`                                                                |
| Product         | Keep the tab logic in `product.tsx`; remove the tilt; add pins                                                                                   |
| Sections        | Fold use cases into `developers.tsx`, pricing into the closing panel in `sections.tsx`                                                           |
| Fonts           | Remove the Inter font file from the page (if D15 is approved)                                                                                    |
| Google Fonts    | Move the `@import` from `globals.css` to the dashboard layouts. **This touches dashboard CSS and needs your approval** (D17)                     |
| Headline markup | Keep real spaces between word spans (audit P-11)                                                                                                 |
| Tests           | `scripts/e2e-responsive.mjs` has 11 landing checks and `scripts/e2e-customer-journey.mjs` clicks "Get started"; both need updating with the page |
| Verification    | Same gates as before: overflow at 360 to 1440 px, axe, layout shift, production build, both e2e scripts                                          |

Expected complexity: hero medium; workflow medium; capabilities, product, closing small; system
clean-up small; test updates small. The largest risk is the hero loop on low-end phones, which is
why the phone version keeps the file still and moves only the progress line.

## E. Implementation priority

1. **Small, objective fixes first** (independent of the redesign): one sign-up label and target
   (D13), remove the archive claim (D16), heading for the capability section (P-10), headline
   spacing (P-11), Google Fonts import (D17).
2. **Hero and headline** (D1, D2, D11): the largest effect on first impression.
3. **Workflow panel** (D3, D9): removes about 3,700 px.
4. **Capabilities, product band, closing** (D4, D5, D10).
5. **System clean-up and tests** (D8, D12, D15), then the full verification pass.

Can wait: dashboard accent alignment (D18), neutral operator screenshots (P-20), the second and
third hero passes.

## Limits of this proposal

- The prototype is static HTML rendered in Chromium at three widths. It has not been tested for
  accessibility, on Safari or Firefox, or on real phones.
- The hero loop is a sketch of order and timing.
- Copy in the prototype is taken from the current page and the product audit. The proposed
  headline and the line "three API calls to integrate" are new wording for facts already stated on
  the page.
- No claim is made about conversion. The site has no traffic data to compare against.
