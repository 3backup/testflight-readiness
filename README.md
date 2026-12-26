# TestFlight Readiness

Before announcing a beta, check a manually collected snapshot against the app, version, build and groups you intended to release. This local CLI has no Apple connection, credentials or upload capability.

## Try a missing group

Run with Node.js 20+ from the source directory.

```sh
node cli.js --demo
node --test test.js
```

The demo uses a frozen clock. It returns `{"status":"unverified","reasons":["unverified-group"]}` and exit 1. Processing finished, but only one of two groups was verified.

## Check a release

1. Copy [the sample](examples/missing.json) outside the repository. Set the target before looking up the result. Use stable aliases for the app and each group. Keep build and version as strings.
2. In App Store Connect, independently record the actual app, version, build, whether processing completed and every required group's availability for that build. Use `testing` for confirmed testing, `pending` for work in progress, `unavailable` for blocked access and `unknown` when uncertain. These are local labels. Only include group names and statuses. Never copy tester records.
3. Set `checkedAt` to the actual observation time in UTC, to the second, e.g. `2026-01-02T09:00:00Z`. The observation must be at most 30 minutes old. Recheck expired evidence.
4. Run `node cli.js /path/to/snapshot.json` or install the [npm tarball](https://github.com/3backup/testflight-readiness/releases/download/v0.1.0/3backup-testflight-readiness-0.1.0.tgz) and run `npx --no-install testflight-readiness /path/to/snapshot.json`.

| Exit | Result | Next step |
| --- | --- | --- |
| 0 | ready | The supplied evidence matches. Confirm individual access separately. |
| 1 | wait | Recheck processing or group availability. |
| 1 | unverified | Refresh missing, stale or mismatched evidence. |
| 2 | invalid | Check the file format and duplicate groups. |

This check trusts your snapshot and local clock. It cannot verify installation, invitations, access on a particular device or the accuracy of manual entries. Keep production snapshots out of source control. MIT.
