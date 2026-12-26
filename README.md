# Snap Studio

A browser-based circuit editor and simulator for the classic Snap Circuits Pro SC-500. Build on a snap grid, test switches and meters, and trace current. The repository name is StapStudio.

## Run locally

Open `index.html` in a browser with `app.js` and `modules.js` in the same folder. To build a self-contained offline copy, run the following command from the repository root with Node.js 24.

```sh
node build.cjs
```

Open `SnapStudio.html` or copy it to another computer. The build also writes `github-pages/index.html`. Both files contain the same application. Edit the source files and rebuild to refresh the script hashes.

## Publish from this repository

In GitHub, open **Settings → Pages** and select **GitHub Actions** as the source. Then open **Actions → Publish Snap Studio → Run workflow** on main. Future pushes to main automatically rebuild and deploy the site. Only the generated site directory is uploaded to Pages.

The expected project URL is https://skarutoom.github.io/StapStudio/ after a successful deployment. Pages availability depends on the repository visibility and GitHub plan.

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
