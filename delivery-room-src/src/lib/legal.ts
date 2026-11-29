// Legal settings shown in the Terms and Privacy Policy.
// When the text changes, bump TERMS_VERSION here AND in current_terms_version() in the database;
// everyone is then asked to accept again on their next visit.
export const TERMS_VERSION = '2026-11-30'
export const TERMS_UPDATED = '30 November 2026'
/** Legal name of the operating company, once registered. Until then the pages say "SubmitReel". */
export const OPERATOR_NAME: string | null = null
/** US state the operating company is registered in, once known (e.g. 'Delaware'). */
export const LAW_STATE: string | null = null
export const CONTACT_EMAIL = 'support@submitreel.com'

export const operator = () => OPERATOR_NAME ? `${OPERATOR_NAME} ("SubmitReel", "we", "us")` : 'SubmitReel ("we", "us")'
export const governingLaw = () => LAW_STATE
  ? `the laws of the State of ${LAW_STATE}, United States, and the courts located in ${LAW_STATE}`
  : 'the laws of the United States and of the state in which the company operating SubmitReel is registered, and the courts of that state'
