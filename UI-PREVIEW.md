# UI exploration — feat/ui-refinement

## Current direction (user correction, 2026-12-22)

Latest steering: user supplied two TONE 88.5 radio screenshots (light and dark).
The active visual layer is now `hifi-finish.css`, after `component-finish.css`:
warm ivory moulded surfaces, inset panels, raised keys; charcoal night mode
with amber backlit circular gauges and warm white readings. Preserves original
layout and gauge geometry, local photos/small LEDs, dot numerals and handlers.
An 8px pane gap and 12px shell padding distinguish the moulded component edges.
No frontend-design skill used for this revision. No audio or reference-image
reproduction added. The supplied images are visual references only.

Both theme captures: `output/playwright/hifi-light-main.png` and
`output/playwright/hifi-dark-main.png`, using synthetic data and intercepted
gateway traffic. The user approved this direction for release 1.261.1-zh.6;
the maintained installation branch remains feat/simplified-chinese.

Latest component refinement: all main enclosures and device photo holder use
the same recessed shadow. Device word label is hidden while accessible device
status is retained. Sleep is a physical-style toggle, green/right only for a
connected awake machine, dim/left for confirmed sleeping or disconnected state.
The original bindHold and confirmed-state sleep command flow remain in place.
Settings is now a 50px raised round key with a flat inline SVG gear and accent
indicator; the older metal PNG is kept as an unused asset for history.
Browser device suite follows these new user requirements, testing the flat
gear's actual settings entry and the toggle's awake/sleep/disconnect states.

Earlier header refinement (superseded by sizing correction below): 23px local dot clock; device enclosure and workflow group
both 60px high. Battery is a horizontal silhouette with charge-proportional
fill: <=20% red, 21–50% yellow, >50% green, including while charging. Charging
bolt remains, numeric percentage is available through accessible label/title.
Sleep-screen battery retains its existing display. Recipe +/- keys use raised
highlights/shadows with selectors that override the original ID-level flat
button rule; active state presses inward. Synthetic preview checks actual
computed shadow, not just presence of a CSS rule. Header browser test covers
charge boundaries, charging, clock size/font and equal enclosure heights.

Latest sizing correction: clock is now 30px, uses the true heavy dot face with
italic rendering. Battery increased to 56×30px, with five separate vertical bars
(20% per bar, rounded up; zero means none lit), red/yellow/green thresholds
unchanged. Removed header charging bolt from DOM and label. Recipe square keys
are now 30×32px with the same raised finish; pressed state still sinks inward.

Static dot numerals now use a separate compact face: only the advance of `1`
changes (560→300 units); all other glyphs are identical. Existing heavy face
for clock and main/monitor live readings retains equal advances. New font is
in the core cache. Raised treatment now covers last-shot graph/log icons,
profile list/favourite/filter controls and bean selection; profile cover has
an explicit cast shadow. Shared page styles expanded to settings, beans,
profile library, workflow and history panels, tabs, toggles and dialogs.
Synthetic light/dark captures inspect settings, beans, profiles and history;
this does not claim every populated state or external plugin iframe is themed.

Four typography corrections: Chinese tank status 18px and labels 12px (readings
15px) to fit both columns; header summaries preserve original text but wrap all
units with a consistent 11px style; recipe temperature mark aligns to the top
of its number; profile filter tags now 13px text, 10px radius and 32px minimum
height. Synthetic preview checks unit sizing, label containment and tag radius.

Favourite and profile-list keys now share the same 40×40px box, 12px radius
and 7px gap. Timer emoji replaced by an original flat stroked SVG clock with
the settings gear's 1.7px stroke and current theme ink. Preview verifies actual
button box sizes and the clock SVG.

The active experiment now uses the original `index.html` with only
`component-finish.css` added. Preserve the original lavender palette, layout,
Chinese typography, numeric sizes and round gauge geometry. The component layer
adds subtle satin highlights, raised button edges, pressed states, selected-tab
shadows and recessed recipe reading cells. Supports night and reduced motion;
No Effects removes these additional finishes. No new framework or third-party
component source. Included in service-worker core cache, no release published.

References: Bencho filter chips (stable width and selection feedback), Jelly
Tabs (selection treatment, without wobble), BoardUI component hierarchy and
Transitions modal examples. `tools/test/component-preview.cjs` captures the
original interface with fully intercepted synthetic gateway data, with and
without the finish stylesheet. Screenshots are in `output/playwright`.

The earlier separate cold-metal concept below is retained as an archived study;
it is not the current direction and its styles are not loaded by `index.html`.

Open `ui-preview.html` via a local static server. Independent interactive prototype,
using synthetic readings, no gateway requests or machine commands. The released
skin uses the separate Hi-Fi runtime layer described above; this archived
prototype is not included in the installation ZIP.

Direction: cold aluminium, graphite recipe panel, restrained ice-blue accents,
fine surface lines, inset and raised controls. Retains machine/scale photographs,
small status lights, dot numerals and the existing curved pressure/flow dials.

References inspected: vechooool.com, boardui.com, evilcharts.com,
shaders.paper.design, bencho.dev, transitions.dev, and Originkit/Awesmos
public descriptions. This is original HTML/CSS/SVG implementation, not copied
paid components. Additional references named by the user (OrbUI, Hover and
amou-akiui-moments) were not resolved to a verified source yet.

Following the user's correction, the revised cold-metal direction uses the
user references and independent design judgment, without the frontend-design
skill's aesthetic rules. No shader runtime or React framework was introduced.

Interactive examples: recipe steppers, profile switching, chart legend toggles,
device image switch, settings/history/bean dialogs and timed brew simulation.
Buttons for other brewing modes only select and acknowledge a preview state.
No real device validation is claimed. Desktop 1440px and tablet 820px layout,
no horizontal overflow, dialogs, steppers and simulated timer checked in Chromium.
# Retro gauge lighting study (unreleased)

Branch: `feat/retro-gauge-lighting`, based on `1.261.1-zh.8`.
Only the lighting treatment of the existing pressure/flow dial faces changes:
two static lower tungsten pools and a subtle non-interactive glass reflection.
Light mode retains its ivory base and dark readable labels; night mode keeps
the darker upper edge and warm white numerals. Geometry, scales,
machine data and pointer movement remain unchanged. Main and monitor views use
the same lighting; both themes are covered. No audio or animation is added.
The no-effects preference removes the glass reflection and inset shadows.

Run `tools/test/retro-lighting-preview.cjs` with the same local Chromium setup
as `component-preview.cjs`; it intercepts gateway traffic and uses synthetic
6.4 bar / 2.7 ml/s values. Before/after, full-page and monitor screenshots are
saved under `output/playwright/retro-lighting/`. No tablet changes or release.

Validation: required i18n/yield/sleep checks, 98 light/dark page states and
the main/monitor lighting checks pass. The legacy component preview font-load
check now explicitly loads digit glyphs (`18`); its old default space did not
match the numeric-only font's unicode range. Font files and rendering unchanged.

User refinement (unreleased): light dial backgrounds stay ivory with only
warm illumination. The scale control is a 32px recessed circle with an inset
red/green lens, and shows the connected scale name above its weight. Header
device lenses gain recessed sockets and the segmented battery shrinks to
46×25px. The profile auto-calibration multiplier gains a recessed status lens:
green only for enabled automatic mode with writes allowed; red for manual,
disabled, held/paused or unavailable plugin states. The indicator is read-only
and does not alter calibration values. No release or tablet update performed.

Validation: 44 light/dark ESP UI checks at 1280/820px, scale connect/disconnect
preference/guard checks, required i18n/yield/sleep checks, AFC notice checks and
light/dark main/monitor preview checks (including automatic/manual/held/off
status lenses). All gateway calls were mocked; no hardware tests claimed.

Latest light-theme lighting revision: the user supplied a vintage VU reference.
The dial face now uses pale warm gold, a lower central lamp pool, a soft upper
light and a subdued olive-gold edge, with dark labels under a glass sheen. The
outer housing remains ivory and night lighting is unchanged. Original geometry,
digits and pointer logic remain; no stock image, lettering or watermark is used.
This supersedes the earlier ivory dial-face study only. Still unreleased.
Validation for the gold-face revision: required i18n/yield/sleep checks,
98 light/dark page states and isolated main/monitor lighting checks pass.

Latest comparison: return the light dial's base to `var(--hifi-face)`, exactly
the main shell surface colour, retaining only local upper/lower warm lamp
pools and a neutral glass inset. Remove the all-over gold fill and olive edge;
light numerals and labels follow the interface ink tokens. Night unchanged.
Supersedes the gold-face preview; no publication or tablet update.

Release promotion: user approved the final same-surface/local-light design for
1.261.1-zh.9. It is now maintained in feat/simplified-chinese. Earlier colour
experiments above are historical; the final runtime uses the same light surface
as the main shell, with local warm pools, and the existing dark amber face.

## Amber face and bold numeric study (unreleased)

Branch `feat/amber-dials-bold-numerals`, based on released 1.261.1-zh.9.
Light dials use the supplied VU reference's warm brown upper rim, orange-amber
face and pale yellow lower light; night lighting is unchanged. The scale
control shrinks to 26px (44px extended touch area), with one upper-left inset
shadow on the whole recess, and no shadow or gradient on the central red/green
lens. Connection actions and guards remain unchanged.

All numeric display faces now use real heavy round dots: DOM and SVG use the
heavy compact face (1 advance 300); canvas/general fixed-width alias uses the
existing heavy face (digits advance 560). The >=15px threshold, small-font
exception and Chinese/letter/unit fallback stay unchanged. The original thin
font remains only as a historical test reference. No added font filename or
cache dependency. No release or tablet changes.
Validation: the all-page numeric audit finds no missing >=15px numeric faces
and checks actual glyph ink against the original regular face for all three
display aliases, including canvas. Compact 1 and fixed-width live readings
remain correct. 44 ESP UI checks and 98 light/dark page states pass in the
mocked gateway; required i18n/yield/sleep checks pass. No hardware writes.

Latest theme assignment: move the warm orange/yellow VU face to NIGHT mode,
including dark numerals/ticks for legibility on its bright face. Restore light
mode to the released zh.9 same-surface/local-warm-light treatment. Keep the
26px scale circle, one-sided recess, and all-page heavy dot numerals. This
supersedes the light-amber study above; still an unpublished preview.

Latest night refinement: lower the VU face brightness to a muted brown/amber
graduation and a restrained lower lamp pool. Readings, units and scale labels
are pale warm white; lit pressure/flow marks remain warm amber/blue. Main and
monitor match. Light theme and all previous numeral/scale-control changes
are unchanged. Still unreleased; no device interaction.

Release promotion: user approved the final muted night / light same-surface
assignment, pale night numerals, 26px one-sided scale recess and all-heavy
dot faces for 1.261.1-zh.10. Maintained in feat/simplified-chinese. Earlier
colour iterations above are historical and not the release design.

Final published steering for zh.11: restore the bright gold amber NIGHT face
with dark readings/tick labels from commit 7605426, per the user's screenshot.
Light stays same-surface/local-light. Keep heavy dots and the 26px recessed
scale control. The muted/pale-reading zh.10 study above is superseded.
