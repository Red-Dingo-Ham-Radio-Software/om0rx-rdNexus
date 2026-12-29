// Pure log → worked-grid reductions for the map's "My coverage (worked)" layer and the
// 3-D globe's coverage points. Kept out of the map components so the grid math is
// unit-testable on its own, with no canvas, WebGL or React in the way.
//
// Both callers previously carried their own copy of this loop. They agreed, which is
// the problem: two identical reductions drift the moment one is touched, and neither
// had a test because reaching them meant standing up a map.
import type { GeoPermissibleObjects } from 'd3-geo'
import { gridToLatLon } from './grid'
import type { LoggedQso } from './types'

/** The unique 4-character Maidenhead squares the operator has worked.
 *
 * A QSO with no grid, or a grid too short to name a square, is SKIPPED rather than
 * guessed at — there is nothing to place on a map, and inventing a square would put a
 * mark on the operator's coverage they never earned. Grids are upper-cased and cut to
 * 4 characters, which is the granularity coverage and VUCC actually work at; a 6-char
 * locator contributes its square, not a second point. */
export function workedGridSet(log: readonly LoggedQso[]): Set<string> {
  const set = new Set<string>()
  for (const q of log) {
    const g = (q.grid ?? '').trim().toUpperCase()
    if (g.length >= 4) set.add(g.slice(0, 4))
  }
  return set
}

/** One square worked on a band, and whether a contact there is confirmed. */
export interface GridCover {
  grid: string
  confirmed: boolean
}

/** The squares worked on `band` (whatever its case in the log), first-seen order. A square is
 *  confirmed once one of its contacts on the band is confirmed as the awards count it
 *  (`awardConfirmed`: LoTW or a paper card, never eQSL alone). */
export function gridCoverage(log: readonly LoggedQso[], band: string): GridCover[] {
  const on = band.trim().toUpperCase()
  const squares = new Map<string, GridCover>()
  for (const q of log) {
    if ((q.band ?? '').trim().toUpperCase() !== on) continue
    const g = (q.grid ?? '').trim().toUpperCase()
    if (g.length < 4) continue
    const grid = g.slice(0, 4)
    const held = squares.get(grid)
    if (held) held.confirmed ||= q.awardConfirmed === true
    else squares.set(grid, { grid, confirmed: q.awardConfirmed === true })
  }
  return [...squares.values()]
}

/** The squares as one shape (each 2° × 1°), so one path draws them all; null when there is none to
 *  draw. A text that names no place is skipped.
 *
 *  ⚠️ THE RINGS RUN CLOCKWISE, north up. d3-geo works on the sphere, where a ring bounds two areas,
 *  and takes the one on its clockwise side: a ring the other way round is the whole globe EXCEPT the
 *  square, and the fill tints the entire map (it did, until this was turned). */
export function gridSquaresShape(grids: Iterable<string>): GeoPermissibleObjects | null {
  const polys: number[][][][] = []
  for (const g of grids) {
    const c = gridToLatLon(g)
    if (!c) continue
    const [w, e, s, n] = [c.lon - 1, c.lon + 1, c.lat - 0.5, c.lat + 0.5]
    polys.push([
      [
        [w, s],
        [w, n],
        [e, n],
        [e, s],
        [w, s],
      ],
    ])
  }
  return polys.length === 0 ? null : ({ type: 'MultiPolygon', coordinates: polys } as unknown as GeoPermissibleObjects)
}
