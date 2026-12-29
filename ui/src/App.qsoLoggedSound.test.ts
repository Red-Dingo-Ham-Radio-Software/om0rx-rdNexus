// The logged-contact sound: App's WIRING of the player, pinned at the source level as
// App.js8sounds.test.ts is (App cannot be mounted in jsdom). It is mounted once, in every mode and on
// every screen (no condition in front of it), on the station's count of contacts MADE. Its behaviour
// is QsoLoggedSound.test.tsx's.
import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const app = readFileSync(fileURLToPath(new URL('./App.tsx', import.meta.url)), 'utf8')

describe('the logged-contact sound in App', () => {
  it('is mounted once, on no feature toggle, on the count of contacts made', () => {
    const at = app.indexOf('<QsoLoggedSound')
    expect(at).toBeGreaterThan(0)
    expect(app.indexOf('<QsoLoggedSound', at + 1), 'once').toBe(-1)
    expect(app.slice(at - 60, at), 'no condition in front of it').toMatch(/\*\/\}\s*$/)
    const props = app.slice(at, app.indexOf('/>', at))
    expect(props).toContain('tick={snap?.contactTick}')
    expect(props, 'loggedTick moves for a refused duplicate too').not.toContain('loggedTick')
    expect(props).toContain('on={settings?.qsoLoggedSound === true}')
    expect(props).toContain('file={settings?.js8SoundFiles?.qsoLogged}')
  })
})
