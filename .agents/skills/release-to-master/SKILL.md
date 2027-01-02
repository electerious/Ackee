---
name: release-to-master
description: Releases a stable Ackee version from develop to master, publishes Docker images, and opens the manual GitHub release form. Use when asked to release Ackee master or ship a stable Ackee version.
---

# Release Ackee to master

Run from the root of the Ackee checkout when asked to perform a stable release. Run the steps in order. If a check or command fails, stop and report the failed step, any local release commits or tag, the Git push status, and which Docker tags were published. If a push result is uncertain, verify it before retrying.

## Preflight

1. [ ] Run `git branch --show-current` and require `develop`.
2. [ ] Run `git fetch origin master develop` to refresh the upstream refs. Read the local `package.json` version and the version in `git show origin/master:package.json`. Require both to be valid SemVer and the local version to be strictly newer by SemVer precedence. Report both versions if the comparison fails. Keep the validated local version as `version`.
3. [ ] Require empty output from `git status --porcelain=v1 --untracked-files=all` and require `git rev-list --left-right --count HEAD...origin/develop` to show zero on both sides. Record the initial commit hashes of `origin/master` and `origin/develop`.
4. [ ] Verify that local `master` matches `origin/master` and that `origin/master` is an ancestor of `develop`. Verify that `v${version}` is absent locally and remotely and that `version` can be used verbatim as a Docker tag. A remote lookup error does not establish that the tag is absent.
5. [ ] Run `npm install`, then `npm test`, then `npm run build:pre`, waiting for each to exit successfully. Check the working tree after install and test and stop on unexpected changes, including a changed lockfile.
6. [ ] Inspect the build changes. The generated tracked bundles are `dist/index.css`, `dist/index.js`, and `dist/tracker.js`. If any changed, stage only those files and commit with the exact message `Rebuild`. Record the optional build commit hash. If status is already clean, skip the commit. Stop if anything outside the expected bundles changed or if Git status is dirty after committing.
7. [ ] In `CHANGELOG.md`, require a `## [Unreleased]` section with at least one actual changelog entry before the next level-two heading. An empty section or category heading alone fails the check.

## Changelog

1. [ ] In `CHANGELOG.md`, replace `## [Unreleased]` with `## [<version>] - <YYYY-MM-DD>`, using the current date in the user's timezone. Insert a fresh, empty `## [Unreleased]` heading above the dated heading, separated by a blank line. Preserve the entries and the rest of the file. Verify that the diff only adds the dated heading and its separating blank line and that `CHANGELOG.md` is the only changed file.
2. [ ] Stage only `CHANGELOG.md`, verify the staged diff, and commit as `Update changelog for version <version>`. Record the commit hash, confirm that it contains only `CHANGELOG.md`, and require a clean working tree.

## Merge and push

1. [ ] Fetch `origin` again and verify that both remote branch tips and local `master` still match their recorded starting points. Confirm that `develop` is at the changelog commit and that the release tag is still available.
2. [ ] Switch to `master` and run `git merge --ff-only develop`. Verify that both branches point to the changelog commit. Tag that commit as `v${version}`.
3. [ ] Push `master`, `develop`, and the new tag together. Pushing `develop` preserves the changelog and any rebuild commit on its upstream branch.

   ```sh
   git push --atomic --no-follow-tags origin \
     refs/heads/master:refs/heads/master \
     refs/heads/develop:refs/heads/develop \
     "refs/tags/v${version}:refs/tags/v${version}"
   ```

## Publish Docker images and open GitHub

For a resumed publication after a successful Git push, confirm the remote tag points to the release commit and resume the outstanding builds from that tagged commit.

1. [ ] From the root of the clean `master` checkout at the tagged commit, run these commands in order with `version` set to the validated version. Check that the checkout stays at that commit before each build. Use a long-lived command session and poll each build through completion before starting the next one.

   ```sh
   docker buildx build --platform linux/amd64,linux/arm64 -t electerious/ackee:develop --push .
   docker buildx build --platform linux/amd64,linux/arm64 -t electerious/ackee --push .
   docker buildx build --platform linux/amd64,linux/arm64 -t "electerious/ackee:${version}" --push .
   ```

2. [ ] After all three images publish, read the tagged changelog with `git show "refs/tags/v${version}:CHANGELOG.md"`. Extract the Markdown after the `## [<version>] - <YYYY-MM-DD>` heading up to the next level-two heading or end of file. Preserve subheadings, lists, and line breaks.
3. [ ] Open `https://github.com/electerious/Ackee/releases/new` with `tag` and `title` both set to `v${version}` and `body` set to the extracted Markdown. Encode all three values with `URLSearchParams` or equivalent. The user publishes the release from the form. Include the form link in the final report, along with the pushed tag, published Docker tags, and any `Rebuild` commit. If the full URL fails to open, provide the form link with the tag and title plus the Markdown for pasting.
