# Design audit: SUG landing page (`/welcome`)

| Item         | Value                                                                                                   |
| ------------ | ------------------------------------------------------------------------------------------------------- |
| Date         | 14 Dec 2026                                                                                             |
| Audited      | `/welcome` at commit `7a10c4c`, production build, plus the live site `sug-dashboard.vercel.app/welcome` |
| Method       | Rendered in Chromium at 1440 × 900, 1366 × 768 and 390 × 844; computed styles read from the page        |
| Not done     | Safari, Firefox, real devices, screen readers, user testing, analytics (the site has no traffic data)   |
| Code changed | None                                                                                                    |

Quick decisions with pictures: [DESIGN_DECISIONS.md](DESIGN_DECISIONS.md). The proposal:
[PROPOSED_DESIGN.md](PROPOSED_DESIGN.md).

## A. Current design assessment

**Overall impression.** The page is accurate, complete and carefully built, and it is too much of
all three. It explains the product the way documentation does: every mechanism, every rule, every
status, in small type. A visitor who reads all of it will trust the product. Most visitors will
not read 1,890 words over 16 screens.

**First five seconds.** The headline "Secure file uploads." is what every upload product says.
The part that is unique to SUG ("verified before they become trusted") is set in grey. On a
1366 × 768 laptop the animated scene is cut in half by the fold and the hash check, the one thing
no competitor shows, is not visible.

![Current hero at 1440 × 900](previews/current-hero-1440x900.png)

**Visual hierarchy.** Six of ten sections open with the same pattern: small label, title on the
left, paragraph on the right, panel below. Nothing signals which section matters most. Exact-artifact
verification, the differentiator, gets one card among six.

**Typography.** Measured on the page: 24 different font sizes from 10.1 px to 75 px, and 222 of 374
text elements (59 %) are smaller than 13 px, mostly grey monospace. Four font families load: Geist,
Inter, Geist Mono and, in code blocks, JetBrains Mono. Titles are well set (Geist 500, tight
tracking); the problem is everything below them.

**Colours.** The palette is right and on brand. Lime is used with restraint. Two issues: the page
is one flat dark tone from top to bottom until the last panel, and the dashboard screenshots use a
different lime (`#D2F84B`) from the page (`#DFFF83`).

**Spacing and layout.** Section spacing is generous and consistent. Inside the capability grid two
cards are half empty because neighbouring cards force their height. The pricing section's right
half is nearly empty. There are 15 different corner radii.

**Navigation.** Clear and working, including the phone menu. Five links is one or two more than the
page needs: "Pricing" leads to a single free plan, "Architecture" to a diagram near the bottom.

**Components.** Buttons and status pills are well made. The first 520 px of the page contain six
button-like shapes (two navigation buttons, the beta pill, two hero buttons, a status chip), so none
stands out. The same sign-up action has three labels across four links: "Get started",
"Create a free account" (twice) and "Start in the developer beta". The lime hero button "Explore the developer
workflow" does not start sign-up; it scrolls to `#developers`.

**Responsive experience.** No horizontal overflow and no broken layouts at the tested widths. The
phone page is 17,952 px tall, about 21 screens; the capability cards alone take 3,652 px.

**Interactions and animations.** Motion quality is good and reduced-motion is respected. Quantity
is the issue: six seconds after load 41 animations are running, 37 of them endless loops, and 26
are outside the visible area (21 of those in the capability cards about 4,900 px further down).
The rings, tick marks and perspective floor in the hero are decoration: they do not explain a step.

**Accessibility.** Good groundwork: skip link, landmarks, focus styles, labelled controls, an
accessible name on the animated headline. An automated axe scan on 1 Dec found no violations at
390, 768 and 1440 px (not repeated today). Remaining points are listed as P-09 to P-11 below.

**Product communication.** Honest and specific, which is rare and worth keeping: real rule IDs,
real status names, a "not included today" line, simulations labelled as simulations. The weakness
is repetition. The seven-step pipeline is told five times: hero scene, workflow section, the
"verify" capability card, the simulation and the architecture diagram.

## B. Problems identified

Priority scale: Critical blocks understanding, use or sign-up. High materially hurts clarity or
credibility. Medium is polish and consistency. Low is optional.

**No critical problems were found.**

| ID   | Where                      | What is wrong                                                                                                              | Why it matters                                                                 | Type                  | Fix                                                                | Priority |
| ---- | -------------------------- | -------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ | --------------------- | ------------------------------------------------------------------ | -------- |
| P-01 | Whole page                 | 14,368 px, 10 sections, about 1,890 words; the pipeline is explained five times                                            | Visitors leave before the product screenshots and the code sample              | Overdesigned          | 7 sections, one telling of the pipeline plus one interactive panel | High     |
| P-02 | Hero, laptops              | The scene is cut by the fold at 1366 × 768; the hash check is below it                                                     | The differentiator is not in the first impression                              | Poorly executed       | Compact hero with the whole stage on the first screen              | High     |
| P-03 | Hero headline              | First line is generic; the unique claim is grey                                                                            | Positions SUG as another upload scanner                                        | Brand positioning     | Lead with the guarantee (see D11)                                  | High     |
| P-04 | Hero and page buttons      | Lime hero button scrolls to `#developers`; three labels for sign-up                                                        | The most prominent control does not convert; labels are unpredictable          | Conversion            | "Start free" everywhere, always to sign-up                         | High     |
| P-05 | Workflow (`#pipeline`)     | 3,738 px (26 % of the page), 432 words, seven text blocks with code                                                        | Reads like a README; the picture is a small side panel                         | Overdesigned          | One interactive panel                                              | High     |
| P-06 | Capabilities (`#security`) | Six cards of miniature interfaces at 10 to 12 px; two cards half empty                                                     | Dense and hard to read; the main claim is not emphasised                       | Overdesigned          | Three proof cards and three sentences                              | High     |
| P-07 | Type system                | 24 sizes; 59 % of text under 13 px; 4 families                                                                             | Legibility and the "documentation" look                                        | Poorly executed       | 7 sizes, 13 px minimum, 2 families                                 | High     |
| P-08 | Use cases, row 3           | "Archive and bulk imports" advertises the `archives-strict` preset, which fails in the developer beta (BE-04, found 1 Dec) | The page promises something a new user cannot do                               | Accuracy              | Remove until the backend is fixed                                  | High     |
| P-09 | Workflow steps             | Inactive steps are drawn at 32 % opacity (body text under 2 : 1 contrast)                                                  | Six of seven steps are unreadable at any moment                                | Accessibility         | Solved by the single panel; otherwise raise to full contrast       | Medium   |
| P-10 | Capabilities               | The section has no heading element; its opener is a paragraph                                                              | Missing from the heading outline used by assistive technology                  | Accessibility         | Give it an `h2`                                                    | Medium   |
| P-11 | Headline markup            | The words are separate boxes with no spaces between them: the text content is "Securefileuploads."                         | Search engines and copy-paste get run-together words (screen readers are fine) | Poorly executed       | Keep real spaces between the word spans                            | Medium   |
| P-12 | Product (`#product`)       | Dark screenshot on dark page, tilted in 3D, captions under the image                                                       | The real product is the least clear image on the page                          | Poorly executed       | Flat screenshot, pins, a contrasting band                          | High     |
| P-13 | Simulation                 | Opens with an empty panel until "Run" is pressed; separate section                                                         | A large dead area; repeats the workflow                                        | Underdesigned         | Merge into the workflow panel with a result always shown           | Medium   |
| P-14 | Pricing and closing        | A pricing section for one free plan, then another closing section (1,496 px together)                                      | Length without information                                                     | Overdesigned          | One closing panel with the plan limits                             | Medium   |
| P-15 | Section rhythm             | Six sections share one header pattern; the whole page shares one background                                                | Monotony; no sense of progress                                                 | Underdesigned         | Vary the composition; one light band                               | Medium   |
| P-16 | Motion                     | 41 animations running after load, 26 off-screen, 37 endless                                                                | Unnecessary browser work; decoration competes with content                     | Overdesigned          | One hero loop; pause what is off-screen                            | Medium   |
| P-17 | Fonts request              | The page requests a Google Fonts stylesheet (from the dashboard's global CSS) although its own fonts are self-hosted       | A render-blocking third-party request the page does not need                   | Performance           | Scope that import to the dashboard                                 | Medium   |
| P-18 | Shape                      | 15 corner radii                                                                                                            | Small inconsistencies add up to a less finished look                           | Poorly executed       | 4 radii                                                            | Low      |
| P-19 | Brand colour               | Dashboard lime `#D2F84B` next to page lime `#DFFF83`                                                                       | Two accents in one view                                                        | Brand consistency     | Align the dashboard (separate task)                                | Low      |
| P-20 | Product screenshots        | Operator screenshots show a team member's name                                                                             | A personal name on a public page                                               | Content               | Re-capture with a neutral name (open since 1 Dec)                  | Low      |
| P-21 | Navigation                 | Five links; boxed "Sign in" next to the lime button                                                                        | Minor clutter                                                                  | Subjective preference | Four links, text "Sign in"                                         | Low      |

Evidence: [previews/current-desktop-full.jpg](previews/current-desktop-full.jpg),
[previews/current-mobile-full.jpg](previews/current-mobile-full.jpg) and the comparison boards
`previews/compare-D01` to `D10`. P-08 is documented in the project note on the demo script
(1 Dec): creating a project with that preset returns "policy maxFileSize exceeds the organization
limit".

P-03, P-15 and P-21 are judgements, not measurements. Reasonable designers could disagree.

## C. What should change

**Remove**

- The second, third, fourth and fifth telling of the pipeline (keep the hero loop and one panel).
- Hero rings, tick marks, floor grid and the floating status chip.
- The beta pill above the headline (the fact moves to a line under the buttons).
- The separate pricing section and the separate use-case section (their content moves, see below).
- The archive use case (P-08).
- Inter and JetBrains Mono on this page.

**Simplify**

- Capabilities: six cards to three proofs.
- Type: 24 sizes to 7. Radii: 15 to 4.
- Navigation: five links to four.
- Sign-up: three labels to one.

**Redesign**

- Hero: one stage with seven labelled gates, the byte check as its centre.
- Workflow: one interactive panel that merges the pipeline section and the simulation.
- Product showcase: flat screenshot with pins on a light band.

**Retain**

- The brand symbol used as the gate. It is the page's best idea.
- Honest copy: real rule IDs, status names, limits, the "not included today" line.
- Real dashboard screenshots.
- The developer section's three steps and code sample, almost unchanged.
- The lime closing panel and the tagline.
- Self-hosted fonts, skip link, reduced-motion support, simulations labelled as simulations.

**Add**

- One light band (for the product screenshots).
- Stage names on the hero visual.
- A single line of facts under the hero buttons (free beta, three calls, no payment details).

Nothing else. The page needs less, not more.

## D. Design reference research

Viewed in a browser on 14 Dec 2026. No screenshots of other people's work are stored in this
repository. Behance and ArtStation show concepts, not tested products, so each is used for one
principle only.

| Reference                                                                                                                                                        | What works                                                                               | Where SUG can use it                          | What to avoid                                                           |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- | --------------------------------------------- | ----------------------------------------------------------------------- |
| [TRACE, Cybersecurity Website](https://www.behance.net/gallery/258224197/TRACE-Cybersecurity-Website), Kostya Dukhno (Behance)                                   | One monochrome animated object, almost no chrome around it                               | Hero: one object, one moment                  | The ASCII-art style and the tiny navigation text                        |
| [Infrastructure security hero concept](https://www.behance.net/gallery/255243077/Infrastructure-security-hero-concept), Gary Szászik (Behance)                   | One sentence that states the stake, one button, nothing else                             | Headline and button discipline (D1, D11, D13) | Invented customer logos; abstract art that explains nothing             |
| [Cybersecurity SaaS Web Design, Sight Platform](https://www.behance.net/gallery/248525023/Cybersecurity-SaaS-Web-Design-Sight-Platform), Jersey Studio (Behance) | A palette board of five named colour roles; the logo's geometry used as the illustration | Visual system (D8); symbol as the gate        | The red glow and oversized display lettering                            |
| [Data recovery isometric animation](https://www.artstation.com/artwork/2xXnwK), Oleg Erin (ArtStation)                                                           | Skilled isometric illustration                                                           | Nowhere: a counter-example                    | Character-and-machine illustration reads as stock art on a product page |

**ArtStation, honestly:** its strength is game, film and illustration art. Searches for technical
pipelines and interface motion returned game interfaces and isometric illustrations. Nothing there
was more useful for this page than SUG's own symbol and product states. It is not a good source for
developer-infrastructure pages.

**Product sites** (measured on 1 Dec, see `docs/marketing/MARKET_AND_DESIGN_RESEARCH.md`; not
revisited today): [Linear](https://linear.app), [Vercel](https://vercel.com),
[Stripe](https://stripe.com), [Raycast](https://raycast.com), [Supabase](https://supabase.com),
[Snyk](https://snyk.io), [1Password](https://1password.com), [Cloudflare](https://www.cloudflare.com).
The patterns that matter here: the product is the illustration; one idea per section; 48 to 88 px
headlines at regular or medium weight; one accent colour used rarely; proof instead of adjectives.
SUG's page already follows the last two. It breaks "one idea per section".

A limit of this source: most Behance results for "cybersecurity landing page" are concept work for
invented companies, some with invented customer logos. They show style; they cannot show whether a
pattern works for real users.

## E. Final verdict

The page does not look amateur. It looks like thorough engineering documentation with good
typography on top. The work now is subtraction.

**Ten most important problems**

1. The page is twice as long as it needs to be and tells one story five times (P-01).
2. The differentiator is below the fold on laptops (P-02).
3. The headline leads with a generic claim (P-03).
4. The main button does not start sign-up, and sign-up has three names (P-04).
5. The workflow section is 3,738 px of text (P-05).
6. Capability cards are dense and small (P-06).
7. 59 % of the text is under 13 px (P-07).
8. A use case is advertised that fails in the beta (P-08).
9. The real product screenshot is the least clear image (P-12).
10. Every section looks the same (P-15).

**Ten most valuable improvements**

1. Seven sections instead of ten.
2. A hero whose whole stage, with the byte check, fits the first screen.
3. A headline that states the guarantee.
4. One sign-up label, always to sign-up.
5. One interactive workflow panel that replaces two sections.
6. Three proof cards with exact-artifact verification as the widest.
7. A seven-size type scale with a 13 px minimum.
8. Product screenshots flat, pinned and on a contrasting band.
9. One hero loop; nothing animating off-screen.
10. Remove the archive claim and the unneeded fonts request.

A better page will not by itself make the product successful. It will make the product's real
strength visible in the first screen instead of the fifth.

## Outcome (14 Dec 2026)

The owner rejected the proposed redesign: the hero was judged worse, the light section wrong for
the product and the result too plain. The current design stays. The following findings were fixed
without changing the look:

| Finding | What was done                                                                                               |
| ------- | ----------------------------------------------------------------------------------------------------------- |
| P-02    | On screens up to 900 px high the hero is tightened and the scene scales with the viewport height            |
| P-04    | The main hero button opens sign-up; body sign-up buttons share the label "Create a free account"            |
| P-07    | Text under 12 px raised to 12 px (124 elements before, 11 after; the rest are labels inside the file icons) |
| P-08    | The archive use case was removed                                                                            |
| P-10    | The capability section opener is an `h2`                                                                    |
| P-11    | The headline has real spaces between words                                                                  |

Not changed: page length and repetition (P-01, P-05, P-06, P-13 to P-15), headline wording (P-03),
motion (P-16), the Google Fonts request (P-17), radii, dashboard lime, screenshot names, navigation.
