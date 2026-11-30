// rdNexus: Help ▸ About — "rdNexus by OM0RX", part of rdSuite, the support address, and the
// credit the GPL-3.0 derivative owes: based on Nexus by KD9TAW, with the public source linked.
// Documentation only: it reads the version and opens links, and changes nothing.
import { useEffect, useState, type MouseEvent, type ReactNode } from 'react'
import { Dialog } from './ui/Dialog'
import { t } from '../i18n'
import { T } from '../i18n/T'
import { appVersion, openExternalUrl } from '../api'
import {
  DEVELOPER_CALL,
  PRODUCT_NAME,
  RDSUITE_URL,
  SOURCE_URL,
  SUITE_NAME,
  SUPPORT_EMAIL,
  SUPPORT_MAILTO,
  UPSTREAM_AUTHOR,
  UPSTREAM_NAME,
  UPSTREAM_URL,
} from '../rdsuite'

/** A link the webview cannot follow itself: opened on this computer through `open_external_url`. */
function ExternalLink({ href, children }: { href: string; children?: ReactNode }) {
  const open = (e: MouseEvent) => {
    e.preventDefault()
    openExternalUrl(href).catch(() => {})
  }
  return (
    <a href={href} onClick={open}>
      {children}
    </a>
  )
}

export function AboutDialog({ onClose }: { onClose: () => void }) {
  const [version, setVersion] = useState('')
  useEffect(() => {
    appVersion().then(setVersion).catch(() => {})
  }, [])
  return (
    <Dialog
      open
      onOpenChange={(open) => !open && onClose()}
      title={t('about.heading', { product: PRODUCT_NAME, call: DEVELOPER_CALL })}
    >
      <div className="about-rdnexus">
        {version && <p>{t('about.version', { version })}</p>}
        <p>{t('about.suite', { suite: SUITE_NAME, call: DEVELOPER_CALL })}</p>
        <p>
          <T k="about.support" vals={{ email: SUPPORT_EMAIL }} tags={{ mail: <ExternalLink href={SUPPORT_MAILTO} /> }} />
        </p>
        <p>
          <T k="about.website" vals={{ url: RDSUITE_URL }} tags={{ site: <ExternalLink href={RDSUITE_URL} /> }} />
        </p>
        <p>
          <T
            k="about.basedOn"
            vals={{ upstream: UPSTREAM_NAME, author: UPSTREAM_AUTHOR }}
            tags={{ upstream: <ExternalLink href={UPSTREAM_URL} /> }}
          />
        </p>
        <p>
          <T
            k="about.licence"
            vals={{ product: PRODUCT_NAME, url: SOURCE_URL }}
            tags={{ source: <ExternalLink href={SOURCE_URL} /> }}
          />
        </p>
        <div className="confirm-actions">
          <button type="button" className="settings-save" onClick={onClose} autoFocus>
            {t('about.close')}
          </button>
        </div>
      </div>
    </Dialog>
  )
}
