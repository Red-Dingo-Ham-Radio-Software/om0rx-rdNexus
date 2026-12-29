// @vitest-environment jsdom
//
// THE COVERAGE LAYER ON THE REAL 2-D MAP: every band together as before, and by default; or the band
// the radio is on, its worked and confirmed squares in two fills with a key, following a band change
// and the log. The map is rendered whole over canvases that record every fill (jsdom has no 2-D canvas).
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { LoggedQso } from '../types'

vi.mock('../api', () => ({
  getAurora: vi.fn(async () => null),
  getDeclination: vi.fn(async () => null),
  getPca: vi.fn(async () => null),
  getSatellites: vi.fn(async () => null),
  getLogStats: vi.fn(async () => null),
  getOtaMapSpots: vi.fn(async () => []),
  getPotaActivator: vi.fn(async () => ({ calls: [], parks: [] })),
  askLog: vi.fn(),
}))

import { askLog } from '../api'
import { answerFrom, type LogQuestion } from '../features/logAnswers'
import { loadIntentSetup } from '../features/intentMapSettings'
import { COVER_ALL, COVER_CONFIRMED, COVER_CONFIRMED_EDGE, COVER_WORKED, MapView } from './MapView'

vi.setConfig({ testTimeout: 15_000 })

let inks: unknown[] = []
let edges: unknown[] = []
function recordingContext(canvas: HTMLCanvasElement) {
  const store: Record<string | symbol, unknown> = { globalAlpha: 1 }
  return new Proxy(store, {
    get: (s, k) => {
      if (k in s) return s[k]
      if (k === 'canvas') return canvas
      return () => {
        if (k === 'fill') inks.push(s.fillStyle)
        if (k === 'stroke') edges.push(s.strokeStyle)
        if (k === 'measureText') return { width: 0 }
        return { addColorStop() {} }
      }
    },
  })
}

const qso = (grid: string, band: string, awardConfirmed = false) =>
  ({ call: 'W1AW', grid, band, mode: 'FT8', confirmed: awardConfirmed, awardConfirmed }) as unknown as LoggedQso
let log: LoggedQso[] = []
const asked = () => vi.mocked(askLog).mock.calls.map(([q]) => q as LogQuestion).filter((q) => q.kind === 'gridCoverage' || q.kind === 'workedGrids')

beforeEach(() => {
  localStorage.clear()
  const table: Record<string, { visible: boolean }> = { coverage: { visible: true } }
  for (const k of ['daynight', 'rings', 'heat', 'openings', 'muf', 'pca', 'flare', 'paths', 'sunMoon']) table[k] = { visible: false }
  localStorage.setItem('nexus.connect.intents', JSON.stringify({ dx: { layers: table } }))
  inks = []
  edges = []
  log = [qso('EN52', '20m'), qso('FN31', '20m', true), qso('JO31', '40m')]
  vi.mocked(askLog).mockImplementation((async (q: LogQuestion) => answerFrom(log, q, 1)) as never)
  ;(globalThis as unknown as { ResizeObserver: unknown }).ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  const ctxs = new WeakMap<HTMLCanvasElement, unknown>()
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(function (this: HTMLCanvasElement) {
    if (!ctxs.has(this)) ctxs.set(this, recordingContext(this))
    return ctxs.get(this) as RenderingContext
  })
  vi.spyOn(document, 'hidden', 'get').mockReturnValue(false)
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(1000)
  vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(800)
})
afterEach(() => {
  cleanup()
  vi.mocked(askLog).mockReset()
  vi.restoreAllMocks()
})

const map = (band: string | null, logTick = 1) => (
  <MapView myGrid="EN52" theme={'dark' as never} stations={[]} prop={null} selectedCall={null} onSelectCall={() => {}}
    needByCall={new Map()} intent="dx" projection="world" band={band} logTick={logTick} />
)
const settle = () => act(async () => {})
const dim = () => screen.getByRole('combobox', { name: 'Coverage dimension' }) as HTMLSelectElement
const key = () => document.querySelector('.map-legend-coverage')?.textContent ?? null
async function open(band: string | null = '20m') {
  const view = render(map(band))
  await settle()
  return view
}
async function thisBand() {
  inks = []
  edges = []
  fireEvent.change(dim(), { target: { value: 'band' } })
  await settle()
  await settle()
}

describe('My coverage on the 2-D map', () => {
  it('still opens on every band together, in the one colour it had, with no key', async () => {
    await open()
    await settle()
    expect(dim().value).toBe('grids')
    expect(asked()).toEqual([{ kind: 'workedGrids' }])
    expect(inks).toContain(COVER_ALL)
    expect(inks).not.toContain(COVER_CONFIRMED)
    expect(key()).toBeNull()
  })

  it('fills this band’s worked and confirmed squares apart, outlines the confirmed ones, and says which is which', async () => {
    await open()
    await thisBand()
    expect(asked().slice(-1)[0]).toEqual({ kind: 'gridCoverage', band: '20m' })
    expect(inks).toContain(COVER_WORKED)
    expect(inks).toContain(COVER_CONFIRMED)
    expect(edges).toContain(COVER_CONFIRMED_EDGE)
    expect(key()).toBe('20mgrid workedgrid confirmed')
  })

  it('follows the radio to another band, and never shows the old band’s squares there', async () => {
    const view = await open()
    await thisBand()
    inks = []
    view.rerender(map('40m'))
    await settle()
    await settle()
    expect(asked().slice(-1)[0]).toEqual({ kind: 'gridCoverage', band: '40m' })
    expect(inks).toContain(COVER_WORKED)
    expect(inks).not.toContain(COVER_CONFIRMED) // 40 m has no confirmed square
    expect(key()).toMatch(/^40m/)
  })

  it('asks again after a contact is logged or confirmed', async () => {
    log = [qso('EN52', '20m')]
    const view = await open()
    await thisBand()
    expect(inks).not.toContain(COVER_CONFIRMED)
    log = [qso('EN52', '20m', true)]
    view.rerender(map('20m', 2))
    await settle()
    await settle()
    expect(inks).toContain(COVER_CONFIRMED)
  })

  it('is remembered for the intent, and a store with an unknown choice opens as before', async () => {
    await open()
    await thisBand()
    expect(loadIntentSetup('dx')?.coverage).toBe('band')
    cleanup()
    await open()
    expect(dim().value).toBe('band')
    cleanup()
    const stored = JSON.parse(localStorage.getItem('nexus.connect.intents')!)
    stored.dx.coverage = 'counties'
    localStorage.setItem('nexus.connect.intents', JSON.stringify(stored))
    await open()
    expect(dim().value).toBe('grids')
  })

  it('asks nothing and fills nothing with no band to follow', async () => {
    await open(null)
    await thisBand()
    expect(asked().some((q) => q.kind === 'gridCoverage')).toBe(false)
    expect(inks).not.toContain(COVER_WORKED)
    expect(key()).toBeNull()
  })
})
