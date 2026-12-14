# Design decisions: SUG landing page

> **Status, 14 Dec 2026: the proposed redesign was rejected by the owner.** The current design stays.
> The pictures marked "proposed" below are kept only as a record. What was done instead: the small
> fixes listed at the end of [DESIGN_AUDIT.md](DESIGN_AUDIT.md).

Date: 14 Dec 2026. Page audited: `/welcome` at commit `7a10c4c` (the version live on
`sug-dashboard.vercel.app`). Nothing in the application was changed. The "proposed" pictures come
from a static prototype in [`prototype/`](prototype/proposed-landing.html), not from the product.

**How to use this file:** look at each picture, then tick one box under it. Reasons and measurements
are in [DESIGN_AUDIT.md](DESIGN_AUDIT.md); the full specification is in
[PROPOSED_DESIGN.md](PROPOSED_DESIGN.md).

## The three decisions that matter most

1. **D6: cut the page to about half its length** (10 sections to 7). Everything else follows from it.
2. **D1 + D11: the new hero and its headline.** The headline wording is your call.
3. **D5: one light band for the product screenshots.** It is the biggest change of character.

## All decisions at a glance

"Objective" means a measured or checkable problem. "Subjective" means a design choice that needs
your approval; it is a recommendation, not a fact.

| #   | Area                    | Current issue                                                                                 | Proposed solution                                                                        | Expected benefit                                        | Priority | Kind       | Decision    |
| --- | ----------------------- | --------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- | ------------------------------------------------------- | -------- | ---------- | ----------- |
| D0  | Visual direction        | Careful but busy: small grey monospace everywhere, the same story told five times             | "Evidence, not decoration": fewer, larger elements; one moment of motion; one light band | Reads as a product page instead of documentation        | High     | Subjective | ☐           |
| D1  | Hero, desktop           | Scene cut by the fold on laptops; six competing button shapes; main button only scrolls       | Seven labelled gates and the byte check on the first screen; one primary action          | The differentiator is seen without scrolling            | High     | Mixed      | ☐           |
| D2  | Hero, phone             | Works, but the scene is unlabelled and four pills come first                                  | Named progress line, readable hash check, one full-width button                          | Small gain; consistency with desktop                    | Medium   | Subjective | ☐           |
| D3  | Workflow section        | 3,738 px and 432 words for seven text steps                                                   | One interactive panel, 1,069 px                                                          | Same content in under a third of the height             | High     | Objective  | ☐           |
| D4  | Capability cards        | Six dense cards, text at 10 to 12 px, two half-empty cards                                    | Three proof cards plus three plain sentences                                             | Readable; the main claim gets the most room             | High     | Mixed      | ☐           |
| D5  | Product showcase        | Dark screenshot on dark page, tilted, captions far away                                       | Flat screenshot on one light band with numbered pins                                     | The real product becomes the clearest image on the page | High     | Subjective | ☐           |
| D6  | Page structure, desktop | 14,368 px, 10 sections, about 1,890 words                                                     | 6,716 px, 7 sections, about 940 words                                                    | Less scrolling, no repeated story                       | High     | Objective  | ☐           |
| D7  | Page structure, phone   | 17,952 px, about 21 screens                                                                   | About 9,950 px, about 12 screens                                                         | Same                                                    | High     | Objective  | ☐           |
| D8  | Type, colour, shape     | 24 font sizes, 59 % of text under 13 px, 15 radii, 4 font families                            | 7 sizes (13 px minimum), 4 radii, Geist + Geist Mono                                     | Consistency and legibility                              | High     | Mixed      | ☐           |
| D9  | Simulation              | Separate section that opens empty                                                             | Merged into the workflow panel, always shows a result                                    | One fewer section; no dead area                         | Medium   | Objective  | ☐           |
| D10 | Pricing and closing     | A pricing section for one free plan, then a second closing section                            | Plan limits inside the closing panel                                                     | About 1,000 px shorter; one clear last action           | Medium   | Subjective | ☐           |
| D11 | Headline wording        | Line one is generic; the differentiator is grey                                               | Option A, B or C below                                                                   | Says what is different in the first line                | High     | Subjective | ☐ A ☐ B ☐ C |
| D12 | Navigation              | Five links including Pricing and Architecture; boxed "Sign in"                                | Four links (Workflow, Security, Product, Developers), text "Sign in", "Start free"       | Simpler bar; one lime element                           | Low      | Subjective | ☐           |
| D13 | Sign-up label           | Three labels for one action; hero button goes to `#developers`                                | "Start free" everywhere, always to sign-up                                               | Predictable action                                      | High     | Objective  | ☐           |
| D14 | Motion                  | 41 animations run after load, 26 of them off-screen; rings and grid are decoration            | One 14-second hero loop, state changes in the workflow, everything else still            | Calmer page, less work for the browser                  | Medium   | Mixed      | ☐           |
| D15 | Body typeface           | Geist for titles and Inter for body look almost the same                                      | Geist for both (removes one 48 KB font file)                                             | One less family to load and maintain                    | Low      | Subjective | ☐           |
| D16 | Archive use case        | The page advertises the `archives-strict` preset, which cannot be created in the beta (BE-04) | Remove the claim until the backend is fixed                                              | The page stops promising something that fails           | High     | Objective  | ☐           |
| D17 | Google Fonts request    | The public page requests Google Fonts although its fonts are self-hosted                      | Load that stylesheet only where the dashboard needs it (touches dashboard CSS)           | No third-party request on the public page               | Medium   | Objective  | ☐           |
| D18 | Dashboard lime          | Dashboard accent `#D2F84B` differs from brand lime `#DFFF83`                                  | Align the dashboard (separate task, outside the landing page)                            | One brand colour                                        | Low      | Subjective | ☐           |

No critical problem was found: nothing on the page blocks understanding, use or sign-up.

---

## D1. Hero on a laptop

![Current and proposed hero on a 1366 × 768 laptop](previews/compare-D01-hero-desktop.jpg)

Full proposed hero at 1440 × 900: [previews/01-hero-desktop.png](previews/01-hero-desktop.png).

☐ Approve ☐ Approve with changes ☐ Keep current

## D2. Hero on a phone

![Current and proposed hero on a 390 × 844 phone](previews/compare-D02-hero-mobile.jpg)

The current phone hero is the best part of today's page. This change is mainly for consistency.

☐ Approve ☐ Approve with changes ☐ Keep current

## D11. Headline wording (subjective)

![Three headline options](previews/D11-headline-options.jpg)

All three are true statements about the product. A is used in the mockups.

☐ A ☐ B ☐ C ☐ Other: ____________

## D3. How it works

![Current seven-step scroll section and the proposed single panel](previews/compare-D03-workflow.jpg)

The left picture is a still capture; on the real page each step brightens as you scroll to it.
All four outcomes of the proposed panel: [previews/04-workflow-four-outcomes.jpg](previews/04-workflow-four-outcomes.jpg).

☐ Approve ☐ Approve with changes ☐ Keep current

## D9. Simulation

![Current simulation section and the proposed merged panel](previews/compare-D09-simulation.jpg)

☐ Approve (merge into D3) ☐ Keep as a separate section

## D4. Security capabilities

![Current six cards and proposed three proofs](previews/compare-D04-capabilities.jpg)

☐ Approve ☐ Approve with changes ☐ Keep current

## D5. Product showcase (subjective)

![Current dark showcase and proposed light band](previews/compare-D05-product.jpg)

The light band is the one place where the page stops being dark. If you prefer an all-dark page,
keep the layout (flat screenshot, pins) and drop the light background.

☐ Approve light band ☐ Approve layout, keep it dark ☐ Keep current

## D6. Whole page, desktop

![Current and proposed full page at the same scale](previews/compare-D06-page-length-desktop.jpg)

Full size: [current](previews/current-desktop-full.jpg) · [proposed](previews/03-landing-page-desktop.jpg).

☐ Approve the 7-section structure ☐ Approve with changes ☐ Keep 10 sections

## D7. Whole page, phone

![Current and proposed full page on a phone at the same scale](previews/compare-D07-page-length-mobile.jpg)

Full size: [current](previews/current-mobile-full.jpg) · [proposed](previews/03-landing-page-mobile.jpg).

☐ Approve ☐ Approve with changes ☐ Keep current

## D8. Type, colour and shape

![Measured inventory of the current page against the proposed system](previews/compare-D08-visual-system.jpg)

Full board: [previews/06-visual-system.png](previews/06-visual-system.png).

☐ Approve ☐ Approve with changes ☐ Keep current

## D10. Pricing and closing

![Current pricing and closing sections and the proposed single panel](previews/compare-D10-pricing-closing.jpg)

☐ Approve ☐ Keep a separate pricing section

## D14. Motion

![Six frames of the proposed hero loop](previews/04-hero-loop-storyboard.jpg)

Open [`prototype/proposed-landing.html`](prototype/proposed-landing.html) in a browser to see the
loop move. It is a sketch of timing and order, not final animation.

☐ Approve ☐ Approve with changes ☐ Keep current motion

## Decisions without a picture

| #   | Question                                                                          | Your answer                   |
| --- | --------------------------------------------------------------------------------- | ----------------------------- |
| D12 | Reduce the navigation to four links and one lime button?                          | ☐ Yes ☐ No                    |
| D13 | Use "Start free" for every sign-up button and send them all to sign-up?           | ☐ Yes ☐ Other label: ________ |
| D15 | Use Geist for body text and drop Inter?                                           | ☐ Yes ☐ Keep Inter            |
| D16 | Remove the archive use case until BE-04 is fixed?                                 | ☐ Yes ☐ Fix BE-04 first       |
| D17 | Move the Google Fonts import out of the public page (small dashboard CSS change)? | ☐ Yes ☐ No                    |
| D18 | Align the dashboard accent with the brand lime as a separate task?                | ☐ Yes ☐ Later ☐ No            |

## What the pictures are, and are not

- "Current" pictures are screenshots of a production build of commit `7a10c4c`, taken on 14 Dec 2026 in
  Chromium. The live site was checked in a browser the same day and has the same sections.
- "Proposed" pictures are screenshots of a static HTML prototype with the real brand symbol, the
  real fonts and one real dashboard screenshot. No customers, numbers or features were invented.
- The prototype was rendered only in Chromium at 1440, 1366 and 390 px. It has not been
  accessibility-tested and is not production code.
- Heights and word counts for "proposed" are those of the prototype; the built page will differ a
  little.
