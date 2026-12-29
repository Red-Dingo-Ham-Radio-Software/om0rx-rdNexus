import { describe, it, expect } from 'vitest'
import { geoArea } from 'd3-geo'
import { gridCoverage, gridSquaresShape, workedGridSet } from './coverage'
import { answerFrom } from './features/logAnswers'
import type { LoggedQso } from './types'

const q = (grid: string | null | undefined): LoggedQso =>
  ({ call: 'W1AW', grid, band: '20m', mode: 'FT8' }) as unknown as LoggedQso

describe('workedGridSet', () => {
  it('reduces a log to its unique 4-character squares', () => {
    const s = workedGridSet([q('EN52'), q('FN31'), q('EN52')])
    expect([...s].sort()).toEqual(['EN52', 'FN31'])
  })

  it('cuts a 6-character locator to its square rather than counting it twice', () => {
    // EN52tk and EN52ab are the same square. A coverage map that drew both would
    // claim two worked squares where the operator has one.
    const s = workedGridSet([q('EN52tk'), q('EN52ab')])
    expect([...s]).toEqual(['EN52'])
  })

  it('upper-cases, so case in the log cannot split one square into two', () => {
    expect([...workedGridSet([q('en52'), q('EN52')])]).toEqual(['EN52'])
  })

  it('skips a QSO with no grid instead of guessing one', () => {
    // The important half: a missing grid must not become a mark on the map. Plenty of
    // logged contacts carry no grid at all, and inventing a square would show the
    // operator coverage they never worked.
    expect(workedGridSet([q(null), q(undefined), q(''), q('   ')]).size).toBe(0)
  })

  it('skips a grid too short to name a square', () => {
    // "EN" is a field, not a square — there is nothing to place.
    expect(workedGridSet([q('EN'), q('E')]).size).toBe(0)
  })

  it('tolerates surrounding whitespace from an imported log', () => {
    expect([...workedGridSet([q('  EN52  ')])]).toEqual(['EN52'])
  })

  it('is empty for an empty log', () => {
    expect(workedGridSet([]).size).toBe(0)
  })
})

// The map's and the globe's coverage layers now ask `LogSource` for the worked squares instead of
// reducing the whole log themselves (SPEC-2 v3 C17b). The answer must be this set — the same
// squares in the same first-seen order, which is the order both layers draw in.
describe('the worked-grids answer the coverage layers read', () => {
  it('is workedGridSet, square for square and in order', () => {
    const log = [q('fn31pr'), q(' EN52 '), q('FN31'), q(null), q('JO3'), q('jo31ab'), q('EN52aa'), q('')]
    const answer = answerFrom(log, { kind: 'workedGrids' }, 1)
    expect(answer).toEqual([...workedGridSet(log)])
    expect(new Set(answer)).toEqual(workedGridSet(log))
    expect(answer, 'the fixture must reach the fold, the trim and the skip').toEqual(['FN31', 'EN52', 'JO31'])
  })
})

describe('gridCoverage: one band, worked and confirmed', () => {
  const on = (band: string, grid: string, over: Partial<LoggedQso> = {}): LoggedQso => ({ ...q(grid), band, ...over })

  it('takes the band alone, whatever its case in the log', () => {
    expect(gridCoverage([on('20m', 'EN52'), on('20M', 'fn31pr'), on('40m', 'JO31')], '20m')).toEqual([
      { grid: 'EN52', confirmed: false },
      { grid: 'FN31', confirmed: false },
    ])
  })

  it('confirms a square by one award-grade confirmation there, whichever contact has it', () => {
    const sure = { confirmed: true, awardConfirmed: true }
    expect(gridCoverage([on('20m', 'EN52'), on('20m', 'EN52ab', sure), on('20m', 'EN52')], '20m')).toEqual([{ grid: 'EN52', confirmed: true }])
    // Confirmed on another band says nothing about this one.
    expect(gridCoverage([on('20m', 'EN52'), on('40m', 'EN52', sure)], '20m')).toEqual([{ grid: 'EN52', confirmed: false }])
  })

  it('does not count an eQSL as a confirmation, as the awards do not', () => {
    expect(gridCoverage([on('20m', 'EN52', { confirmed: true, awardConfirmed: false })], '20m')).toEqual([{ grid: 'EN52', confirmed: false }])
  })
})

describe('gridSquaresShape', () => {
  // The rings ran the other way round once: each was then the whole globe except its square, and one
  // worked square tinted the entire map.
  it('covers the squares themselves, not the globe around them', () => {
    const square = (2 * Math.PI) / 180 * (Math.sin((51 * Math.PI) / 180) - Math.sin((50 * Math.PI) / 180))
    expect(geoArea(gridSquaresShape(['JO40']) as never)).toBeCloseTo(square, 5)
    expect(geoArea(gridSquaresShape(['JO40', 'EN52', 'QF56']) as never)).toBeLessThan(0.002)
  })

  it('skips a text that names no square, and is null with nothing to draw', () => {
    expect(gridSquaresShape(['????'])).toBeNull()
    expect(gridSquaresShape([])).toBeNull()
  })
})
