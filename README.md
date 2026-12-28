# Snap Studio

A browser-based circuit editor and simulator for the classic Snap Circuits Pro SC-500. Build on a snap grid, test switches and meters, and trace current. [Open Snap Studio](https://skarutoom.github.io/SnapStudio/).

## License

Copyright © 2026 Silver Karutoom. All rights reserved.

SnapStudio is proprietary software made freely available
for personal and educational use online and offline.
You may run an unmodified official copy locally for
non-commercial personal or educational use. Schools may
keep local copies on managed devices. You may share your
own circuit designs.

The source code is not open source. Unauthorized copying,
modification, redistribution, commercial use, rebranding,
or independent hosting is prohibited, except where
otherwise permitted by applicable law or platform terms.

See the [LICENSE](LICENSE) file for full terms.

## Optional website analytics

The Pages workflow sets public Google IDs at build time and reads optional Clarity settings from repository variables. An empty configuration keeps analytics and the privacy prompt off. The offline bundle never includes these scripts.

- The hosted build loads container `GTM-W2QNF5L3` after consent. It routes to GA4 stream `G-Q55WEN8W05`. Keep the container limited to analytics. Leave `GTM_CONTAINER_ID` empty to use the direct GA4 loader instead.
- Set `CLARITY_PROJECT_ID` to the Microsoft Clarity project ID. The integration also requires `CLARITY_ADULT_AUDIENCE=true`. Leave this unset for sites targeting anyone under 18, following [Microsoft's guidance](https://learn.microsoft.com/en-us/clarity/faq).

Publish a new build after changing these values. The IDs are visible in the hosted page. Never supply credentials. Visitors can opt in separately and change their preferences under **Privacy**. Clarity session replay can capture circuit layouts even with text masking. Review the site's privacy notice, audience and provider settings before enabling collection.

Run `node analytics.cjs` after building to exercise opt-in and withdrawal with mocked providers. Confirm actual reporting in Google Analytics Realtime and the Clarity dashboard after deployment.

## Choosing a kit

Choose **SC-500 ▾** in Components (under **Parts** on phones). Search by kit, part code or name. Select a kit to change stock without clearing the board, or **All** to mix parts. Unlimited counts remove quantity limits within that selection. The browser remembers the tray separately from circuit files. PDF links open the corresponding manuals online.

The preview includes 66 manual profiles, including accessories and alternate editions, and 161 part types. Counts and terminal maps are provisional. Construction pieces and external hardware are outside the circuit catalog. Controllers use manual outputs instead of running firmware. Audio, sensors and radio use simulated signals. The M5 and M6 range slider selects low current, voltage or high current from left to right. The project list remains the SC-500 collection. See [release procedure](RELEASES.md).

Tap **i** on a part card or beside a selected part to learn how it works. Explanations are included offline. Manual links require internet access.

## Phones and tablets

On a phone, open **Parts** to find components, enable unlimited parts or grid space, and show current flow. Larger tablets keep these controls beside the board. Tap a part, optionally tap Rotate, then tap a snap to place it. For a jumper, tap both endpoints. Drag placed parts to move them, drag the background to pan, and pinch to zoom. Fit returns to the full circuit. On small screens the example selector is under **Projects**.

Run `node mobile.cjs` after building to exercise the touch controls in Chrome using Playwright.

## Project library

Choose **Projects** to browse the classic SC-500 manuals, filter by volume or search by number, title or exact part ID. Select a row to open an editable circuit. Undo restores the previous layout. The PDF links open the corresponding manual pages online.

The library covers projects 1–511. The original 24 examples have dedicated checks. The other 487 are drafts. Some projects share a starting circuit and differ in how you interact with it. For multi-step projects, use the manual to change connections. Experiments involving water, touch, drawings or other physical objects need external inputs that the simulator cannot reproduce. The drafts have not been verified against physical hardware. Check the original diagram before assembling a real circuit.

After building, run `node projects.cjs` with Playwright and Chrome installed. This checks loading, inventory, grid bounds, serialization, startup faults and finite solver results for all entries, plus selected display patterns and project browser interactions. These checks do not establish that every circuit produces its intended effect.

## Run locally (authorized developers)

The offline permission covers unmodified copies of the official app. These development instructions do not grant permission to modify, redistribute or independently host SnapStudio.

Open `index.html` in a browser with `partHelp.js`, `kits.js`, `extensions.js`, `app.js`, `projects.js` and `modules.js` in the same folder. To build a self-contained offline copy, run the following command from the repository root with Node.js 24.

```sh
node build.cjs
```

Open `SnapStudio.html` or copy it to another computer. The build also writes `github-pages/index.html`. Both files contain the same application. Edit the source files and rebuild to refresh the script hashes.

## Publish from this repository

In GitHub, open **Settings → Pages** and select **GitHub Actions** as the source. Then open **Actions → Publish Snap Studio → Run workflow** on main. Future pushes to main automatically rebuild and deploy the site. Only the generated site directory is uploaded to Pages.

The expected project URL is https://skarutoom.github.io/SnapStudio/ after a successful deployment. Pages availability depends on the repository visibility and GitHub plan.

## Development

- `index.html` contains the layout, styles and help.
- `app.js` handles component graphics, editing, simulation and local files.
- `modules.js` contains module models, audio and example circuits.
- `build.cjs` bundles the application. No third-party runtime dependencies are required.

For browser tests, install Google Chrome and run `npm install --no-save --package-lock=false playwright`. Run each suite with Node.js after building.

```sh
node test.cjs
node editor.cjs
node audit.cjs
node advanced.cjs
node flow.cjs
node meter.cjs
node security.cjs
node projects.cjs
node mobile.cjs
node kits.cjs
```

Open [the example circuit](M2-LED-test.json) with the app's Open button. See [verification](Verification.md) for modeling limitations and [the security review](Security-review.md) for import protections. Physical hardware validation is outstanding. Verify real builds against the kit manuals.
