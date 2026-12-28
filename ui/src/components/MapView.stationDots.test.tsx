// @vitest-environment jsdom
//
// THE HEARD-YOU PATHS AND THE STATION DOTS ON THE REAL MAP. The 2-D map is rendered whole over canvases
// that record every stroke and dot with its width, ink and alpha (jsdom has no 2-D canvas).
//   1. a heard-you path is drawn wider and more opaque than a heard-by-you one, and its line reads on the
//      light map's grounds against the casing it is laid on;
//   2. Station dots: Normal is the size the map always drew; Small and Smallest shrink the received
//      stations' dots, keep their order, and leave names alone; the choice is this window's record.
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { PropagationSnapshot, Station } from '../types'

vi.mock('../api', () => ({
  getAurora: vi.fn(async () => null),
  getDeclination: vi.fn(async () => null),
  getPca: vi.fn(async () => null),
  getSatellites: vi.fn(async () => null),
  getLogStats: vi.fn(async () => null),
  getOtaMapSpots: vi.fn(async () => []),
  getPotaActivator: vi.fn(async () => ({ calls: [], parks: [] })),
}))

import { GETTING_OUT, MARKER_HALO, MapView, PATH_RX, PATH_RX_LINE, PATH_TX_LINE, markerScaleFor } from './MapView'
import { contrast, parseHex, type Rgb } from '../cssCascade'
import { STANDARD_MAP } from '../features/skins'
import { DARK_MAP } from '../features/mapStyle'
import { STATION_DOTS, loadStationDots, saveStationDots, stationDotsOf } from '../features/stationDots'

vi.setConfig({ testTimeout: 15_000 })

class RO {
  observe() {}
  unobserve() {}
  disconnect() {}
}
type Line = { ink: unknown; width: number; alpha: number; dash: string }
let lines: Line[] = []
let dots: Array<{ ink: unknown; r: number }> = []
let fonts: string[] = []
function recordingContext(canvas: HTMLCanvasElement) {
  const store: Record<string | symbol, unknown> = { globalAlpha: 1 }
  let dash = '[]'
  let r = 0
  return new Proxy(store, {
    get: (s, k) => {
      if (k in s) return s[k]
      if (k === 'canvas') return canvas
      return (...a: unknown[]) => {
        if (k === 'setLineDash') dash = JSON.stringify(a[0])
        if (k === 'beginPath') r = 0
        if (k === 'arc') r = a[2] as number
        if (k === 'stroke') lines.push({ ink: s.strokeStyle, width: s.lineWidth as number, alpha: s.globalAlpha as number, dash })
        if (k === 'fill' && r > 0) dots.push({ ink: s.fillStyle, r })
        if (k === 'fillText') fonts.push(String(s.font))
        if (k === 'measureText') return { width: 0 }
        return { addColorStop() {} }
      }
    },
  })
}

const W = 1000
const H = 800
const ms = markerScaleFor(W, H)
beforeEach(() => {
  localStorage.clear()
  saveStationDots('normal')
  localStorage.clear()
  const table: Record<string, { visible: boolean }> = {}
  for (const k of ['daynight', 'rings', 'heat', 'openings', 'muf', 'pca', 'flare', 'paths', 'sunMoon']) table[k] = { visible: false }
  for (const k of ['txPaths', 'rxPaths', 'liveSpots', 'stations']) table[k] = { visible: true }
  localStorage.setItem('nexus.connect.intents', JSON.stringify({ dx: { layers: table } }))
  lines = []
  dots = []
  fonts = []
  ;(globalThis as unknown as { ResizeObserver: unknown }).ResizeObserver = RO
  const ctxs = new WeakMap<HTMLCanvasElement, unknown>()
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(function (this: HTMLCanvasElement) {
    if (!ctxs.has(this)) ctxs.set(this, recordingContext(this))
    return ctxs.get(this) as RenderingContext
  })
  vi.spyOn(document, 'hidden', 'get').mockReturnValue(false)
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(W)
  vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(H)
  for (const [k, v] of [['--snr-strong', '#101010'], ['--snr-marginal', '#202020'], ['--snr-weak', '#303030']])
    document.documentElement.style.setProperty(k, v)
})
afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  for (const k of ['--snr-strong', '--snr-marginal', '--snr-weak']) document.documentElement.style.removeProperty(k)
})

const station = (call: string, grid: string, snr: number): Station =>
  ({ call, grid, snr, lastHeardSlot: 1, heardCount: 2, presence: 'active', worked: false }) as unknown as Station
const STRONG = '#101010'
const MARGINAL = '#202020'
const WEAK = '#303030'
const stations = [station('K1AB', 'FN42', -5), station('W6XY', 'CM87', -18), station('N4ZZ', 'EM73', -26)]
// 40 m for the others: 20 m's own colour is the heard-me green.
const spot = (call: string, lat: number, lon: number, heardMe: boolean) =>
  ({ call, lat, lon, band: heardMe ? '20m' : '40m', heardMe, ageSecs: 60, time: 0, approx: false }) as const
const prop = {
  spots: [spot('W9HRD', 41.88, -87.63, true), spot('K0FAR', 39.7, -105, false)],
  openings: [],
  dxpeditions: { workableNow: [] },
  insights: [],
} as unknown as PropagationSnapshot

async function open() {
  await act(async () => {
    render(
      <MapView myGrid="EN52" theme={'dark' as never} stations={stations} prop={prop} selectedCall={null}
        onSelectCall={() => {}} needByCall={new Map()} intent="dx" projection="world" />,
    )
  })
  await act(async () => {})
}
const pick = () => screen.getByRole('combobox', { name: 'Station dots' }) as HTMLSelectElement
const sizeOf = (ink: string) => dots.filter((d) => d.ink === ink).pop()!.r
async function choose(v: string) {
  dots = []
  await act(async () => {
    fireEvent.change(pick(), { target: { value: v } })
  })
}

describe('the heard-you paths stand out', () => {
  it('are drawn wider and more opaque than the heard-by-you paths, over a darker casing', async () => {
    await open()
    const at = lines.findIndex((l) => l.ink === GETTING_OUT && l.dash === '[5,4]')
    const rx = lines.findIndex((l) => l.ink === PATH_RX && l.dash === '[1,3]')
    expect(at).toBeGreaterThan(0)
    expect(rx).toBeGreaterThan(0)
    expect(lines[at].width).toBeGreaterThan(1.5 * lines[rx].width)
    expect(lines[at].alpha).toBeCloseTo(0.9) // the layer's own opacity, not dimmed again
    const casing = lines[at - 1]
    expect(casing).toMatchObject({ ink: MARKER_HALO, dash: '[5,4]' })
    expect(casing.width).toBeGreaterThanOrEqual(lines[at].width + 2) // a pixel to spare on each side
    // The quiet set is unchanged.
    expect(lines[rx].width).toBe(1.1)
    expect(lines[rx - 1].width).toBe(2.6)
  })

  const hex = (c: string) => parseHex(c)!
  const over = (bg: Rgb, ink: Rgb, a: number): Rgb => bg.map((v, i) => v * (1 - a) + ink[i] * a) as unknown as Rgb
  /** A path on `ground`: the casing laid on it, and the line laid on the casing, as drawPaths inks them. */
  const read = (ground: string, line: { alpha: number; casingAlpha: number }) => {
    const layer = 0.9
    const casing = over(hex(ground), [2, 7, 12] as unknown as Rgb, 0.9 * layer * line.casingAlpha)
    return contrast(over(casing, hex(GETTING_OUT), layer * line.alpha), casing)
  }
  it('read at 3:1 or better against their casing on every ground of both maps', () => {
    const faults: string[] = []
    for (const [name, map] of [['Atlas', STANDARD_MAP], ['Dark', DARK_MAP]] as const)
      for (const token of ['--map-land', '--map-land-globe', '--map-ocean', '--map-ocean-lit'] as const) {
        const now = read(map[token], PATH_TX_LINE)
        if (now < 3) faults.push(`${name} ${token} ${now.toFixed(2)}`)
        expect(now, `${name} ${token} better than before`).toBeGreaterThan(read(map[token], { alpha: 0.75, casingAlpha: 0.45 }))
      }
    expect(faults).toEqual([])
  })
  it('NEGATIVE CONTROL — with the lighter ink they had (still the heard-by-you one) they did not', () => {
    expect(read(STANDARD_MAP['--map-land'], PATH_RX_LINE)).toBeLessThan(3)
  })
})

describe('Station dots', () => {
  it('Normal is the default and draws the sizes the map always had', async () => {
    await open()
    expect(pick().value).toBe('normal')
    expect(sizeOf(STRONG)).toBeCloseTo(5 * ms)
    expect(sizeOf(MARGINAL)).toBeCloseTo(4 * ms)
    expect(sizeOf(WEAK)).toBeCloseTo(3 * ms)
    expect(sizeOf(GETTING_OUT)).toBeCloseTo(3.5 * ms)
  })

  it.each([['small', 0.7], ['smallest', 0.5]] as const)('%s draws every received station at that share, in the same order', async (size, k) => {
    await open()
    await choose(size)
    expect(sizeOf(STRONG)).toBeCloseTo(5 * k * ms)
    expect(sizeOf(MARGINAL)).toBeCloseTo(4 * k * ms)
    expect(sizeOf(WEAK)).toBeCloseTo(3 * k * ms)
    expect(sizeOf(GETTING_OUT)).toBeCloseTo(3.5 * k * ms)
    expect(localStorage.getItem('nexus.map.stationDots')).toBe(size)
  })

  it('is remembered, and Normal brings the old sizes back', async () => {
    localStorage.setItem('nexus.map.stationDots', 'smallest')
    await open()
    expect(pick().value).toBe('smallest')
    await choose('normal')
    expect(sizeOf(STRONG)).toBeCloseTo(5 * ms)
  })

  it('anything unreadable in the store is Normal', () => {
    for (const v of [undefined, null, '', 'tiny', 'SMALL', 0.5]) expect(stationDotsOf(v)).toBe('normal')
    expect(STATION_DOTS.map(stationDotsOf)).toEqual([...STATION_DOTS])
    localStorage.setItem('nexus.map.stationDots', '{"size":"small"}')
    expect(loadStationDots()).toBe('normal')
  })

  it('a pop-out starts on the main window’s size and keeps its own after', () => {
    saveStationDots('small')
    window.history.replaceState({}, '', '/?panel=connect&instance=w2')
    expect(loadStationDots()).toBe('small')
    saveStationDots('smallest')
    window.history.replaceState({}, '', '/')
    expect(loadStationDots()).toBe('small')
  })
})
