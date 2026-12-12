//! The Microsoft Store build: the same `rdNexus.exe` as the installer's, run from an MSIX package.
//!
//! # How it is told apart
//!
//! A process started from an MSIX package has a package identity; one started from the NSIS
//! install folder has none. [`is_store_package`] asks Windows (`GetCurrentPackageFullName`), so
//! nothing is built differently: the Store package is packed from the installer's own files
//! (rdSuite `tools/msix/build-msix.ps1`).
//!
//! # What differs there, and why
//!
//! - **Start at sign-in** is a Windows *startup task* the package declares
//!   (`windows.startupTask`, task id [`STARTUP_TASK_ID`], declared off), switched with WinRT's
//!   `StartupTask`, never the `Run` key that `tauri-plugin-autostart` writes. The Run key would
//!   name `C:\Program Files\WindowsApps\RedDingo.rdNexus_<version>_…\rdNexus.exe`: a folder the
//!   Store replaces with every update, so sign-in would stop starting rdNexus after the first
//!   update, and an uninstall would leave the dead entry behind. The operator can also switch a
//!   startup task off in Task Manager or Settings ▸ Apps ▸ Startup; then
//!   `RequestEnableAsync` answers `DisabledByUser` without asking, and turning it on here is
//!   refused with the ordinary "did not let Nexus change it" note.
//! - **Updates** come from the Store. rdNexus has no self-updater in either build
//!   (`update_route`, `check_for_update`); the Store build's "Check for updates" says the Store
//!   keeps it up to date instead of naming a release feed it never reads.
//!
//! # The switch mirrors the computer
//!
//! `launch_at_login` mirrors the operating system's login entry (`set_launch_at_login` is its one
//! writer). In the Store build that entry is the startup task, so [`login_entry_state`] reads it
//! at every start and the caller corrects the setting when they differ: settings carried over
//! from the installer build (same data folder) can say "on" for a Run key that belongs to the
//! other copy, and the operator may have switched the task off outside rdNexus.

/// The startup task's id. It must match `TaskId` in the Store manifest (rdSuite
/// `tools/msix/apps.json`, `rdnexus.startupTask`).
pub const STARTUP_TASK_ID: &str = "rdNexusStartup";

/// Whether this process runs from an MSIX package (the Microsoft Store build).
#[cfg(windows)]
pub fn is_store_package() -> bool {
    use windows_sys::Win32::Foundation::APPMODEL_ERROR_NO_PACKAGE;
    use windows_sys::Win32::Storage::Packaging::Appx::GetCurrentPackageFullName;
    let mut length = 0u32;
    // With no buffer, a packaged process gets ERROR_INSUFFICIENT_BUFFER and an unpackaged one
    // APPMODEL_ERROR_NO_PACKAGE.
    // SAFETY: a null buffer with length 0 is the documented way to ask for the length only.
    unsafe {
        GetCurrentPackageFullName(&mut length, std::ptr::null_mut()) != APPMODEL_ERROR_NO_PACKAGE
    }
}

/// Whether this process runs from an MSIX package: never off Windows.
#[cfg(not(windows))]
pub fn is_store_package() -> bool {
    false
}

/// The startup task's state, as the switch should show it: `Some(true)` on (by the operator or
/// by policy), `Some(false)` off, `None` when it cannot be read (no such task in the manifest).
#[cfg(windows)]
pub fn login_entry_state() -> Option<bool> {
    use windows::ApplicationModel::{StartupTask, StartupTaskState};
    let task = StartupTask::GetAsync(&windows::core::HSTRING::from(STARTUP_TASK_ID))
        .ok()?
        .join()
        .ok()?;
    let state = task.State().ok()?;
    Some(state == StartupTaskState::Enabled || state == StartupTaskState::EnabledByPolicy)
}

#[cfg(not(windows))]
pub fn login_entry_state() -> Option<bool> {
    None
}

/// Switch the startup task. `Err` when Windows keeps it as it is: switched off by the operator
/// outside rdNexus or by policy, or no task in the manifest.
#[cfg(windows)]
fn set_startup_task(on: bool) -> Result<(), String> {
    use windows::ApplicationModel::{StartupTask, StartupTaskState};
    let fail = |e: windows::core::Error| e.message();
    let task = StartupTask::GetAsync(&windows::core::HSTRING::from(STARTUP_TASK_ID))
        .map_err(fail)?
        .join()
        .map_err(fail)?;
    if on {
        let state = task
            .RequestEnableAsync()
            .map_err(fail)?
            .join()
            .map_err(fail)?;
        if state == StartupTaskState::Enabled || state == StartupTaskState::EnabledByPolicy {
            Ok(())
        } else {
            Err(format!("startup task stays off ({})", state.0))
        }
    } else {
        task.Disable().map_err(fail)?;
        match task.State().map_err(fail)? {
            StartupTaskState::EnabledByPolicy => Err("startup task is on by policy".into()),
            _ => Ok(()),
        }
    }
}

#[cfg(not(windows))]
fn set_startup_task(_on: bool) -> Result<(), String> {
    Err("no startup task off Windows".into())
}

/// Change the operating system's login entry for Start at sign-in: the startup task in the Store
/// build, `tauri-plugin-autostart` elsewhere. The one place both callers (`set_launch_at_login`
/// and client mode's) go through, so neither can write a Run key from the Store build. `Err`
/// carries the code the Settings switch shows, `launchAtLoginUnsupported`.
pub fn set_login_entry<R: tauri::Runtime>(
    app: &tauri::AppHandle<R>,
    on: bool,
) -> Result<(), String> {
    use tauri_plugin_autostart::ManagerExt;
    if is_store_package() {
        let result = set_startup_task(on);
        if let Err(e) = &result {
            tempo_core::applog::warn("startup", &format!("start at sign-in not changed: {e}"));
        } else if on {
            // A Run entry under this name belongs to the installer build (it shares this data
            // folder) or is left from it: with both, two copies would start at sign-in. Removed
            // only once the startup task took; best-effort, a missing entry is no error.
            let _ = app.autolaunch().disable();
        }
        return result.map_err(|_| "launchAtLoginUnsupported".to_string());
    }
    let launcher = app.autolaunch();
    let changed = if on {
        launcher.enable()
    } else {
        launcher.disable()
    };
    changed.map_err(|_| "launchAtLoginUnsupported".to_string())
}

/// What the setting should become at this start, if anything: in the Store build, the startup
/// task's state when it differs from `recorded`. `None` outside the Store build, when the task
/// cannot be read, or when the two agree.
pub fn corrected_launch_at_login(store: bool, recorded: bool, task: Option<bool>) -> Option<bool> {
    if !store {
        return None;
    }
    task.filter(|&on| on != recorded)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn only_the_store_build_follows_its_startup_task() {
        // Installer build: the Run key is the entry, and the setting is left alone.
        assert_eq!(corrected_launch_at_login(false, true, Some(false)), None);
        // Store build, settings from the installer build say on, the task is off: off.
        assert_eq!(
            corrected_launch_at_login(true, true, Some(false)),
            Some(false)
        );
        // Switched on outside rdNexus (or by policy): on.
        assert_eq!(
            corrected_launch_at_login(true, false, Some(true)),
            Some(true)
        );
        // Agreeing, or a task that cannot be read: nothing changes.
        assert_eq!(corrected_launch_at_login(true, true, Some(true)), None);
        assert_eq!(corrected_launch_at_login(true, true, None), None);
    }

    #[test]
    fn a_test_process_is_not_a_store_package() {
        // Positive control for the detection lives in the packed MSIX (docs/MICROSOFT_STORE.md);
        // here it must say no, or the installer build would stop writing its Run key.
        assert!(!is_store_package());
        assert_eq!(STARTUP_TASK_ID, "rdNexusStartup");
    }
}
