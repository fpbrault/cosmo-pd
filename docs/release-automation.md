# Protected releases

Run **Release** from the default branch. A patch, minor or major bump builds the engine and opens a release PR. GitHub enforces the normal checks. The workflow waits up to 50 minutes for squash merge and tags the merged commit only after verifying its ancestry and tree. Exact releases still tag an existing commit without a bump.

## One-time setup

1. Install a dedicated GitHub App on this repository only. Grant Contents and Pull requests read/write. Leave the ruleset enabled with no App bypass. The App creates the PR so its checks can start.
2. Under Actions settings, set repository variable `RELEASE_APP_CLIENT_ID` and secret `RELEASE_APP_PRIVATE_KEY` (the full PEM). Keep auto-merge and squash merging enabled.
3. Merge the workflow changes before dispatching. Check the run summary for the release PR.

## Recovery

A timeout stops tagging but GitHub auto-merge may still be active. Disable auto-merge before abandoning a release. If checks fail, rerun them on the same commit. If main advances, close the stale PR and delete its release branch before starting a fresh bump. The workflow refuses to overwrite existing branches or tag a modified tree.

If the PR merged after timeout, verify the merged version and use an exact release with that merge SHA and version after confirming the tag is absent. Do not bump again.
