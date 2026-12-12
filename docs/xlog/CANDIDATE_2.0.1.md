# 2.0.1: the Microsoft Store build

Source: `main` after 2.0.0 (`84d9c1c1c`, packaged; records `246a96a68`, `1ea6678ec`, `0da7d030a`), one code
commit: `be061d3b8` "Store build: Start at sign-in is the package's startup task; updates name the Store".
Upstream base unchanged (kd9taw/Nexus v1.25.0-beta.2, `21f743404`). Identity unchanged, so an installed 2.0.0
keeps its logbook and settings.

**Version reserved, not packaged.** The package, its exact source commit and its build receipt are recorded
here when one is made.

## What changed for the operator

Only the Microsoft Store (MSIX) build behaves differently; the installer build is the same program as 2.0.0
apart from the version. The build tells at run time whether it runs from a package
(`GetCurrentPackageFullName`), so one `rdNexus.exe` serves both.

- **Start at sign-in in the Store build is the package's startup task `rdNexusStartup`** (declared by rdSuite's
  MSIX manifest, off until switched on), not a Run entry naming the versioned `WindowsApps` folder that the
  next Store update removes and an uninstall leaves behind. Turning it on also removes the installer build's
  Run entry; at every start the setting follows what Windows has (Task Manager ▸ Startup apps).
- **Check for updates in the Store build** says the Microsoft Store keeps rdNexus up to date and offers no
  download. There is still no self-updater in any build.

## Verification (before packaging, on `be061d3b8`)

| Gate | Result |
|---|---|
| `store_package` tests, `fork_self_update_is_disabled_for_every_package` | pass |
| src-tauri lib, `--features radio`, native Windows harness | 1964 pass; 9 failures, the same 9 on `origin/main` without the change |
| UI `updateCheck.test.ts` and the i18n tests; `tsc -b` | 775/775; exit 0 |
| UI `npm test` | 10 files fail; on `origin/main` the same files fail alone (pre-existing on this PC) |
| `cargo fmt` (src-tauri) | clean |
| clippy `-D warnings` | 4 errors, none in changed lines |
| rdSuite MSIX tool (`620b4d9`), dummy payloads | rdNexus manifest declares the startup task; rdLog unchanged |
| Not run | browser probe (its Windows path handling fails before any scenario), a test-signed MSIX install |
