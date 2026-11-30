// @vitest-environment jsdom
//
// rdNexus: the About window and the rdSuite entries of the Help menu. The About must name the
// program and its maker, the suite, the support address, and the GPL-3.0 credit to Nexus by
// KD9TAW with the public source; the Help entries must open exactly the suite's addresses.
import { describe, it, expect, vi, beforeAll, afterEach } from 'vitest'
import { render, screen, cleanup, fireEvent, waitFor } from '@testing-library/react'

const opened: string[] = []
vi.mock('../api', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../api')>()),
  appVersion: () => Promise.resolve('2.0.0'),
  openExternalUrl: (url: string) => {
    opened.push(url)
    return Promise.resolve()
  },
}))

import { AboutDialog } from './AboutDialog'
import { TopBar } from './TopBar'
import type { RadioStatus } from '../types'

vi.setConfig({ testTimeout: 15_000 })

beforeAll(() => {
  globalThis.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver
  Element.prototype.hasPointerCapture = () => false
  Element.prototype.setPointerCapture = () => {}
  Element.prototype.releasePointerCapture = () => {}
  Element.prototype.scrollIntoView = () => {}
})

afterEach(() => {
  cleanup()
  opened.length = 0
})

describe('About rdNexus', () => {
  it('names rdNexus by OM0RX, rdSuite, the support address and the Nexus credit', async () => {
    const onClose = vi.fn()
    render(<AboutDialog onClose={onClose} />)
    expect(screen.getByText('rdNexus by OM0RX')).toBeTruthy()
    expect(screen.getByText('Part of rdSuite, ham radio software developed by Oliver OM0RX.')).toBeTruthy()
    await waitFor(() => expect(screen.getByText('Version 2.0.0')).toBeTruthy())
    fireEvent.click(screen.getByText('oliver@om0rx.com'))
    fireEvent.click(screen.getByText('Nexus by KD9TAW'))
    fireEvent.click(screen.getByText('https://github.com/Red-Dingo-Ham-Radio-Software/om0rx-rdNexus'))
    expect(opened).toEqual([
      'mailto:oliver@om0rx.com',
      'https://github.com/kd9taw/Nexus',
      'https://github.com/Red-Dingo-Ham-Radio-Software/om0rx-rdNexus',
    ])
    expect(document.body.textContent).toContain('GPL-3.0')
    fireEvent.click(screen.getByRole('button', { name: 'Close' }))
    expect(onClose).toHaveBeenCalledTimes(1)
  })
})

const radio = {
  dialMhz: 14.074,
  band: '20m',
  sideband: 'USB',
  rigMode: 'USB',
  rigConfirmed: true,
  nextSlotMs: 0,
  txEven: true,
  txCycleAuto: true,
  txEnabled: false,
  txAllowed: true,
  transmitting: false,
  tuning: false,
  qsoRecording: false,
  catOk: true,
  dtSec: 0,
  clockOffsetMs: 0,
} as unknown as RadioStatus

function openHelp(onOpenAbout: () => void) {
  const noop = () => {}
  render(
    <TopBar
      mycall="KD9TAW"
      mygrid="EN52xa"
      radio={radio}
      link={{ tier: 'FT8' } as never}
      bandPlan={[]}
      onSetFrequency={noop}
      onSetTxEnabled={noop}
      onSetTune={noop}
      onHaltTx={noop}
      onSetTxEven={noop}
      onSetTxCycleAuto={noop}
      onSetHoldTxFreq={noop}
      tier="FT8"
      onTierChange={noop}
      onOpenGuide={noop}
      onOpenAbout={onOpenAbout}
    />,
  )
  fireEvent.pointerDown(screen.getByRole('button', { name: 'Help' }), { button: 0, ctrlKey: false, pointerType: 'mouse' })
}

describe('Help menu: the rdSuite entries', () => {
  it('opens About, and each address exactly', () => {
    const onOpenAbout = vi.fn()
    for (const [label, url] of [
      ['Support (e-mail)', 'mailto:oliver@om0rx.com'],
      ['User guide', 'https://github.com/Red-Dingo-Ham-Radio-Software/om0rx-rdNexus/tree/main/docs/guide'],
      ['rdSuite website', 'https://rdsuite.om0rx.com'],
    ]) {
      openHelp(onOpenAbout)
      fireEvent.click(screen.getByText(label))
      expect(opened[opened.length - 1]).toBe(url)
      cleanup()
    }
    openHelp(onOpenAbout)
    fireEvent.click(screen.getByText('About rdNexus'))
    expect(onOpenAbout).toHaveBeenCalledTimes(1)
  })
})
