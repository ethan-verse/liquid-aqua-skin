# Liquid Aqua — maintained Hi-Fi edition for Decaid

**English** · [简体中文](README.zh-CN.md) · [한국어](README.ko.md)

An independently maintained fork of [SongPaul/liquid-aqua-skin](https://github.com/SongPaul/liquid-aqua-skin)
for [Decaid](https://github.com/decentespresso/decaid). It adds built-in Simplified Chinese,
custom Hi-Fi light/dark themes, brewing-scale controls and the features described below.

| Item | Current value |
| --- | --- |
| Repository | [ethan-verse/liquid-aqua-skin](https://github.com/ethan-verse/liquid-aqua-skin) |
| Installation branch | **feat/simplified-chinese** |
| Current maintained release | **1.261.1-zh.13** |
| Upstream baseline | v1.261.1, commit 4914793 |
| Permanent skin ID | liquid-aqua |
| Downloads | [Latest maintained release](https://github.com/ethan-verse/liquid-aqua-skin/releases/latest) |

**Install from the maintained branch above or its Release ZIP.** The repository's
main branch also carries these guides, but is not the installation/update channel.
Upstream releases do not automatically include this fork's customizations.

## What this edition provides

- Built-in Simplified Chinese alongside English and Korean; Chinese does not require AI or an API key.
- Ivory panels with warm stone dials and bottom-centre white lighting; dark panels with bright gold backlit pressure/flow dials and dark readings in zh.11. Recessed panels, tactile keys, flat icons, local device photos and segmented battery indication.
- Real heavy round-dot numerals at 15px and above, compact static 1 spacing and equal-width live readings. Smaller numerals, labels and units retain their normal fonts.
- Only the **machine and brewing scale** in the device area. Dosing-scale/grinder setup and grinder-plugin recommendations are removed from this fork.
- Independent remembered target yield for each profile, plus directional half-gram alignment for yield adjustment buttons.
- The selected profile's latest actual extraction on the idle graph; recipe preview when that profile has no recorded extraction.
- Main and monitor extraction axes start at 0–10, expand to 0–12 when actual pressure/flow/weight-flow exceeds 10, with one-unit ticks.
- Optional preferred-scale rediscovery for Bookoo Mini and the selected TIMEMORE ESP plugin scale.
- ESP-only penetration/total clocks; ordinary scales retain one clock.
- Profile/bean management, shot logs, comparisons, tasting records, optional AI tools and Auto Flow Calibration integration.

## Requirements and installation

Use Decaid with its machine and WebUI APIs; current host integration was checked
against Decaid 0.9.5. Device drivers, BLE permissions, machine connection and plugin
installation are managed by Decaid, not replaced by the skin.

### GitHub Branch installation

1. Open Decaid's native **Web Interface** management page.
2. Choose **Install from GitHub Branch**.
3. Enter Repository `ethan-verse/liquid-aqua-skin` and Branch `feat/simplified-chinese`.
4. Install, select Liquid Aqua and open the skin. Check the displayed version.
5. Connect the machine and brewing scale before testing a shot.

### Release installation and updates

For a ZIP install, use the release asset `liquid-aqua-1.261.1-zh.13.zip`, not GitHub's
Source code archive and not index.html alone. The skin includes local CSS, scripts,
fonts and images that must be installed together.

For an existing maintained installation: **Decaid → Web Interface → top-right menu →
Check for updates**, then reload the skin. Keep the skin ID and existing source.
The account is now ethan-verse; an installation recorded under the old username
can use GitHub's redirect. Do not uninstall merely because of the rename.
If switching a ZIP snapshot or another source, check Decaid's source rules first:
0.9.5 can refuse cross-source replacement. Back up before changing installations.

## First shot: practical sequence

1. Choose your interface language and light/dark theme in Settings → General.
2. Tap the device photos to connect the machine and select a **primary / brewing** scale.
3. Select a profile from the right-hand card or profile library.
4. Choose the coffee bean/batch so its details are recorded with the shot.
5. Set dose, target yield, ratio and temperature. Place the cup and allow the normal tare/preparation sequence to complete.
6. Start extraction. Watch the live pressure, flow, weight flow, weight and timer; the full monitor offers a larger view.
7. After completion, open the shot log, enter actual figures and tasting notes, then save the log.

Use water for the first device/timer check. A disconnected machine or scale should
be resolved in Decaid's device panel rather than treated as a graph/UI problem.

## Header, devices and recipe controls

The header shows time, segmented battery, machine/scale photos, workflow actions,
sleep and settings. Photo LEDs are green when connected and dim when disconnected.
The weight area retains the scale name, weight and tare; connection management
is in the header device panel. Disable preferred-scale reconnect in Settings →
Scale first if you want a disconnected scale to remain disconnected.

The profile's first load uses its target yield. Your later adjustments are remembered
by profile ID and restored when switching back. This does not overwrite the profile file.
Yield buttons align in the requested direction: 74.6 + becomes 75.0; 75.1 − becomes 75.0.
Direct entry retains one decimal. The upstream yield ceiling is 200g; ratio adjustment
uses the upstream 1:5 ceiling and dose-dependent boundaries. The ratio display omits
1: — a displayed 2.0 still means 1:2.

Steam, flush and hot-water actions keep their own settings. Check the selected action's
parameters before starting; do not use a profile or recipe change to interrupt a running operation.

## Graphs, profile history and monitor

Select a profile while idle to show **that profile's last actual shot**. A profile
without history shows its recipe curve. This is not the globally most recent shot.
Starting a real extraction replaces review data with live readings. The standard
pressure/flow axis starts at 10 and expands to 12 on actual peaks above 10; it resets
for the next shot. Temperature has its separate graph.

Open the full monitor for larger gauges and graphs. Use the shot log's **Compare**
mode for multi-shot overlays: search/filter the relevant shots, select up to **four**,
and choose pressure, flow, weight, weight flow, group temperature or All. The table
helps compare dose, yield, ratio, duration and recorded tasting measurements.

## Profiles and beans

The profile library supports search, favourites, tags, editing steps and limits,
saved-version history and imports supported by the gateway. Pourstep import uses
its four-digit recipe code and requires the separate Pourstep plugin; it is not built
into this skin. Review an imported profile before loading it.

Create a bean and then a batch for its roast date, roast level and bag information.
Record origin/process/variety, attach bag photos and use the bean for the next shot.
The bean card shows roast/rest information, and the shot log retains the selected
bean context. Optional AI label scanning and profile suggestions are described below.
This fork does not expose dosing-scale or grinder configuration; old recorded metadata
is not a new device-control feature.

## Shot logs, tasting and local feedback

Open the last-shot card or the shot log, select a shot and review the recorded curves.
Correct dose/yield or bean context when needed, add rating and tasting notes, and
enter TDS/EY when you have the relevant measurements. Save the log to keep edits.
Local shot feedback checks recorded pressure/flow/weight without an AI key or online
model. Treat its diagnosis and suggested next settings as something to compare with
your taste, not as an automatic replacement for the profile.

AI Analyse and Tune profile are separate optional tools. A local graph, saved shot,
or offline feedback does not imply that an AI request has been made.

## Brewing scales and automatic reconnect

Select the intended scale once as the primary brewing scale, then enable **Reconnect
the preferred brewing scale** in Settings → Scale if desired. Supported fork-specific
rediscovery is for the selected Bookoo Mini or plugin-prefixed TIMEMORE ESP device.
It does not choose a nearby scale merely because its brand matches.

The skin checks eligibility every 5 seconds, not a BLE scan every 5 seconds. It waits
for idle/awake conditions and uses a cooldown of at least about 30 seconds after an
attempt. Active operations, sleep, firmware work, manual device operations or another
connection prevent a new attempt. Wake an ESP physically after its power-off command;
a sleeping scale cannot advertise for rediscovery.

### TIMEMORE ESP setup and dual clocks

1. Install and enable the separate [ESP plugin](https://github.com/ethan-verse/decaid-timemore-esp). Version **0.3.0** is recommended; cycle readout requires at least 0.2.1.
2. Set its timerControl to penetration, reload it and reconnect BM-ESP as the primary scale.
3. Select espresso mode on the scale manually, place/tare the cup and start through Decaid.
4. Only when the connected primary is ESP does the skin show **Penetration / Total** together, with weight retained. Both begin with the machine's shot clock; penetration freezes after the plugin confirms sustained liquid detection, while total continues to machine completion.
5. Bookoo, other ordinary scales and disconnected ESP retain the single-clock layout.

Total is the machine's complete shot time, not simply the scale's left-timer value.
The plugin drives the physical timer commands; the skin reads its status without
sending duplicate commands. Detection is based on stable weight/flow, not an optical first drop.

## Machine sleep, screen wake and ESP sleep

A short sleep press requests sleep; the screen saver/dimming starts only after the
machine reports sleeping. A failed request must not make the UI pretend to sleep.
Tap the sleep screen to request wake. The round power key is green for confirmed
awake, red for confirmed sleeping and disabled when offline.

A hold of about 0.8s can leave the app when the corresponding Display setting is
on; turning that option off keeps the action inside the skin. Android may still
terminate Decaid in the background — the skin does not guarantee prevention of a
whole-app restart or a new device initialization on return.

For ESP to sleep with the machine, separately update its plugin to 0.3.0, keep
sleepWithMachine enabled and Decaid scale power mode at displayOff or disconnect.
The host waits for actual machine sleep, then the plugin sends its verified final
power command. The skin does not duplicate it. **Touch/use a physical scale key to
wake ESP afterwards; remote BLE wake is not provided.** See the plugin's sleep guide.

## Auto Flow Calibration and the flow calculator

Auto Flow Calibration is a **separate plugin**, not bundled in the skin. Install/load
it, confirm the current machine is detected (2.1.1 detects the DE1 automatically), and use **Auto** mode with writes
allowed if you want automatic learning. The profile editor shows the profile's
calibration value and status; green means automatic mode is available to write,
red covers manual, disabled, paused or unavailable states. Green does not mean every
shot must produce an adjustment.

The main tuning window shows the actual machine multiplier relative to ×1.000:
centre 0 means ×1.000. Plain HTML numerals retain native proportions; signs and
the percent unit do not shift numeric alignment. The red pointer spans ±20%; an
out-of-range value pins it to an edge without changing the actual calibration.
The outside green lamp requires confirmed automatic status for the same machine
and profile. Tap the window for plugin details. The old duplicate plugin line in
the recipe controls is suppressed, while editor and plugin settings remain.

The window starts at most one read-only round per 8 seconds and brackets the
reading with machine identity checks. It pauses while hidden, asleep, covered by
a full-screen page, during connection/firmware work, and during brewing, steam,
flush and hot water. Operations retain the last display; afterwards it revalidates.
Unknown/offline data does not imply zero or a green automatic state.

After a shot, the change dialog appears only for a confirmed actual write associated
with that shot. No change, insufficient evidence or a paused plugin can legitimately
produce no dialog. Check the plugin's own status before assuming the skin failed.
The plugin owns per-machine/profile identity and stored values; changing profile
content may create a different automatic record. Do not assume old values apply
unchanged, and do not confuse Manual records with Auto learning.

The shot log's flow calculator redraws a recording at another multiplier. Applying
to Manual is a deliberate plugin-mode/value change; writing a machine calibration
outside AFC may cause AFC to pause for review. Review the target before confirming.

## Optional AI tools

Choose Gemini, Claude or OpenAI in Settings → AI and configure/check your own provider
key. Built-in Chinese, normal brewing, graphs and local feedback do not need AI.
Provider availability, quota and charges depend on the provider/account; the skin
is not a free API entitlement.

- Bean page → Scan label: attach or capture bag photos, review the fields and save the bean/batch.
- Bean page → Suggest profile: asks about the installed profile library; review the recommendation before loading.
- Shot log → Analyse: select a recorded shot (or comparison), run the analysis and compare suggestions with the curves and tasting notes.
- Tune profile: inspect proposed changes before accepting/saving them.

AI requests send relevant bean/profile/shot information to the chosen service.
Keys and some settings belong to the current device; the phone may need its own
configuration. Never include keys in screenshots or issue reports. Third-party
plugin pages and model output are not guaranteed to use the skin's selected language.

## Phone, storage and troubleshooting

Settings → Phone provides an address/QR code for the gateway's phone page. Keep the
phone on a network that can reach the tablet and use the address Decaid provides.
Some data lives in Decaid, while skin preferences and browser storage belong to the
current installation/origin. Back up before clearing WebView storage, deleting a skin
or changing its distribution source; do not assume all local preferences will migrate.

| Problem | What to check |
| --- | --- |
| Machine/scale disconnected | Native Decaid device state, primary-scale choice, BLE permissions and another app holding the scale. |
| ESP shows only one clock | Exact connected primary, plugin >=0.2.1, penetration setting and a compatible native cycle. |
| Latest profile curve is missing | That profile needs an actual saved shot with measurements; otherwise recipe preview is expected. |
| No AFC popup | Plugin installed/enabled, Auto mode, writable state and a confirmed change for this shot. |
| Old style remains after updating | Confirm installed version/source, finish the current operation and reload the skin. |
| API refuses the address | Open the gateway's own IP/allowed host address and follow Decaid's refusal message. |
| Decaid fully restarts after screen-off | Check Android/Decaid lifecycle separately; sleep UI changes cannot prevent process eviction. |

## Development, provenance and verification

Runtime is static HTML/CSS/JS with bundled fonts/images; no frontend build step is
required. From the installed branch, a local preview can use:

```sh
python3 -m http.server 8081
```

Open http://127.0.0.1:8081/. Without a local gateway on port 8080, it is an interface
preview, not a real device session. Documentation-only updates do not change the skin version.

See [customization register](https://github.com/ethan-verse/liquid-aqua-skin/blob/feat/simplified-chinese/CUSTOMIZATIONS.zh-CN.md),
[test guide](https://github.com/ethan-verse/liquid-aqua-skin/blob/feat/simplified-chinese/tools/test/README.md),
[Chinese change history](docs/CHANGELOG.zh-CN.md), [UI/behaviour audit](docs/AUDIT-ui-changes.md) and [Releases](https://github.com/ethan-verse/liquid-aqua-skin/releases).
Visual and functional checks use mocked gateways; do not read them as Android/BLE
end-to-end acceptance. Credit for the original skin and upstream features belongs
to SongPaul and the upstream contributors; this repository maintains the fork's own customizations.
