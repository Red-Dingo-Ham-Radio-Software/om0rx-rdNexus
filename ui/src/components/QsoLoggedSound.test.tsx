// @vitest-environment jsdom
//
// THE LOGGED-CONTACT SOUND: one sound when the station's count of contacts made rises, none for the
// count first read, a restart or a snapshot that says nothing new, and none while it is off. The
// station decides what counts (engine.rs `contact_tick_*`); this holds the window's half and the
// notice when it cannot play. App's wiring is App.qsoLoggedSound.test.ts's.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, waitFor } from '@testing-library/react'
import { QsoLoggedSound } from './QsoLoggedSound'
import { __resetJs8SoundsForTest, JS8_SOUND_EVENTS } from '../features/js8Sounds'
import { pushToast } from '../toast'
import * as api from '../api'

vi.mock('../toast', () => ({ pushToast: vi.fn() }))
vi.mock('../api', () => ({ playJs8SoundHere: vi.fn(async () => ({ fileRefused: null })) }))
const play = vi.mocked(api.playJs8SoundHere)

beforeEach(() => {
  __resetJs8SoundsForTest()
  vi.clearAllMocks()
  play.mockImplementation(async () => ({ fileRefused: null }))
})
afterEach(cleanup)

type Props = { tick?: number; on?: boolean; file?: string }
const mount = (first: Props) => {
  const el = (p: Props) => <QsoLoggedSound tick={p.tick} on={p.on ?? true} file={p.file} />
  const view = render(el(first))
  return (p: Props) => view.rerender(el(p))
}

describe('the logged-contact sound', () => {
  it('plays once for each contact logged, and not for the count it starts from', () => {
    const next = mount({ tick: undefined })
    next({ tick: 7 })
    expect(play, 'what was logged before the window looked').not.toHaveBeenCalled()
    next({ tick: 8 })
    expect(play.mock.calls).toEqual([['qsoLogged', null]])
    next({ tick: 8 })
    expect(play, 'a snapshot with nothing new').toHaveBeenCalledTimes(1)
    next({ tick: 9 })
    expect(play).toHaveBeenCalledTimes(2)
  })

  it('plays the WAV file chosen for it', () => {
    const file = '/home/op/sounds/logged.wav'
    const next = mount({ tick: 1, file })
    next({ tick: 2, file })
    expect(play.mock.calls).toEqual([['qsoLogged', file]])
  })

  it('is silent while off, and switching it on does not sound for a contact already logged', () => {
    const next = mount({ tick: 1, on: false })
    next({ tick: 2, on: false })
    next({ tick: 2, on: true })
    expect(play).not.toHaveBeenCalled()
    next({ tick: 3, on: true })
    expect(play, 'control: the next contact').toHaveBeenCalledTimes(1)
  })

  it('takes a lower count as the station started again, and an older station’s none as nothing', () => {
    const next = mount({ tick: 5 })
    next({ tick: 0 })
    next({ tick: undefined })
    expect(play).not.toHaveBeenCalled()
    next({ tick: 1 })
    expect(play).toHaveBeenCalledTimes(1)
  })

  it('names an output that is the radio’s in its own words, once', async () => {
    play.mockImplementation(async () => Promise.reject('txDevice'))
    const next = mount({ tick: 1 })
    next({ tick: 2 })
    await waitFor(() => expect(pushToast).toHaveBeenCalledTimes(1))
    const said = String(vi.mocked(pushToast).mock.calls[0][0])
    expect(said).toContain('logged-contact sound')
    expect(said).toContain('VOX')
    expect(said).toContain('Logging Behavior')
    expect(said).not.toContain('JS8')
    next({ tick: 3 })
    await waitFor(() => expect(play).toHaveBeenCalledTimes(2))
    await new Promise((done) => setTimeout(done, 0))
    expect(pushToast).toHaveBeenCalledTimes(1)
  })

  it('names a file that is gone; the tone played in its place', async () => {
    play.mockImplementation(async () => ({ fileRefused: 'missing' }))
    const file = 'C:\\Sounds\\logged.wav'
    const next = mount({ tick: 1, file })
    next({ tick: 2, file })
    await waitFor(() => expect(pushToast).toHaveBeenCalledTimes(1))
    expect(String(vi.mocked(pushToast).mock.calls[0][0])).toContain('logged.wav')
  })

  it('is no JS8 row', () => {
    expect(JS8_SOUND_EVENTS as readonly string[]).not.toContain('qsoLogged')
  })
})
