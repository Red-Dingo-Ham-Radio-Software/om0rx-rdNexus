// THE STATION DOTS ROW of the 2-D map's Layers panel: how large received stations are drawn. What each
// size means and where it is stored are features/stationDots'; this is only the control.
import { STATION_DOTS, stationDotsOf, type StationDots } from '../features/stationDots'
import { t } from '../i18n'

const LABEL: Record<StationDots, () => string> = {
  normal: () => t('map.dots.normal'),
  small: () => t('map.dots.small'),
  smallest: () => t('map.dots.smallest'),
}

export function StationDotsPick({ size, onPick }: { size: StationDots; onPick: (size: StationDots) => void }) {
  return (
    <div className="map-layer map-style">
      <label>
        <span className="map-style-label">{t('map.dots.label')}</span>
        <select
          className="map-style-pick"
          value={size}
          onChange={(e) => onPick(stationDotsOf(e.target.value))}
          title={t('map.dots.title')}
        >
          {/* The <option> VALUES are the stored choices; only these labels are read. */}
          {STATION_DOTS.map((d) => (
            <option key={d} value={d}>
              {LABEL[d]()}
            </option>
          ))}
        </select>
      </label>
    </div>
  )
}
