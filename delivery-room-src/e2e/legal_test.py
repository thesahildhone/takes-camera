"""Terms, Privacy, 18+ confirmation and creator consent: pages are public, the gate blocks the app until the
current version is accepted, creators must confirm 18+, and acceptance is sent to the server."""
import json, re, time
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
import creator_flow as cf

VERSION = '2026-11-30'
STATE = {'accepts': []}

def main():
    fails = []
    def check(c, m): print(('PASS ' if c else 'FAIL ') + m); (None if c else fails.append(m))
    prof = cf.DB['profiles'][0]
    def handle(route):
        u = urlparse(route.request.url)
        if u.path == '/rest/v1/rpc/accept_terms':
            a = json.loads(route.request.post_data or '{}'); STATE['accepts'].append(a)
            if a.get('v') != VERSION: return route.fulfill(status=400, content_type='application/json', body=json.dumps({'message': 'These terms have been updated.'}))
            prof['terms_version'] = a['v']
            if a.get('adult'): prof['adult_confirmed_at'] = '2026-11-30T00:00:00Z'
            return route.fulfill(status=200, headers={'access-control-allow-origin': '*'}, content_type='application/json', body='null')
        if u.path == '/rest/v1/rpc/get_invitation':
            return route.fulfill(status=200, headers={'access-control-allow-origin': '*'}, content_type='application/json', body=json.dumps([{'workspace_name': 'Northlight', 'kind': 'creator', 'status': 'pending', 'expired': False}]))
        return cf.handle(route)
    sess = {'access_token': 'x', 'refresh_token': 'y', 'expires_in': 86400, 'expires_at': int(time.time()) + 86400, 'token_type': 'bearer',
            'user': {'id': cf.C, 'email': 'c@x.test', 'aud': 'authenticated', 'role': 'authenticated', 'app_metadata': {}, 'user_metadata': {}}}
    with sync_playwright() as pw:
        b = pw.chromium.launch()
        def ctx(signed_in: bool):
            c = b.new_context(viewport={'width': 400, 'height': 860})
            c.route(re.compile(r'https://' + re.escape(cf.HOST) + r'/.*'), handle)
            c.route(re.compile(r'https://fonts\.(googleapis|gstatic)\.com/.*'), lambda r: r.fulfill(status=200, body=''))
            if signed_in: c.add_init_script(f"localStorage.setItem('sb-qchxfwoaaoslipwkdqep-auth-token', JSON.stringify({json.dumps(sess)}))")
            return c
        errs = []
        # 1. public pages
        c0 = ctx(False); pg = c0.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(cf.BASE + '#/terms'); pg.wait_for_selector('h1:has-text("Terms of Service")', timeout=15000)
        t = pg.inner_text('body')
        check(all(s in t for s in ['18 years old', 'consent', 'support@submitreel.com', 'use it to train AI']), 'Terms page loads signed out with age, consent, contact and no-AI-training sections')
        pg.goto(cf.BASE + '#/privacy'); pg.wait_for_selector('h1:has-text("Privacy Policy")', timeout=15000)
        t = pg.inner_text('body')
        check(all(s in t for s in ['Supabase', 'Cloudflare', 'Resend', 'not sent to the AI providers', 'under 18']), 'Privacy page lists providers, AI limits and children section')
        pg.goto(cf.BASE + '#/'); pg.wait_for_selector('text=I run an agency', timeout=15000)
        check(pg.locator('.legal-foot a', has_text='Terms').count() == 1 and pg.locator('.legal-foot a', has_text='Privacy').count() == 1, 'welcome page links to Terms and Privacy')
        pg.goto(cf.BASE + '#/auth?mode=signup&kind=creator'); pg.wait_for_selector('text=By creating an account', timeout=15000)
        check('confirm you are 18 or older' in pg.inner_text('form'), 'creator sign-up says creating an account means agreeing to terms and confirming 18+')
        c0.close()

        # 2. creator who has not accepted: gate blocks the app
        prof.update(terms_version=None, adult_confirmed_at=None, kind='creator')
        c1 = ctx(True); pg = c1.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(cf.BASE + '#/creator'); pg.wait_for_selector('#terms-gate', timeout=15000)
        check(pg.locator('text=Before you start').count() == 1 and pg.locator('text=Socials').count() == 0, 'creator without accepted terms is stopped before the app')
        btn = pg.locator('#terms-gate button', has_text='Continue')
        check(btn.is_disabled(), 'Continue disabled with nothing ticked')
        pg.check('#agree-terms'); check(btn.is_disabled(), 'still disabled until 18+ is confirmed')
        pg.goto(cf.BASE + '#/terms'); pg.wait_for_selector('h1:has-text("Terms of Service")', timeout=10000)
        check(pg.locator('#terms-gate').count() == 0, 'terms page readable while signed in without accepting')
        pg.goto(cf.BASE + '#/creator'); pg.wait_for_selector('#terms-gate', timeout=10000)
        pg.check('#agree-terms'); pg.check('#agree-adult'); btn.click()
        pg.wait_for_selector('text=Socials', timeout=15000)
        a = STATE['accepts'][-1] if STATE['accepts'] else {}
        check(a == {'v': VERSION, 'adult': True}, f'acceptance sent with version and 18+ ({a})')
        check(pg.locator('#terms-gate').count() == 0, 'app opens after accepting')

        # 3. creator invite shows consent wording
        pg.goto(cf.BASE + '#/invite/11111111-1111-4111-8111-111111111111'); pg.wait_for_selector('#invite-consent', timeout=15000)
        check('Northlight can receive, view, download and keep' in pg.inner_text('#invite-consent'), 'creator invite explains what the agency receives before accepting')
        c1.close()

        # 4. agency user on an older version: asked to accept the update, no 18+ box
        prof.update(terms_version='2026-01-01', kind='business')
        c2 = ctx(True); pg = c2.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(cf.BASE + '#/creator'); pg.wait_for_selector('#terms-gate', timeout=15000)
        check(pg.locator('text=Our terms have been updated').count() == 1 and pg.locator('#agree-adult').count() == 0, 'older acceptance is asked again; agency users get no 18+ box')
        n = len(STATE['accepts']); pg.check('#agree-terms'); pg.locator('#terms-gate button', has_text='Continue').click(); pg.wait_for_timeout(1200)
        check(len(STATE['accepts']) == n + 1 and STATE['accepts'][-1] == {'v': VERSION, 'adult': False}, 'agency acceptance sent without 18+')
        c2.close()
        check(not errs, 'no page errors ' + '; '.join(errs[:2]))
        b.close()
    print(len(fails), 'failure(s)')

if __name__ == '__main__': main()
