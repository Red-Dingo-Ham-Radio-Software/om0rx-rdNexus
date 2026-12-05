# 2.0.0: OM0RX-xNexus becomes rdNexus

Source: `main` after 1.25.0-xlog.35 (`2ad2b1b7b`), one commit: "rdNexus 2.0.0: rename from OM0RX-xNexus,
rdSuite About and Help menu". Upstream base unchanged (kd9taw/Nexus v1.25.0-beta.2, `21f743404`).

**Version reserved, not packaged.** No macOS, Windows or Linux package of 2.0.0 has been built, signed or
installed. The package, its exact source commit and its build receipt are recorded here when one is made.

## What changed for the operator

- The program is called **rdNexus**, part of rdSuite: the window title, the top bar, the macOS app
  (`rdNexus.app`, executable `rdNexus`), `productName` and `mainBinaryName`.
- Help: **About rdNexus** ("rdNexus by OM0RX", part of rdSuite, ham radio software developed by Oliver OM0RX,
  support oliver@om0rx.com, based on Nexus by KD9TAW under GPL-3.0, the public source linked), **Support
  (e-mail)**, **User guide**, **rdSuite website** (https://rdsuite.om0rx.com). A marked place for
  "Registration…" is left in `ui/src/components/TopBar.tsx`; registration itself is not implemented.

## Identity kept, so an installed OM0RX-xNexus keeps its data

Bundle identifier `sk.om0rx.xnexus`; the `om0rx-xnexus` config folder and its profile folders
(`om0rx-xnexus-<profile>`); the `OM0RX-xNexus` local data folder (maps, recordings, SSTV scope) and
`Pictures/OM0RX-xNexus SSTV`; keychain services `om0rx-xnexus` (LoTW) and `sk.om0rx.xnexus.remote`;
`XNEXUS_DATA_DIR` and `XNEXUS_PROFILE`; the Cargo binary target `OM0RX-xNexus` (Tauri renames it with
`mainBinaryName`); the WSJT-X UDP and contact ports xLog uses.

## Not done in this step

- **Windows packaging** (`scripts/xnexus/` NSIS template, ownership hooks, guard, acceptance and audit
  scripts) still expects `OM0RX-xNexus.exe` and the OM0RX-xNexus install and registry names. A Windows
  rdNexus installer that replaces OM0RX-xNexus needs its own change and its own test on Windows.
- **macOS build** (`scripts/xnexus/build-macos.sh`) was updated for `rdNexus.app` but not run.

## Windows packaging for rdNexus (2026-12-05)

`scripts/xnexus/` now packages `rdNexus.exe`: the NSIS template and ownership hooks accept `rdNexus.exe` as the
product executable, `build-windows.ps1` audits `<mainBinaryName>.exe`, and the audit, acceptance and test
fixtures use the rdNexus install, registry and shortcut names. Unchanged: the bundle-id guard
(`sk.om0rx.xnexus`), the owner marker `.om0rx-xnexus-owner.ini`, current-user mode, and the rule that setup
never runs another uninstaller and never force-closes a process.

- **Side by side, not in place.** The product name is new, so rdNexus installs into its own
  `%LOCALAPPDATA%\rdNexus` with its own registry and uninstall keys. An installed OM0RX-xNexus stays until the
  operator removes it in Settings → Apps; its uninstaller keeps every profile. Both use the same data folders,
  so rdNexus opens the existing profiles, logbook queue and settings.
- **Both refused while running.** Install and uninstall stop with a message while `rdNexus.exe` or
  `OM0RX-xNexus.exe` runs for the user (they share profiles, data and ports).
- **Tests run:** nsis-policy (9), fork-policy (6), distribution-preflight (5), notice-resources (8), NSIS guard
  harness (26), full template compile, installer acceptance (59 inert), installer transaction (51 inert),
  bundle marker (6). Not run: the Rust and UI suites (no source change), CI.

## Windows package (2026-12-05)

- **Source:** `84d9c1c1c`, canonical `main`, clean, equal to om0rx-rdNexus `main`.
- **Guard:** external wrapper `OM0RX-xLog\.build\xnexus-rdnexus200-package-7g`: the xlog.35 build settings
  (LTO off, 16 codegen units, 7 GiB job, 1 job) with the canonical Guard.ps1 admission (8 GiB physical, 6 GiB
  commit) and floors (2 GiB), because commit headroom was below the earlier 12.5 GiB admission. Chrome closed;
  the Home Assistant VM saved with its watchdog paused (`maintenance.pause`) on the operator's word, resumed
  after. 13:17-14:1x UTC; peak 5.44 GiB; lowest free 9.0 GiB physical / 4.3 GiB commit; status passed.
- **Evidence:** `.build/xnexus-rdnexus200-package-7g/evidence/20261205T1317209204436Z-ca80d57b66ba410fbdd782cf1fa0f6e8`.
- **Receipt:** `target/xnexus-provenance/2.0.0.json` (unsigned, not installed).
- **Installer:** `rdNexus_2.0.0_x64-setup.exe`, 357,184,757 bytes, SHA-256
  `55A15BD75B79A69960DD271E2AE2D30F0229B4504F53C4C8670AB321DCEA8206`.
- **Audit:** `target/xnexus-audit/2.0.0/receipt.json`, passed, not launched, not installed (payload
  `rdNexus.exe` product rdNexus 2.0.0, WebView2 signature valid, notices verified). Run with this commit's
  audit version pattern (2.0.0 has no `-xlog.N` suffix); the first attempt, kept as
  `2.0.0-partial-missing-helper`, stopped before checking anything.
- **Published:** https://github.com/Red-Dingo-Ham-Radio-Software/rdSuite/releases/tag/rdNexus-2.0.0
- **Not done:** installation and first launch on Windows; the macOS and Linux builds.
