# 2.0.2: a clearer map

Source: `main` after 2.0.1 (`7f13ed9c9`, packaged; after it only release records and one CI commit pair,
`407b0539a` and `38e2b86a1`), one code commit: `f228db77e` "Map: clearer heard-you paths, and a size for the
station dots". Upstream base unchanged (kd9taw/Nexus v1.25.0-beta.2, `21f743404`). Identity unchanged, so an
installed 2.0.1 keeps its logbook and settings.

**Packaged and published for Windows on 2026-12-28**, see below. Windows only; macOS and Linux stay on 2.0.0.

## What changed for the operator

- **The Heard-you paths (TX) are easier to see** on the Globe, Flat and Beam maps: thicker, brighter dashes with
  a stronger dark edge. The Heard-by-you paths (RX) are unchanged.
- **Map layers ▸ Station dots: Normal, Small or Smallest**, for the received stations and live spots on the same
  maps. Normal is the size there was and stays the default. Names and click areas keep their size, and each
  window keeps its own choice.
- The 3-D globe is unchanged.

## Verification (before packaging, on `f228db77e`, on a Mac)

| Gate | Result |
|---|---|
| `tsc -b` | exit 0 |
| UI `vitest run`, both shards | 23171 pass, 3 skipped; 3 failures (`storage-scope`, `durableKeys`, `styles-palette-roles`), the same 3 on `bfdba48d9` without the change |
| `scripts/browser-probe --desktop aprsmap` | pass at all five screens, control caught |
| `scripts/browser-probe` (`stream`) | fails with `__shack is not defined`; the same failure on `bfdba48d9`, so it proves nothing here |
| `fork-policy`, `check-changelog-merges`, settings reference, shipped list | pass |
| Not run | the Rust suites (no Rust source change), the packaged app, Windows, a radio |

## Windows package and release (2026-12-28)

- **Source:** `526f8aeab63ce39ea14c89b8a48919e281c685f9`, `main`, as named in the release's `PROVENANCE.json`
  (recorded on the Windows PC OM0RX-Win10, 12:21:08 UTC).
- **Installer:** `rdNexus_2.0.2_x64-setup.exe`, 357,733,712 bytes, SHA-256
  `B109EC08D6FF86D1D06BA2508A21AD9A1A208F0653F00A2090D0CF403F41ED12`; not code-signed.
- **Published:** 2026-12-28 12:26:54 UTC, rdSuite release `rdNexus-2.0.2`
  (https://github.com/Red-Dingo-Ham-Radio-Software/rdSuite/releases/tag/rdNexus-2.0.2) with `SHA256SUMS` and
  `PROVENANCE.json`; rdSuite `main` `fc43bb2`; website deployed the same day from `d34c7ee`.
- **Checked after publishing:** the public download has the size and SHA-256 above; the website and its
  `suite.json` offer it for Windows, and 2.0.0 for macOS and Linux.
- **Build receipt, guard evidence and audit:** on the Windows PC, not copied here.
- **Not recorded as done here:** running the installer, updating over an older version, a radio.
