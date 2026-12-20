
import sys, json
from playwright.sync_api import sync_playwright
B='lei-euro-safari/'
core=open(B+'extension/core.js').read(); dom=open(B+'extension/dom.js').read(); content=open(B+'extension/content.js').read()
page_html=open(B+'tests/fixtures/pages/shop-ro.html').read()
STUB="""
(() => { const store = {}; const ls = [];
 globalThis.browser = { storage: { local: {
   get: async (k) => { const o = {}; for (const x of [].concat(k)) if (x in store) o[x] = store[x]; return o; },
   set: async (o) => { const ch = {}; for (const k in o) { ch[k] = {newValue: o[k]}; store[k] = o[k]; } ls.forEach(f => f(ch, 'local')); } },
   onChanged: { addListener: (f) => ls.push(f) } } };
 globalThis.__store = store; })();
"""
def run(p, engine):
    b = getattr(p, engine).launch(); pg = b.new_page()
    pg.set_content(page_html)
    pg.evaluate(STUB)
    pg.evaluate("store => { __store.rate = {source:'ecb', rate:'5.0000', date:'2025-03-10', fetchedAt:1}; __store.settings = %s }" % json.dumps({}) if False else "() => { __store.rate = {source:'ecb', rate:'5.0000', date:'2025-03-10', fetchedAt:1}; }")
    for s in (core, dom, content): pg.add_script_tag(content=s)
    pg.wait_for_timeout(300)
    res = {}
    res['a']=pg.inner_text('#a'); res['b']=pg.inner_text('#b'); res['c']=pg.inner_text('#c')
    res['skip']=pg.evaluate("() => [document.querySelector('script').textContent, document.getElementById('t').value, document.getElementById('e').textContent, document.getElementById('k').textContent]")
    pg.evaluate("() => { window.__before = null }")
    pg.evaluate("async () => { await browser.storage.local.set({settings:{enabled:false}}); }")
    pg.wait_for_timeout(300)
    res['restored']=pg.evaluate("() => [document.querySelectorAll('[data-lei-euro]').length, document.getElementById('a').textContent]")
    pg.evaluate("async () => { await browser.storage.local.set({settings:{mode:'replace'}}); }"); pg.wait_for_timeout(300)
    res['replace']=pg.inner_text('#a')
    pg.evaluate("() => { const p=document.createElement('p'); p.id='n'; setTimeout(()=>{p.textContent='15 EUR'; document.body.appendChild(p);},300); }")
    pg.wait_for_timeout(1000); res['dyn']=pg.inner_text('#n')
    b.close(); return res
with sync_playwright() as p:
    for eng in ('chromium','webkit'):
        try: print(eng, json.dumps(run(p,eng),ensure_ascii=False))
        except Exception as e: print(eng,'ERR',str(e)[:200])
