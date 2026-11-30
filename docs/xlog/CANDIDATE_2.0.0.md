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
