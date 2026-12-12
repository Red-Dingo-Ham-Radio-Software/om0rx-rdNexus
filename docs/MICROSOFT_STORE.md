# rdNexus in the Microsoft Store

rdNexus for Windows is also offered in the Microsoft Store as an MSIX package. The Store signs it,
so Windows shows no SmartScreen warning. The GitHub installer (`rdNexus_<version>_x64-setup.exe`)
stays available and unchanged.

The Store build is the same program built from the same tagged source. It is packed with the shared
rdSuite tool (`tools/msix/build-msix.ps1` in the rdSuite repository) from the files the installer
installs (`rdNexus.exe` and its resources). rdNexus has no registration and no activation link.

## What the Store build does differently

The program finds out at run time: a process started from the MSIX package has a package identity
(`GetCurrentPackageFullName`, `src-tauri/src/store_package.rs`). Nothing else is built differently.

- **Start at sign-in** (Settings, and Remote's offer) switches the package's startup task
  `rdNexusStartup`, declared off in the manifest (rdSuite `tools/msix/apps.json`), instead of
  writing the `Run` key. A Run key would name this version's folder under `WindowsApps`, which the
  Store replaces at every update, and would outlive an uninstall. Turning it on also removes a
  `Run` entry left by the installer build, so the two copies never both start. At every start the
  switch is set to what the task is, because settings carried over from the installer build may say
  on, and the operator can switch the task in Task Manager ▸ Startup apps; a task switched off there
  cannot be switched on from rdNexus (Windows answers `DisabledByUser`), and the switch says so.
- **Updates** come from the Store. rdNexus has no self-updater in either build; in the Store build
  Settings ▸ Check for updates says the Microsoft Store keeps it up to date and offers no download,
  which would install a second copy beside it.

Both are from 2.0.1. The 2.0.0 package would write a Run key that the first Store update breaks.

rdNexus is GPL-3.0. The Store listing links to this repository for the complete source of every
published version, and the package includes `COPYING` and the bundled `licenses` texts, as the installer does. Being in the Store adds no terms to the GPL.
