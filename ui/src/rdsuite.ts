// rdNexus (formerly OM0RX-xNexus): the rdSuite identity the About window and Help menu show.
// Names, addresses and links only: tokens, not prose, so they are the same in every language.
// The support mailto must match `SUPPORT_MAILTO` in src-tauri/src/lib.rs, the one non-http(s)
// target `open_external_url` accepts.

/** The product name, as the window title and the top bar show it. */
export const PRODUCT_NAME = 'rdNexus'
/** The developer's call, in "rdNexus by OM0RX". */
export const DEVELOPER_CALL = 'OM0RX'
/** The suite this program belongs to. */
export const SUITE_NAME = 'rdSuite'
export const SUPPORT_EMAIL = 'oliver@om0rx.com'
export const SUPPORT_MAILTO = `mailto:${SUPPORT_EMAIL}`
export const RDSUITE_URL = 'https://rdsuite.om0rx.com'
/** rdNexus is GPL-3.0 and its source stays public. */
export const SOURCE_URL = 'https://github.com/Red-Dingo-Ham-Radio-Software/om0rx-rdNexus'
/** The operator guide, in the public source repository. */
export const USER_GUIDE_URL = `${SOURCE_URL}/tree/main/docs/guide`
/** The upstream program rdNexus is based on. */
export const UPSTREAM_NAME = 'Nexus'
export const UPSTREAM_AUTHOR = 'KD9TAW'
export const UPSTREAM_URL = 'https://github.com/kd9taw/Nexus'
