import { useState, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { sb, errMsg, APP_NAME } from './lib/supabase'
import { useAuth } from './lib/auth'
import { ErrorBox } from './lib/ui'
import { TERMS_VERSION, TERMS_UPDATED, CONTACT_EMAIL, operator, governingLaw } from './lib/legal'

const Brand = () => <Link to="/" className="brand"><span className="mark" />{APP_NAME}</Link>
const Mail = () => <a className="link" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>

function Doc({ title, children }: { title: string; children: ReactNode }) {
  return <div className="public"><article className="box legal">
    <Brand />
    <h1>{title}</h1>
    <p className="muted">Last updated {TERMS_UPDATED}</p>
    {children}
    <p className="muted legal-foot"><Link className="link" to="/terms">Terms of Service</Link> · <Link className="link" to="/privacy">Privacy Policy</Link></p>
  </article></div>
}

export function TermsPage() {
  return <Doc title="Terms of Service">
    <p>These terms are an agreement between you and {operator()}. They cover your use of the SubmitReel website and app (the "Service"). By creating an account or using the Service you agree to them. If you use the Service for an agency or other business, you agree on its behalf and confirm you're allowed to.</p>

    <h2>1. What SubmitReel does</h2>
    <p>SubmitReel lets agencies send briefs, scripts and references to the creators they work with, and lets creators film or upload content and send it back to that agency for review and download. SubmitReel is a tool. We are not a party to the relationship between an agency and its creators, we don't employ creators or represent agencies, and we don't publish content anywhere.</p>

    <h2>2. Who can use it</h2>
    <p>You must be at least 18 years old and legally able to enter this agreement. Creators confirm they are 18 or older before joining an agency. Don't use the Service if you are barred from doing so under the laws that apply to you.</p>

    <h2>3. Your account</h2>
    <p>Keep your login details private and tell us at <Mail /> if you think someone else has used your account. You're responsible for what happens under your account. Agency owners decide who joins their workspace and can require two-step login for their team.</p>

    <h2>4. Content and consent</h2>
    <p>Everything sent through the Service must feature only adults (18+) who have given their consent to being filmed and to the content being shared with the agency. Never upload content involving anyone under 18, content made or shared without the consent of everyone in it, or content that is otherwise illegal. We remove such content and close the accounts involved, and we report child sexual abuse material to the authorities.</p>
    <p>When a creator accepts an agency's invite, they agree that the agency may receive, view, download and keep the content they send to that agency through the Service. That agreement is recorded with the date. A creator can leave an agency at any time; content already sent stays with the agency.</p>

    <h2>5. Agency responsibilities</h2>
    <p>Agencies are responsible for their own agreements with creators, for having the rights and consents needed to request, receive and use the content, and for complying with all laws that apply to their business and to the content. That includes verifying the age and identity of the people who appear in it and keeping any records the law requires. The Service doesn't do this for you.</p>

    <h2>6. Who owns the content</h2>
    <p>You keep whatever rights you have in the content you upload. You give us a limited licence to store, process, copy and transmit it only as needed to run the Service for you and the agency it was sent to. We don't sell your content, show it to anyone outside your workspace, or use it to train AI models.</p>

    <h2>7. Acceptable use</h2>
    <p>Don't try to access another workspace's data, get around security or usage limits, reverse-engineer the Service, send spam or malware, or use the Service to harass anyone or infringe anyone's rights. Importing a reference link is only allowed for content you're entitled to use.</p>

    <h2>8. Plans and payment</h2>
    <p>Agencies pay for the plan agreed with us, as shown on their invoice. Plans include usage allowances (active creators, team seats and storage). We may contact you if you go over them. Fees are not refundable except where the law requires. Creators don't pay to use the Service.</p>

    <h2>9. Storage and deletion</h2>
    <p>We keep content while the workspace is active, subject to any retention period in your plan. Agencies should download anything they need to keep. When a creator deletes their account, we erase the files they uploaded from our storage. Copies an agency has already downloaded are outside our control.</p>

    <h2>10. Ending your use</h2>
    <p>You can stop using the Service at any time. Creators can delete their account in the app. Agencies can ask us to close their workspace. We may suspend or close accounts that break these terms or put other users, creators or the Service at risk.</p>

    <h2>11. Disclaimers and liability</h2>
    <p>The Service is provided "as is". We work to keep it secure and available, but we don't promise it will always be uninterrupted or error-free. Keep your own copies of important content. To the extent the law allows, we aren't liable for indirect or consequential losses, or for lost profits, revenue or data. Our total liability to you for any claim is limited to the amount you paid us in the 12 months before the claim. Nothing in these terms limits liability that cannot be limited by law.</p>

    <h2>12. Indemnity</h2>
    <p>Agencies agree to cover our reasonable costs and losses from claims arising out of their content, their dealings with creators, or their breach of these terms or the law.</p>

    <h2>13. Changes</h2>
    <p>We may update these terms. If the changes are significant we'll ask you to accept the new version before you continue using the Service.</p>

    <h2>14. Governing law</h2>
    <p>These terms are governed by {governingLaw()}, which have jurisdiction over any dispute, unless the law where you live gives you a right to bring a claim elsewhere.</p>

    <h2>15. Contact</h2>
    <p>Questions about these terms: <Mail />.</p>
  </Doc>
}

export function PrivacyPage() {
  return <Doc title="Privacy Policy">
    <p>This policy explains what personal information {operator()} collects when you use SubmitReel, how we use it, and the choices you have.</p>

    <h2>What we collect</h2>
    <ul>
      <li><strong>Account details:</strong> your name, email address and password (stored only in scrambled form), the type of account, and the date you accepted our terms and, for creators, confirmed you are 18 or older.</li>
      <li><strong>Content:</strong> the videos, photos, scripts, notes and references that agencies and creators send through the Service, plus file details such as size, length and the time sent.</li>
      <li><strong>Workspace activity:</strong> assignments, reviews, comments, notifications, and a log of actions such as submissions, approvals and downloads.</li>
      <li><strong>Technical data:</strong> basic logs our hosting providers keep for security and reliability, such as IP address, browser and time of a request.</li>
    </ul>
    <p>The camera and microphone are used only while you are filming in the app. Skin smoothing is applied on your device. We don't collect your location or contacts.</p>

    <h2>How we use it</h2>
    <p>To run the Service: sign you in, deliver content to the right agency, send the emails you've asked for (invites, new work, reminders, review results), keep accounts and workspaces secure, prevent abuse, and support you when you contact us. We don't sell personal information, and we don't use your content to train AI models or for advertising.</p>

    <h2>Who can see your content</h2>
    <p>Content a creator sends is visible to that creator and to the staff of the agency they sent it to. It is never shown to other agencies or other creators. Agencies can download what creators send them.</p>

    <h2>Service providers</h2>
    <p>We use trusted providers to run the Service, and they process data only on our instructions:</p>
    <ul>
      <li><strong>Supabase:</strong> database, sign-in and some file storage.</li>
      <li><strong>Cloudflare:</strong> website hosting and video storage.</li>
      <li><strong>Resend:</strong> sending emails.</li>
      <li><strong>OpenAI:</strong> turning the audio of reference videos that agencies upload into text, when an agency uses that feature.</li>
      <li><strong>Anthropic:</strong> helping agencies write briefs and scripts, when an agency uses that feature. Only the text the agency types is sent.</li>
      <li><strong>Apify:</strong> fetching a reference video from a public link an agency pastes in.</li>
    </ul>
    <p>Creator videos and photos are not sent to the AI providers above. Our providers may store data in the United States and other countries, with safeguards in line with applicable law.</p>

    <h2>How long we keep it</h2>
    <p>We keep account information while your account is open. Content is kept while the agency's workspace is active, subject to the retention period in its plan. When a creator deletes their account, we erase the files they uploaded and their account details. Some records, such as the activity log of an agency's workspace, are kept to protect the agency and us. We may also keep information where the law requires it.</p>

    <h2>Your choices and rights</h2>
    <p>You can update your name and email preferences in the app, turn off email updates, and (as a creator) delete your account under Account. Depending on where you live, you may have the right to access, correct, delete or get a copy of your personal information, or to object to how it's used. Email <Mail /> and we'll respond within 30 days. If you work with an agency, some requests about content you sent them may need to go to that agency.</p>

    <h2>Security</h2>
    <p>Data is encrypted in transit. Each agency's data is kept separate at the database level, files are only available through short-lived links, and agencies can require two-step login for their team. No system is perfectly secure. If we become aware of a breach affecting you, we'll tell you as the law requires.</p>

    <h2>Children</h2>
    <p>SubmitReel is only for adults. We don't knowingly collect information from anyone under 18. If you believe a minor has used the Service or appears in content on it, contact us right away at <Mail />.</p>

    <h2>Changes and contact</h2>
    <p>We'll tell you about significant changes to this policy in the app. Questions or requests: <Mail />.</p>
  </Doc>
}

/** Shown after sign-in until the current Terms are accepted (and, for creators, 18+ is confirmed). */
export function TermsGate() {
  const { profile, refresh, signOut } = useAuth()
  const creator = profile?.kind === 'creator'
  const [agree, setAgree] = useState(false); const [adult, setAdult] = useState(false)
  const [busy, setBusy] = useState(false); const [err, setErr] = useState<string | null>(null)
  const updated = !!profile?.terms_version
  async function accept() {
    setBusy(true); setErr(null)
    const { error } = await sb.rpc('accept_terms', { v: TERMS_VERSION, adult: creator ? adult : false })
    if (error) { setErr(errMsg(error)); setBusy(false); return }
    await refresh(); setBusy(false)
  }
  return <div className="public"><div className="box" id="terms-gate">
    <Brand />
    <h1>{updated ? 'Our terms have been updated' : 'Before you start'}</h1>
    <p className="muted">{updated ? 'Please review and accept the updated terms to keep using SubmitReel.' : 'SubmitReel is for adults only. Please confirm the following to continue.'}</p>
    <div className="stack">
      <label className="row check" style={{ gap: 10, alignItems: 'flex-start' }}><input id="agree-terms" type="checkbox" checked={agree} onChange={e => setAgree(e.target.checked)} />
        <span>I agree to the <Link className="link" to="/terms" target="_blank">Terms of Service</Link> and <Link className="link" to="/privacy" target="_blank">Privacy Policy</Link>.</span></label>
      {creator && <label className="row check" style={{ gap: 10, alignItems: 'flex-start' }}><input id="agree-adult" type="checkbox" checked={adult} onChange={e => setAdult(e.target.checked)} />
        <span>I am 18 or older, and everyone who appears in content I send is 18 or older and has agreed to it.</span></label>}
      <ErrorBox msg={err} />
      <button className="btn lg primary block" disabled={busy || !agree || (creator && !adult)} onClick={accept}>{busy ? 'Saving…' : 'Continue'}</button>
      <button className="btn ghost block" onClick={signOut}>Sign out</button>
    </div>
  </div></div>
}

export const LEGAL_PATHS = ['/terms', '/privacy']
export function useOnLegalPage() { return LEGAL_PATHS.includes(useLocation().pathname) }
