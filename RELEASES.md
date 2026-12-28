# Release procedure

Use develop for implementation and review the SnapStudio-offline artifact from the Actions run. Pull requests and development builds never publish to Pages. Use major.minor.patch tags with a lowercase v prefix.

Before releasing, verify part inventories against the linked manuals, test each supported device and representative circuits, record known limitations in CHANGELOG.md and obtain explicit confirmation. Merge the reviewed commit into main. After deployment, smoke-test the live build, tag the exact deployed commit and add the verified tag to the workflow's rollback choices. Never move a published tag.

## Restore production

In GitHub Actions open **Test and publish Snap Studio**, choose **Run workflow**, leave the branch at **main**, choose a stable version and run it. The workflow rebuilds and tests the selected tag, then redeploys Pages. It preserves Git history and local builds. Stop any pending production deployments first. Reconcile main with the restored version before another push to main, since a subsequent main deployment supersedes the rollback.

If the workflow itself fails, use a reviewed revert on main. The baseline v0.9.0 points to 1ba5ae1.
