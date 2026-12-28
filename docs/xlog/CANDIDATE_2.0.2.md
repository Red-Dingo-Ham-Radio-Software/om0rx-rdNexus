# 2.0.2: a clearer map

Source: `main` after 2.0.1 (`7f13ed9c9`, packaged; after it only release records and one CI commit pair,
`407b0539a` and `38e2b86a1`), one code commit: `f228db77e` "Map: clearer heard-you paths, and a size for the
station dots". Upstream base unchanged (kd9taw/Nexus v1.25.0-beta.2, `21f743404`). Identity unchanged, so an
installed 2.0.1 keeps its logbook and settings.

**Version reserved, not packaged.** The package, its exact source commit and its build receipt are recorded
here when one is made. Windows only; macOS and Linux stay on 2.0.0.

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
