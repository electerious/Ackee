---
name: release-develop
description: Releases Ackee's develop branch to Docker Hub as electerious/ackee:develop. Use when asked to release Ackee develop or publish its multi-platform development image.
---

# Release Ackee develop

Run from the root of the Ackee checkout. An instruction to create, edit, or review this skill does not authorize running the release.

## Preflight

Run the steps in order. If a check fails or a command exits unsuccessfully, stop and tell the user which step failed, why, and whether a local `Rebuild` commit exists.

1. [ ] Run `git branch --show-current` and require `develop`.
2. [ ] Run `git fetch origin master develop` to refresh the upstream refs. Read the local `package.json` version and the version in `git show origin/master:package.json`. Require both to be valid SemVer and the local version to be strictly newer by SemVer precedence. Report both versions if the comparison fails.
3. [ ] Require empty output from `git status --porcelain=v1 --untracked-files=all` and require `git rev-list --left-right --count HEAD...origin/develop` to show zero on both sides. A branch behind upstream would publish an older snapshot. Record this HEAD as the starting commit.
4. [ ] Run `npm install`, then `npm test`, then `npm run build:pre`, waiting for each to exit successfully. Check the working tree after install and test and stop on unexpected changes, including a changed lockfile.
5. [ ] Inspect the build changes. The generated tracked bundles are `dist/index.css`, `dist/index.js`, and `dist/tracker.js`. If any changed, stage only those files and commit with the exact message `Rebuild`. Record the commit hash. If status is already clean, skip the commit. Stop if anything outside the expected bundles changed or if Git status is dirty after committing.
6. [ ] In `CHANGELOG.md`, require a `## [Unreleased]` section with at least one actual changelog entry before the next level-two heading. An empty section or category heading alone fails the check.

## Publish

1. [ ] Confirm that `develop` is still checked out at the starting commit or its recorded `Rebuild` commit, whichever applies, and the working tree is clean. Refresh `origin/develop` with `git fetch origin develop` and confirm it is still at the starting commit.
2. [ ] Run the exact command below. Give the build ample time, using a long-lived command session and polling it through completion if the tool returns a session ID. Proceed only after the command exits successfully.

   ```sh
   docker buildx build --platform linux/amd64,linux/arm64 -t electerious/ackee:develop --push .
   ```

3. [ ] If a `Rebuild` commit was created, run `git push origin <rebuild-sha>:refs/heads/develop` with its recorded hash. Use a normal push so an upstream change can reject it. Skip the Git push when there is no new commit.
4. [ ] Report whether Docker published the image and whether a `Rebuild` commit was created. Include its hash and push status when applicable. If Docker succeeds and Git fails, report that the image is published and the commit still needs to be pushed. If the Docker result is uncertain, report that status before attempting another publication.
