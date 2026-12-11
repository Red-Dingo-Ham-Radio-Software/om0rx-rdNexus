# rdNexus in the Microsoft Store

rdNexus for Windows is also offered in the Microsoft Store as an MSIX package. The Store signs it,
so Windows shows no SmartScreen warning. The GitHub installer (`rdNexus_<version>_x64-setup.exe`)
stays available and unchanged.

The Store build is the same program built from the same tagged source. It is packed with the shared
rdSuite tool (`tools/msix/build-msix.ps1` in the rdSuite repository) from the files the installer
installs (`rdNexus.exe` and its resources). rdNexus has no registration and no activation link.

rdNexus is GPL-3.0. The Store listing links to this repository for the complete source of every
published version, and the package includes `COPYING` and the bundled `licenses` texts, as the installer does. Being in the Store adds no terms to the GPL.
