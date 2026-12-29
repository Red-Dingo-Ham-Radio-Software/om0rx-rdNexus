// THE LOGGED-CONTACT SOUND (Settings ▸ Digital ▸ Digital (FT8/FT4) ▸ Logging Behavior, `qsoLoggedSound`, off by default), from
// whichever screen is showing: mounted once by App, in the main window. The engine counts each contact
// the operator made once it is IN the log (`AppSnapshot.contactTick`: the log form, the FT auto-log, a
// contest's entry line and sequencer), and never a refused duplicate, an import, a sync, an edit or a
// contact another program logged; this plays the sound when that count rises. So the contact is logged
// before anything here runs, and no sound file, missing or slow, can hold logging up.
//
// The first count read is only learned, and so is a lower one (the engine started again). Contacts that
// land within one read of the snapshot sound once.
//
// Renders nothing, and transmits nothing: the sound plays in Rust, refused on a TX audio device.
import { useEffect, useRef } from 'react'
import { playJs8Sound, QSO_LOGGED_SOUND } from '../features/js8Sounds'

export function QsoLoggedSound({
  tick,
  on,
  file,
}: {
  /** The snapshot's `contactTick`; undefined until one is read, or from an older station. */
  tick: number | undefined
  /** Settings `qsoLoggedSound`. */
  on: boolean
  /** Its WAV file (Settings `js8SoundFiles.qsoLogged`); none plays the built-in tone. */
  file: string | undefined
}): null {
  const seen = useRef<number | null>(null)
  // The setting as it is when a contact lands: switching it on never sounds by itself.
  const now = useRef({ on, file })
  now.current = { on, file }
  useEffect(() => {
    if (tick == null) return
    const before = seen.current
    seen.current = tick
    if (before === null || tick <= before || !now.current.on) return
    void playJs8Sound(QSO_LOGGED_SOUND, now.current.file)
  }, [tick])
  return null
}
