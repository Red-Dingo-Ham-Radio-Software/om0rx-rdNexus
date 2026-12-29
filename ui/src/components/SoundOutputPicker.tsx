// The output the notification sounds play on (Settings `js8SoundDevice`): one setting, shown with the
// JS8 sounds and with the logged-contact sound. The radio's TX audio devices are listed but not
// choosable: a sound there could key a rig on VOX. That is a convenience only; what holds the line is
// the check at every play (`tempo_audio::notify_sound`).
import type { ReactNode } from 'react'
import type { Js8SoundRoute } from '../api'
import { t } from '../i18n'
import type { Settings } from '../types'

/** Where Test plays before Save: the output the form holds, refused in Rust against the form's TX audio
 *  devices as well as the saved ones. */
export function formSoundRoute(form: Settings): Js8SoundRoute {
  return { device: form.js8SoundDevice ?? '', txDevices: [form.audioOut ?? '', ...(form.radios ?? []).map((r) => r.audioOut ?? '')] }
}

export function SoundOutputPicker({
  form,
  outputs,
  outputLabel,
  onChange,
  disabled,
  note,
}: {
  form: Settings
  /** This computer's output devices, by name. */
  outputs: readonly string[]
  /** An output's name as the other device pickers show it. */
  outputLabel: (device: string) => string
  /** The output as it should be ('' = the system default). */
  onChange: (device: string) => void
  /** Set at the station only, from a computer driving it. */
  disabled?: boolean
  /** Shown under the picker, before its hint ("Set at the station"). */
  note?: ReactNode
}) {
  const device = form.js8SoundDevice ?? ''
  const txDevices = new Set(
    [form.audioOut, ...(form.radios ?? []).map((r) => r.audioOut)].filter((d): d is string => !!d?.trim()).map((d) => d.trim().toLowerCase()),
  )
  const isTx = (d: string) => txDevices.has(d.trim().toLowerCase())
  const deviceOptions = device && !outputs.includes(device) ? [device, ...outputs] : [...outputs]
  return (
    <label className="settings-field">
      <span className="settings-label">{t('settings.js8.sound.device.label')}</span>
      <select
        className="settings-input js8-sound-device"
        aria-label={t('settings.js8.sound.device.label')}
        disabled={disabled}
        data-setting="js8SoundDevice"
        value={device}
        onChange={(e) => onChange(e.target.value)}
      >
        <option value="">{t('settings.audio.device.systemDefault')}</option>
        {deviceOptions.map((d) => (
          <option key={d} value={d} disabled={isTx(d) && d !== device}>
            {isTx(d) ? t('settings.js8.sound.device.tx', { device: outputLabel(d) }) : outputLabel(d)}
          </option>
        ))}
      </select>
      {note}
      <span className="settings-hint">{t('settings.js8.sound.device.hint')}</span>
    </label>
  )
}
