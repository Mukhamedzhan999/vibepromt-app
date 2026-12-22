"""Run against local Flask with BASE_URL and VIBEAUDIT_PASSWORD set."""
from pathlib import Path
import os
import pymupdf
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome')
 t=b.new_page(reduced_motion='reduce')
 t.set_default_timeout(6000)
 errors=[]
 t.on('pageerror',lambda e:errors.append(str(e)))
 t.goto(os.environ.get('BASE_URL','http://127.0.0.1:5000/'),wait_until='domcontentloaded')
 if t.locator('input[type=password]').count():
  t.locator('input[type=password]').fill(os.environ['VIBEAUDIT_PASSWORD'])
  t.locator('input[type=password]').press('Enter')
 t.wait_for_selector('#vp-text')
 def click(key):t.locator('[data-do="'+key+'"]:visible').first.click()
 def width(w):
  t.set_viewport_size(dict(width=w,height=768 if w>800 else 844))
  t.wait_for_timeout(80)
  bad=t.evaluate("""()=>[...document.querySelectorAll('button,select,input,textarea,h1,img,summary')].filter(el=>{let r=el.getBoundingClientRect();return r.width&&(r.left<-.5||r.right>innerWidth+.5||el.matches('button,select,summary')&&r.height<43.9)}).map(el=>el.outerHTML.slice(0,65))""")
  assert not bad, (w,bad[:6])
  assert t.evaluate('document.documentElement.scrollWidth<=innerWidth')
 t.add_script_tag(path=os.environ["AXE_PATH"])
 def axe(key):
  findings=t.evaluate("""async()=> (await axe.run({runOnly:['color-contrast','label','button-name','link-name','aria-valid-attr-value','select-name']})).violations.map(v=>[v.id,v.nodes.map(n=>n.target.join(' ')).slice(0,9)])""")
  print('axe',key,findings,flush=True)
  assert not findings
 for theme in ['crimson','studio','light','navy','warm','black','burgundy']:
  click('settings');t.select_option('#theme-choice',theme);t.keyboard.press('Escape')
  t.wait_for_timeout(250);axe(theme)
 for l in ['ru','en','kk']:
  t.select_option('#vp-lang',l)
  for w in [320,390,1024,1366]:width(w)
 click('settings');t.select_option('#theme-choice','studio');t.keyboard.press('Escape')
 width(320);click('settings');t.select_option('#text-scale','150');t.wait_for_timeout(260);width(320);t.screenshot(path='settings.jpg')
 t.select_option('#text-scale','100');t.keyboard.press('Escape')
 width(1366)
 click('mode:site');click('starter:portfolio');click('generate')
 t.context.grant_permissions(['clipboard-read','clipboard-write'])
 click('copy:0');t.wait_for_timeout(100)
 assert t.evaluate('navigator.clipboard.readText()').splitlines()==t.text_content('#text0').splitlines()
 t.evaluate("window.open=()=>null")
 click('open:0');t.wait_for_selector('#notice0 a')
 with t.expect_download() as download:click('txt:0')
 assert download.value.suggested_filename.endswith('.txt')
 click('projects');t.locator('#vp-list summary').first.click();click('clone:0')
 assert t.locator('.vp-project').count()==2
 t.locator('#vp-list summary').first.click();click('pin:0')
 t.locator('#vp-list summary').first.click();t.once('dialog',lambda d:d.accept('Sample project'));click('rename:0')
 t.fill('#vp-find','sample');assert t.locator('.vp-project').count()==1
 t.locator('#vp-list summary').first.click();t.once('dialog',lambda d:d.accept());click('remove:0')
 assert not t.locator('.vp-project').count()
 t.keyboard.press('Escape')
 for key in ['academic','audit','ideas','tools']:
  click(key);t.wait_for_timeout(200);axe(key)
 click('audit');click('chrome')
 with t.expect_download() as download:t.locator('#url-field a.chrome-download').click()
 assert download.value.suggested_filename.endswith('.zip')
 legacy={'id':'old','kind':'BRIEF','source':'Ескі материал','data':{'briefKind':'site','kind':'BRIEF','brief':'Менің алғашқы портфолиом'}}
 t.evaluate("v=>localStorage.setItem('vibe-saved-audits-v1',JSON.stringify([v]))",legacy)
 click('projects');click('reopen:0')
 assert t.input_value('#brief-text')==legacy['data']['brief']
 assert t.locator('#brief-output').is_visible()
 click('home');click('mode:site');t.fill('#vp-text','Жеке портфолио сайты');click('generate')
 t.evaluate("Object.defineProperty(navigator,'clipboard',{value:{writeText:async()=>{throw Error('denied')}}})")
 click('copy:0');assert 'қолмен' in t.inner_text('#notice0')
 click('ideas')
 for i in range(13):
  click('use:'+str(i))
  assert t.locator('#studio-modal input').count()>=2
  t.keyboard.press('Escape')
 assert not errors,errors
 print('extras passed')
