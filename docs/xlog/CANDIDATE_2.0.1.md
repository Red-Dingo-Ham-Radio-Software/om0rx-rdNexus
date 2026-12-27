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

## Windows package (2026-12-12)

- **Source:** `7f13ed9c9`, canonical `main`, clean (`be061d3b8` pushed to om0rx-rdNexus `main`; this
  reservation commit not yet pushed when built).
- **Guard:** external wrapper `OM0RX-xLog\.build\xnexus-rdnexus201-package-7g`, a copy of the 2.0.0 wrapper with
  only the expected version changed (LTO off, 16 codegen units, 7 GiB job, 1 job; admission 8 GiB physical,
  6 GiB commit; floors 2 GiB). Nothing closed or paused: 17.7 GiB physical free at the start. 09:19-10:24 UTC;
  peak 5.45 GiB; status passed.
- **Evidence:** `.build/xnexus-rdnexus201-package-7g/evidence/20261212T0919382797859Z-504ad81eba644d9394a935591c4b95bc`.
- **Receipt:** `target/xnexus-provenance/2.0.1.json` (unsigned, not installed).
- **Installer:** `rdNexus_2.0.1_x64-setup.exe`, 357,938,181 bytes, SHA-256
  `700597BC1E8093B9396BB26F457468904AF24DCD2445D830415001EBD9D37DBA`.
- **Audit:** `target/xnexus-audit/2.0.1/receipt.json`, passed, not launched, not installed (payload
  `rdNexus.exe` product rdNexus 2.0.1). The release `rdNexus.exe` carries `rdNexusStartup`; the UI bundle built
  with it (`ui/dist`) carries the Store update message (the exe embeds the UI compressed, so a string search of
  the exe finds neither that message nor an older control message).
- **Not done:** publishing, installation and first launch on Windows, the MSIX package and its test-signed
  install, the macOS and Linux builds (no change there).

## Microsoft Store package (checked and submitted 2026-12-27)

- `rdNexus-2.0.1-windows-x64-store.msix`, 78,154,055 bytes, SHA-256
  `0501DBD186DD5A393ADA4C400B5287FB165360F8F1DFCD915CA2D75B823A12CB`; identity `RedDingo.rdNexus`, 2.0.1.0, x64,
  unsigned (the Store signs it).
- **Same program files as the published installer:** 38 of 38 identical by SHA-256 in the installer, the payload and
  the unpacked package.
- **Manifest:** startup task `rdNexusStartup`, off; `runFullTrust`; `unvirtualizedResources`.
- **First start on Windows:** done from the payload with empty test folders and no radio: setup, the sections that work
  without a radio, closing, second start; no error in the log.
- **Hand-over:** reviewer instructions and five screenshots are ready.
- **Submitted** to Microsoft for certification on 2026-12-27.
- **Not done:** installing the package, the startup task, any radio.
