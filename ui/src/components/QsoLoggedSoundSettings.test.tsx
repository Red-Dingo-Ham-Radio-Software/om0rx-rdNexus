// @vitest-environment jsdom
//
// Settings ▸ Digital ▸ Digital (FT8/FT4) ▸ Logging Behavior's sound for a logged contact: off for a form from before it,
// Test, the WAV file chosen and put back to the built-in tone, and the output, never the radio's.
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { QsoLoggedSoundSettings } from './QsoLoggedSoundSettings'
import type { Settings } from '../types'
import * as api from '../api'

vi.mock('../api', () => ({
  playJs8SoundHere: vi.fn(async () => ({ fileRefused: null })),
  notifySoundOutput: vi.fn(async () => ({ device: 'Speakers', refused: null })),
}))
vi.mock('../toast', () => ({ pushToast: vi.fn() }))
afterEach(() => {
  cleanup()
  vi.clearAllMocks()
})

const NAME = 'Sound when a contact is logged'
const mount = (form: Partial<Settings>, picked: string | null = null, afar = false) => {
  const calls = { setOn: vi.fn(), setSoundFile: vi.fn(), setSoundDevice: vi.fn(), pickSoundFile: vi.fn(async () => picked) }
  render(
    <QsoLoggedSoundSettings
      form={form as Settings}
      outputs={['Speakers', 'USB Audio CODEC']}
      outputLabel={(d) => d}
      locked={() => afar}
      setAtStation={() => (afar ? <span>Set at the station</span> : null)}
      {...calls}
    />,
  )
  return calls
}

describe('the logged-contact sound in Settings', () => {
  it('is off for a form from before it, with the built-in tone and no output shown', () => {
    const { setOn } = mount({})
    const sw = screen.getByRole('switch', { name: NAME })
    expect(sw.getAttribute('aria-checked')).toBe('false')
    expect(screen.getByText('Built-in tone')).toBeTruthy()
    expect(screen.queryByRole('combobox')).toBeNull()
    expect(screen.queryByRole('button', { name: `Play the built-in tone for ${NAME}` })).toBeNull()
    fireEvent.click(sw)
    expect(setOn).toHaveBeenCalledWith(true)
  })

  it('switches off again: no sound', () => {
    const { setOn } = mount({ qsoLoggedSound: true })
    fireEvent.click(screen.getByRole('switch', { name: NAME }))
    expect(setOn).toHaveBeenCalledWith(false)
  })

  it('chooses a WAV file, keeps what there was when the picker is cancelled, and goes back to the tone', async () => {
    const choose = { name: `Choose a WAV file for ${NAME}` }
    const chosen = mount({}, '/home/op/logged.wav')
    fireEvent.click(screen.getByRole('button', choose))
    await waitFor(() => expect(chosen.setSoundFile).toHaveBeenCalledWith('qsoLogged', '/home/op/logged.wav'))
    cleanup()
    const cancelled = mount({ js8SoundFiles: { qsoLogged: '/home/op/logged.wav', cq: '/home/op/cq.wav' } })
    expect(screen.getByText('logged.wav')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', choose))
    await waitFor(() => expect(cancelled.pickSoundFile).toHaveBeenCalled())
    await new Promise((done) => setTimeout(done, 0))
    expect(cancelled.setSoundFile).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', { name: `Play the built-in tone for ${NAME}` }))
    expect(cancelled.setSoundFile).toHaveBeenCalledWith('qsoLogged', null)
  })

  it('tests the file and the output as the form holds them, with every TX audio device to refuse', () => {
    mount({
      js8SoundFiles: { qsoLogged: '/home/op/logged.wav' },
      js8SoundDevice: 'Speakers',
      audioOut: 'USB Audio CODEC',
      radios: [{ audioOut: 'Second CODEC' }],
    } as unknown as Partial<Settings>)
    fireEvent.click(screen.getByRole('button', { name: `Test the sound for ${NAME}` }))
    expect(api.playJs8SoundHere).toHaveBeenCalledWith('qsoLogged', '/home/op/logged.wav', {
      device: 'Speakers',
      txDevices: ['USB Audio CODEC', 'Second CODEC'],
    })
  })

  it('offers the output while on, the radio’s TX audio device named and not choosable', () => {
    const { setSoundDevice } = mount({ qsoLoggedSound: true, audioOut: 'USB Audio CODEC' })
    const options = screen.getAllByRole('option') as HTMLOptionElement[]
    expect(options.map((o) => [o.value, o.disabled])).toEqual([
      ['', false],
      ['Speakers', false],
      ['USB Audio CODEC', true],
    ])
    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'Speakers' } })
    expect(setSoundDevice).toHaveBeenCalledWith('Speakers')
  })

  it('names the output really used, the default’s own name included, and says not to choose the radio’s', async () => {
    mount({ qsoLoggedSound: true, audioOut: 'USB Audio CODEC' })
    expect(await screen.findByText('Plays on now: Speakers')).toBeTruthy()
    expect(api.notifySoundOutput).toHaveBeenCalledWith({ device: '', txDevices: ['USB Audio CODEC'] })
    expect(screen.getByText(/not the radio’s sound card/)).toBeTruthy()
  })

  it('says nothing would play where the output is the radio’s, or is not there', async () => {
    vi.mocked(api.notifySoundOutput).mockResolvedValueOnce({ device: 'USB Audio CODEC', refused: 'txDefault' })
    mount({ qsoLoggedSound: true })
    expect(await screen.findByText(/^Nothing would play now: USB Audio CODEC is your radio/)).toBeTruthy()
    cleanup()
    vi.mocked(api.notifySoundOutput).mockResolvedValueOnce({ device: null, refused: 'noDevice' })
    mount({ qsoLoggedSound: true })
    expect(await screen.findByText(/this computer has no such sound output/)).toBeTruthy()
  })

  it('asks again when the window comes back to the front, and names nothing while the sound is off', async () => {
    mount({ qsoLoggedSound: true })
    await screen.findByText('Plays on now: Speakers')
    vi.mocked(api.notifySoundOutput).mockResolvedValueOnce({ device: 'USB Audio CODEC', refused: null })
    fireEvent.focus(window)
    expect(await screen.findByText('Plays on now: USB Audio CODEC')).toBeTruthy()
    cleanup()
    vi.mocked(api.notifySoundOutput).mockClear()
    mount({})
    expect(api.notifySoundOutput).not.toHaveBeenCalled()
  })

  it('from a computer driving the station, chooses no file, leaves the output alone and tests the tone there', () => {
    mount({ qsoLoggedSound: true, js8SoundDevice: 'Speakers' }, null, true)
    expect(screen.queryByRole('button', { name: `Choose a WAV file for ${NAME}` })).toBeNull()
    expect((screen.getByRole('combobox') as HTMLSelectElement).disabled).toBe(true)
    expect(api.notifySoundOutput).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', { name: `Test the sound for ${NAME}` }))
    expect(api.playJs8SoundHere).toHaveBeenCalledWith('qsoLogged', null)
  })
})
