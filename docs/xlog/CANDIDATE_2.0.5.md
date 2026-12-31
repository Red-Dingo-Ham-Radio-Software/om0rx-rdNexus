# 2.0.5: a start whose window was never made is tried once more

Source: `main` at 2.0.4 (`4d4c1316b`), one code commit: "fix(start): try once more when the main window was never made".
Upstream base unchanged (kd9taw/Nexus v1.25.0-beta.2, `21f743404`). Identity unchanged, so an installed 2.0.3 keeps its
logbook and settings.

**Packaged for Windows on 2026-12-30 and published on 2026-12-31**, see below. Windows only for now; macOS and Linux
stay on 2.0.0.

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

## Windows package (2026-12-30)

- **Source:** `f1467429c171e652cfdf40e7c7c7d4efce3d6673`.
- **Installer:** `rdNexus_2.0.5_x64-setup.exe`, 357,781,614 bytes, SHA-256
  `963e0ed09acc861ac7fe2f84b86ec00a797e124714d04742dc12bd5fa62bb469`; not code-signed. It matches the build receipt, and
  the audit passed. Receipt, guard evidence and audit are on the Windows PC, not copied here.

## Release (2026-12-31)

- **Published:** 2026-12-31 18:08:19 UTC, rdSuite release `rdNexus-2.0.5`
  (https://github.com/Red-Dingo-Ham-Radio-Software/rdSuite/releases/tag/rdNexus-2.0.5) with `SHA256SUMS` and
  `PROVENANCE.json`, not marked "Latest"; rdSuite `main` `fc8402b`.
- **Checked after publishing:** the public download, made without signing in, has the size and SHA-256 above.
- **Website:** not part of this release step; not checked here.

## Checked on the Windows PC (30 and 31 December 2026)

With a made-up log, empty test folders and no radio.

| Starts of the packaged program | Opened |
|---|---|
| Quiet PC | 10 of 10 |
| Quiet PC, fresh WebView2 folder each time | 10 of 10 |
| Busy PC, normal priority | 20 of 20 (2.0.3 as well: 20 of 20) |
| Busy PC, rdNexus at the lowest priority | 0 of 5 |
| WebView2 folder that stays unusable | no: one restart, then the message, and a clean end |
| WebView2 folder usable again before the second try | yes, at the second try |

- **Lowest priority:** WebView2 timed out each time (`0x800705B4`), and the log says so. Three of the five failed at the
  second try too, after 13 to 24 minutes. In the other two the second start gave up after about 9 minutes, before it
  tried the window.
- **Known limit, for a later version:** the second start gives the first process 20 seconds to end
  (`FIRST_TRY_ENDS_WITHIN`). Under that load the first one needed longer, which is what stopped those two.
- About, the sound setting, "Grids, this band" and a restart work; no panic in the log.
- Desktop tests at the lowest priority: 1967 passed, 19 failed, 3 ignored; at `4d4c1316b` 1965, 15 and 3. The six new
  tests pass. Twelve failures are the same on both, seven only here and three only there. Those ten are network timing
  tests, and each also passed here when run alone. Clippy: the same four errors on both.
- **Not tested:** a radio, transmitting, the sound by ear, installing over an older version, and starting rdNexus by hand
  while it restarts itself.

## A test that depends on timing, here and at `4d4c1316b`

`over_the_internet_a_tampered_duplicated_or_reordered_piece_is_refused` (`remote_service/lan/tests/afar.rs`) fails now and
then on both versions: either presence is not live for a press within the test's five seconds, or the honest control press
ends early. Runs that failed:

| PC | 2.0.5 | `4d4c1316b` |
|---|---|---|
| Quiet or lightly used, first runs (2.0.5 almost always first, separate test folders) | 5 of 59 | 0 of 59 |
| Quiet, 80 pairs in random order, one common folder | 6 of 80 | 4 of 80 |
| Half busy | 13 of 20 | 13 of 20 |
| Fully busy | 20 of 20 | 20 of 20 |

In the 80 pairs the difference is what chance gives (Fisher, one-sided, p = 0.37), and a passing run takes as long on both
(median 32.716 s and 32.710 s). The first two rows together are 11 of 139 against 4 of 139 (p = 0.054), so a small
difference is not excluded. Nothing in the three commits was found that reaches this test. The test needs a repair of its
own.
