# 2.0.4: the start no longer gives up on a busy PC

Source: `main` at 2.0.3 (`6b931017b`), one code commit: `d9b14afb1` "fix(start): wait for the main window's first page
before opening the app". Upstream base unchanged (kd9taw/Nexus v1.25.0-beta.2, `21f743404`). Identity unchanged, so an
installed 2.0.3 keeps its logbook and settings.

**Version reserved, not packaged.** Windows only for now; macOS and Linux stay on 2.0.0. The package, its exact source
commit and its build receipt are recorded here when one is made.

## What changed for the operator

- **Fixed: a start that now and then stopped with "Nexus could not start".** Seen in 1 of 11 starts of 2.0.3 on the
  Windows PC. The launch read the main window's address once; while WebView2 is still on `about:blank` there is no app
  address beside it. It now asks every 50 ms for up to 30 seconds. After that, or when the address cannot be read, the
  message is as before.
- The launch waits on its own thread (`nexus-launch`), never on the UI thread. Client mode does the same step on a
  blocking thread.
- No change to the log, the database schema or anything that transmits.

## Verification (before packaging, on `d9b14afb1`, on a Mac)

| Gate | Result |
|---|---|
| New tests of the wait: `about:blank` twice then the page, always `about:blank`, an address that cannot be read | pass; the first two fail with the wait switched off |
| src-tauri lib, `--features radio,custom-protocol` | 1982 pass, 3 ignored; 10 failures, the same 10 on `6b931017b` (1979 pass) |
| clippy `-D warnings`, src-tauri, all targets | the same errors as on `6b931017b`, none in changed lines |
| `cargo fmt`, `fork-policy`, `check-changelog-merges` | pass |
| Not run | the UI suite and the other crates (not changed), the packaged app, Windows, repeated starts on a busy PC, client mode in a real window |
