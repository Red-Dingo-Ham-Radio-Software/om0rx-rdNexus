# 2.0.3: a sound for a logged contact, and one band's grid squares

Source: `main` after 2.0.2 (`526f8aeab`, packaged; after it only its release record `f39dd0cca`), four code commits:
`69914a54d` "feat(sound): play a sound when a contact is logged", `859c04c4b` "fix(map): fill the worked squares, not
everything around them", `2f53b6080` "feat(map): this band's worked and confirmed grid squares", `fb5641c05`
"feat(sound): name the output the logged-contact sound really uses". Upstream base unchanged (kd9taw/Nexus
v1.25.0-beta.2, `21f743404`). Identity unchanged, so an installed 2.0.2 keeps its logbook and settings.

**Version reserved, not packaged.** Windows only for now; macOS and Linux stay on 2.0.0. The package, its exact source
commit and its build receipt are recorded here when one is made.

## What changed for the operator

- **A sound when a contact is logged:** off until switched on (Settings ▸ Digital ▸ Digital (FT8/FT4) ▸ Logging
  Behavior); a built-in tone or a WAV file, with Test. "Plays on now" names the output really used. Never on an output
  set as TX audio, checked at every play.
- **My coverage ▸ Grids, this band:** the squares worked on the radio's band in blue and those confirmed by LoTW or a
  paper card in green with an outline, on the Globe, Flat and Beam maps. All bands together stays the default.
- **Fixed: My coverage tinted the whole map** instead of the worked squares. The map of anyone with that layer on looks
  different after the update.
- No change to the log, the database schema or anything that transmits.

## Verification (before packaging, on `fb5641c05`, on a Mac)

Every failure below was compared with the code without the change.

| Gate | Result |
|---|---|
| `tsc -b`, `cargo fmt`, settings reference, shipped list, `fork-policy`, `check-changelog-merges` | pass |
| UI `vitest run` | 23202 pass, 3 skipped; 3 failures (`storage-scope`, `durableKeys`, `styles-palette-roles`), identical without the change |
| src-tauri lib, `--features radio,custom-protocol` | 1979 pass, 3 ignored; 10 failures, the same 10 without the change |
| tempo-app | 4318 pass, 9 ignored; 5 failures: 4 the same without the change, 1 (`a_change_after_another_windows_delete`) comes and goes on both |
| tempo-core | 2395 pass, 14 ignored; 1 failure (`harq_loopback`), the same without the change |
| tempo-audio with `device,serial`, tempo-client | 2928 pass, 7 ignored; 20 failures: 17 the same without the change, 3 timing tests that passed when run again |
| clippy `-D warnings` | 4 errors in src-tauri, 1 in tempo-audio's tests with `device,serial`; none in changed lines |
| `scripts/browser-probe --desktop aprsmap` | pass at all five screens, control caught |
| `scripts/browser-probe` (`stream`) | fails with `__shack is not defined`; the same failure on `526f8aeab`, so it proves nothing here |
| 50,000 made-up contacts, debug build | one band's squares in 0.83 s the first time, then 0.07 ms |
| Test page with the real components | the squares, legend, band change and new contact; Flat, Beam and Globe; the three output texts |
| Not run | the packaged app, Windows, a radio, a real sound card, the sound by ear |
