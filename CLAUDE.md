# Contributor checks

- Confirm the intended GitHub repository and release ref. Inspect staged, unstaged and untracked files. Fetch the confirmed remote and compare the local and remote commits and divergence. Preserve existing work.
- Use fictional examples. Keep credentials, client material and personal data out of source, logs and archives.
- Run the documented checks, review the diff and inspect each package archive before release. Publish only approved artifacts. Read back the GitHub ref and verify the downloaded files.
- These tools have no hosted app or database. If that changes, independently verify GitHub, deployed app and database versions. Compare local and production database identities, configuration, migration history, schema and versioned reference data before writes. Stop on uncertainty. Require separate explicit approval and a recovery plan for destructive operations.
