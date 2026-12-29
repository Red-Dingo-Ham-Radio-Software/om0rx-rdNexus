// Settings ▸ Digital ▸ Digital (FT8/FT4) ▸ Logging Behavior: a sound when a contact is logged (`qsoLoggedSound`), off by
// default. The switch, Test, and the WAV file it plays or its built-in tone; and, while it is on, the
// output, which it shares with the JS8 sounds. What plays it is QsoLoggedSound.
import { useEffect, useState, type ReactNode } from 'react'
import { notifySoundOutput, type Js8SoundRoute } from '../api'
import { js8SoundFileName, playJs8Sound, QSO_LOGGED_SOUND } from '../features/js8Sounds'
import { t } from '../i18n'
import type { Settings } from '../types'
import { formSoundRoute, SoundOutputPicker } from './SoundOutputPicker'

/** The output the sound really plays on now, named: "system default" does not say that it is the radio's
 *  sound card. Asked again when the choice changes and when the window comes back to the front, which
 *  is when the computer's default can have moved. */
function OutputNow({ route, outputLabel }: { route: Js8SoundRoute; outputLabel: (device: string) => string }) {
  const [now, setNow] = useState<{ device: string | null; refused: string | null } | null>(null)
  const key = JSON.stringify(route)
  useEffect(() => {
    let live = true
    const ask = () =>
      void notifySoundOutput(JSON.parse(key) as Js8SoundRoute)
        .then((o) => live && setNow(o))
        .catch(() => live && setNow(null))
    ask()
    window.addEventListener('focus', ask)
    return () => {
      live = false
      window.removeEventListener('focus', ask)
    }
  }, [key])
  const device = now?.device ? outputLabel(now.device) : null
  return (
    <div className="settings-field qso-sound-output">
      {now && (
        <span className="settings-hint" role="status">
          {device === null
            ? t('settings.digital.qsoSound.output.none')
            : now.refused
              ? t('settings.digital.qsoSound.output.refused', { device })
              : t('settings.digital.qsoSound.output.now', { device })}
        </span>
      )}
      <span className="settings-hint">{t('settings.digital.qsoSound.output.hint')}</span>
    </div>
  )
}

type StationKey = 'js8SoundFiles' | 'js8SoundDevice'

export function QsoLoggedSoundSettings({
  form,
  setOn,
  pickSoundFile,
  setSoundFile,
  outputs,
  outputLabel,
  setSoundDevice,
  locked,
  setAtStation,
}: {
  form: Settings
  setOn: (on: boolean) => void
  /** The OS file picker for the WAV file (null when cancelled). */
  pickSoundFile: () => Promise<string | null>
  /** The file as it should be; null is the built-in tone. */
  setSoundFile: (event: typeof QSO_LOGGED_SOUND, path: string | null) => void
  outputs: readonly string[]
  outputLabel: (device: string) => string
  setSoundDevice: (device: string) => void
  /** From a computer driving the station: the file and the output are set at the station only. */
  locked: (key: StationKey) => boolean
  setAtStation: (key: StationKey) => ReactNode
}) {
  const on = form.qsoLoggedSound === true
  const file = form.js8SoundFiles?.[QSO_LOGGED_SOUND] || null
  const filesHere = !locked('js8SoundFiles')
  const label = t('settings.digital.qsoSound.label')
  // From afar the output is the station's: Test plays the tone where the station is heard.
  const route = locked('js8SoundDevice') ? undefined : formSoundRoute(form)
  return (
    <>
      <div className="settings-field js8-sound">
        <label className="settings-toggle">
          <span className="settings-label">{label}</span>
          <button type="button" role="switch" aria-checked={on} className={`toggle${on ? ' on' : ''}`} onClick={() => setOn(!on)}>
            <span className="toggle-knob" />
          </button>
        </label>
        <button
          type="button"
          className="settings-refresh js8-sound-test"
          onClick={() => void playJs8Sound(QSO_LOGGED_SOUND, file, true, route)}
          aria-label={t('settings.js8.sound.test.aria', { event: label })}
          title={t('settings.js8.sound.test.title')}
        >
          {t('settings.js8.sound.test.label')}
        </button>
        <span className="js8-sound-file">
          <span className="js8-sound-file-name" title={file ?? undefined}>
            {file ? js8SoundFileName(file) : t('settings.js8.sound.file.builtIn')}
          </span>
          {filesHere && (
            <button
              type="button"
              className="settings-refresh"
              data-setting="js8SoundFiles"
              onClick={() =>
                void pickSoundFile().then((path) => {
                  if (path) setSoundFile(QSO_LOGGED_SOUND, path)
                })
              }
              aria-label={t('settings.js8.sound.file.choose.aria', { event: label })}
              title={t('settings.js8.sound.file.choose.title')}
            >
              {t('settings.js8.sound.file.choose.label')}
            </button>
          )}
          {filesHere && file && (
            <button
              type="button"
              className="settings-refresh"
              data-setting="js8SoundFiles"
              onClick={() => setSoundFile(QSO_LOGGED_SOUND, null)}
              aria-label={t('settings.js8.sound.file.reset.aria', { event: label })}
            >
              {t('settings.js8.sound.file.reset.label')}
            </button>
          )}
        </span>
        <span className="settings-hint">{t('settings.digital.qsoSound.hint')}</span>
        {!filesHere && <span className="settings-hint">{t('settings.js8.sounds.thisComputer')}</span>}
      </div>
      {on && (
        <SoundOutputPicker
          form={form}
          outputs={outputs}
          outputLabel={outputLabel}
          onChange={setSoundDevice}
          disabled={locked('js8SoundDevice')}
          note={setAtStation('js8SoundDevice')}
        />
      )}
      {on && route && <OutputNow route={route} outputLabel={outputLabel} />}
    </>
  )
}
