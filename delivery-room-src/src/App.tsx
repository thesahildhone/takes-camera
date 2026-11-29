import { HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { TermsPage, PrivacyPage, TermsGate, LEGAL_PATHS } from './Legal'
import { TERMS_VERSION } from './lib/legal'
import { AuthProvider, useAuth } from './lib/auth'
import { ToastProvider, Loading } from './lib/ui'
import { AuthPage, InvitePage, ResetPage, SetupPage, Welcome } from './Public'
import AgencyApp from './agency/AgencyApp'
import CreatorApp from './creator/CreatorApp'
import { MfaGate } from './components/TwoStep'

function Home() {
  const { session, profile, staff, ready } = useAuth()
  if (!ready) return <div className="public"><Loading /></div>
  if (!session) return <Welcome />
  if (!profile) return <div className="public"><Loading /></div>
  if (staff.length) return <Navigate to="/agency" replace />
  if (profile?.kind === 'business') return <Navigate to="/setup" replace />
  return <Navigate to="/creator" replace />
}
function Guard({ children }: { children: JSX.Element }) {
  const { session, ready } = useAuth(); const loc = useLocation()
  if (!ready) return <div className="public"><Loading /></div>
  if (!session) return <Navigate to={'/auth?next=' + encodeURIComponent(loc.pathname)} replace />
  return children
}
function Gate({ children }: { children: JSX.Element }) {
  const { session, ready, mfa, profile } = useAuth(); const loc = useLocation()
  const open = loc.pathname === '/reset' || LEGAL_PATHS.includes(loc.pathname)
  if (ready && session && mfa !== 'ok' && !open) return <MfaGate />
  if (ready && session && profile && profile.terms_version !== TERMS_VERSION && !open) return <TermsGate />
  return children
}
export default function App() {
  return <AuthProvider><ToastProvider>
    <HashRouter><Gate>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/auth" element={<AuthPage />} />
        <Route path="/invite/:token" element={<InvitePage />} />
        <Route path="/reset" element={<ResetPage />} />
        <Route path="/terms" element={<TermsPage />} />
        <Route path="/privacy" element={<PrivacyPage />} />
        <Route path="/setup" element={<Guard><SetupPage /></Guard>} />
        <Route path="/agency/*" element={<Guard><AgencyApp /></Guard>} />
        <Route path="/creator/*" element={<Guard><CreatorApp /></Guard>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Gate></HashRouter>
  </ToastProvider></AuthProvider>
}
