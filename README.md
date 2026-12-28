# Snap Studio

A browser-based circuit editor and simulator for the classic Snap Circuits Pro SC-500. Build on a snap grid, test switches and meters, and trace current. [Open Snap Studio](https://skarutoom.github.io/SnapStudio/).

## Phones and tablets

On a phone, open **Parts** to find components, enable unlimited parts or grid space, and show current flow. Larger tablets keep these controls beside the board. Tap a part, optionally tap Rotate, then tap a snap to place it. For a jumper, tap both endpoints. Drag placed parts to move them, drag the background to pan, and pinch to zoom. Fit returns to the full circuit. On small screens the example selector is under **Projects**.

Run `node mobile.cjs` after building to exercise the touch controls in Chrome using Playwright.

## Project library

Choose **Projects** to browse the classic SC-500 manuals, filter by volume or search by number, title or exact part ID. Select a row to open an editable circuit. Undo restores the previous layout. The PDF links open the corresponding manual pages online.

The library covers projects 1–511. The original 24 examples have dedicated checks. The other 487 are drafts. Some projects share a starting circuit and differ in how you interact with it. For multi-step projects, use the manual to change connections. Experiments involving water, touch, drawings or other physical objects need external inputs that the simulator cannot reproduce. The drafts have not been verified against physical hardware. Check the original diagram before assembling a real circuit.

After building, run `node projects.cjs` with Playwright and Chrome installed. This checks loading, inventory, grid bounds, serialization, startup faults and finite solver results for all entries, plus selected display patterns and project browser interactions. These checks do not establish that every circuit produces its intended effect.

## Run locally

Open `index.html` in a browser with `app.js`, `projects.js` and `modules.js` in the same folder. To build a self-contained offline copy, run the following command from the repository root with Node.js 24.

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
```

Open [the example circuit](M2-LED-test.json) with the app's Open button. See [verification](Verification.md) for modeling limitations and [the security review](Security-review.md) for import protections. Physical hardware validation is outstanding. Verify real builds against the kit manuals.
