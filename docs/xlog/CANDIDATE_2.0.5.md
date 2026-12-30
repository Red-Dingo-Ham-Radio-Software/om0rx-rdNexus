# 2.0.5: a start whose window was never made is tried once more

Source: `main` at 2.0.4 (`4d4c1316b`), one code commit: "fix(start): try once more when the main window was never made".
Upstream base unchanged (kd9taw/Nexus v1.25.0-beta.2, `21f743404`). Identity unchanged, so an installed 2.0.3 keeps its
logbook and settings.

**Version reserved, not packaged.** Windows only for now; macOS and Linux stay on 2.0.0. The package, its exact source
commit and its build receipt are recorded here when one is made.

## Why 2.0.4 was never released

2.0.4 was built and audited on the Windows PC on 30 December 2026 (357,804,182 bytes, SHA-256
`1aaca0f30fc39918d4a3fc771080b414e13766138c10f3afd083a1d9d08441c1`). It opened in 30 of 32 starts: all 10 on a quiet PC,
all 10 with a fresh WebView2 folder, all 10 on a busy PC, and neither of 2 on a busy PC with rdNexus at the lowest
priority. One of those two was stopped after 120 seconds, before it had a window. The other ended after 312 seconds with
"the main window could not be sent to the app: runtime error: failed to receive message from webview". The wait 2.0.4
added was not seen in any of the 32.

## The cause

`failed to receive message from webview` is not a slow window; the runtime has no such window (tauri-runtime-wry 2.11.2,
tao 0.35.3). When WebView2 cannot make a window's page, the runtime writes the error to the `log` crate, which nothing in
rdNexus listened to, and Tauri still hands back a window. Every later question to it is dropped unanswered. Asking again
cannot help.

## What changed for the operator

- **A start whose window was not made is tried once more by itself.** The setup asks for the main window first, before the
  logbook, the radio loop, the sound cards or the Remote service is touched. Without one, rdNexus quits and starts itself
  again, exactly once; the second time it shows the message. Client mode does the same.
- The second start waits until the first process has ended, before it opens anything: by then the first had its network
  feeds logged in and the rotator's daemon up. It gets the same arguments, folder and environment, and the marker that it
  is the last try only in its own environment.
- The message no longer blames WebView2 for certain: it first says that the computer may have been too busy.
- The wait for the window's first page (2.0.4) is up to 60 seconds, not 30.
- The diagnostic log has a line for the second try, and one when a start had to wait for the page: how often it asked, for
  how long, and what came of it. A start that did not wait writes no such line.
- The diagnostic log has the window runtime's own errors (its own commit): errors of `tauri_runtime_wry` and `wry` only,
  at most 20 lines a start. `log` 0.4.30 is now named directly; it was already in the build through Tauri.
- No change to the log, the database schema or anything that transmits.
