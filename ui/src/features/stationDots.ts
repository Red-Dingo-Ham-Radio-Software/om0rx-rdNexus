// THE STATION DOT SIZE (Map layers ▸ Station dots): how large the 2-D maps draw the stations this
// station receives — the "My decodes" dots and the live spots. On a busy band the normal dots cover
// one another and the map under them; Small and Smallest leave more of both to see.
//
// Only the DOT and the rings around it shrink. The callsign labels keep their size, and so does the
// click target (MapView's `hitR`): a smaller dot must not be harder to click. The order of the sizes
// is kept too, because a decoded station's size is its signal strength and a needed one is larger.
//
// Normal is what every map drew before this choice existed, and what anything unreadable reads as.
//
// Stored per window like the map style (`nexus.map.style`): one record, shared by every 2-D map in the
// window, and a pop-out starts on the main window's choice. The 3-D globe has no such choice: its
// spots are drawn by the globe itself.
import { useCallback, useSyncExternalStore } from 'react'
import { surfaceGet, surfaceSet } from './windowScope'

export const STATION_DOTS = ['normal', 'small', 'smallest'] as const
export type StationDots = (typeof STATION_DOTS)[number]

/** What each size multiplies a dot's radius by. Normal is exactly 1: nothing changes until chosen. */
export const STATION_DOT_SCALE: Readonly<Record<StationDots, number>> = { normal: 1, small: 0.7, smallest: 0.5 }

/** A stored value as a size; Normal for anything else (a store from another build included). */
export function stationDotsOf(v: unknown): StationDots {
  return STATION_DOTS.find((d) => d === v) ?? 'normal'
}

const DOTS_KEY = 'nexus.map.stationDots'
const DOTS_EVENT = 'nexus-map-station-dots'

/** The choice this session made when storage would not keep it, as features/mapStyle does. */
let unstored: StationDots | undefined

/** This window's size, clamped on load. */
export function loadStationDots(): StationDots {
  return unstored ?? stationDotsOf(surfaceGet(DOTS_KEY))
}

/** Store this window's size and tell this window's other maps. */
export function saveStationDots(size: StationDots): void {
  surfaceSet(DOTS_KEY, size)
  unstored = surfaceGet(DOTS_KEY) === size ? undefined : size
  window.dispatchEvent(new Event(DOTS_EVENT))
}

const subscribe = (onChange: () => void) => {
  window.addEventListener(DOTS_EVENT, onChange)
  window.addEventListener('storage', onChange)
  return () => {
    window.removeEventListener(DOTS_EVENT, onChange)
    window.removeEventListener('storage', onChange)
  }
}

/** [this window's size, its setter]. */
export function useStationDots(): [StationDots, (size: StationDots) => void] {
  const size = useSyncExternalStore(subscribe, loadStationDots, loadStationDots)
  const set = useCallback((s: StationDots) => saveStationDots(s), [])
  return [size, set]
}
