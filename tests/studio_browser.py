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
 for w in [320,375,390,430,768,1024,1366,1440,1920]:
  width(w)
  if w in [320,390,1366]:t.screenshot(path=f'studio-{w}.jpg',quality=90)
  if w==1366:assert t.locator('[data-do=generate]').first.bounding_box()['y']<714
 width(1366)
 click('options');t.keyboard.press('Escape');assert not t.locator('#studio-modal').is_visible()
 click('play');t.wait_for_function("document.querySelector('video').currentTime>0");click('play')
 raw='Менде ақ кроссовканың фотосы бар. Камера айналып өтетін 8 секундтық 9:16 жарнама керек. Логотип өзгермесін'
 t.fill('#vp-text',raw);click('generate')
 print(t.inner_text('#vp-output')[:530])
 assert 'Veo' in t.inner_text('#vp-output')
 t.screenshot(path='result.jpg')
 assert 'Firefly' in t.locator('#vp-output h3').first.inner_text()
 click('pick:veo');click('close');assert 'Firefly' in t.locator('#vp-output h3').first.inner_text()
 click('pick:runway');click('acceptPaid');click('generate');click('acceptPaid')
 assert 'Runway' in t.locator('#vp-output h3').first.inner_text()
 click('previous')
 t.fill('#vp-text','Камера қозғалысы');assert t.locator('#vp-output').is_hidden()
 click('mode:site');t.fill('#vp-text','Жеке портфолио');click('generate')
 assert 'сайт' in t.inner_text('#text0')
 click('previous')
 click('mode:presentation');assert t.locator('#vp-output').is_hidden()
 t.fill('#vp-text','Қазақстан тарихы 8 слайд');click('generate')
 assert 'PDF' in t.inner_text('#text0')
 click('previous')
 click('options');t.select_option('#vp-promptLang','en');click('save');click('generate')
 assert 'Kazakh' in t.inner_text('#text0')
 click('previous')
 click('mode:site');assert t.input_value('#vp-text')=='Жеке портфолио'
 click('settings');t.select_option('#theme-choice','light');t.select_option('#text-scale','120');t.keyboard.press('Escape')
 t.reload(wait_until='domcontentloaded');t.wait_for_selector('#vp-text')
 assert t.locator('body').get_attribute('data-scale')=='120'
 assert t.locator('body').get_attribute('data-theme')=='light'
 click('settings');t.select_option('#theme-choice','studio');t.keyboard.press('Escape')
 click('projects');t.fill('#vp-find','кроссовка');click('reopen:0');click('acceptPaid')
 assert raw in t.inner_text('#text0')
 click('ideas');t.fill('#vp-search','камера көзге жақындап, басқа қалаға ауысатын видео')
 assert t.locator('#vp-grid button').first.get_attribute('data-do')=='use:12'
 click('use:12');click('apply:12');assert 'қала' in t.input_value('#vp-text')
 click('tools');click('academic');assert 'Random Forest' in t.inner_text('#academic')
 width(375);width(1366);click('audit');click('chrome')
 assert t.locator('#chrome-audit-code').is_visible()
 t.click('[data-mode=PDF]');width(375);width(1366)
 doc=pymupdf.open()
 for i in range(3):doc.new_page().insert_text((40,90),'Project evidence and history. Case study '+str(i))
 t.set_input_files('#file',dict(name='test.pdf',mimeType='application/pdf',buffer=doc.tobytes()))
 t.click('#submit')
 t.wait_for_selector('#studio-report h3',timeout=45000)
 print(t.inner_text('#studio-report')[:200])
 t.screenshot(path='report.jpg')
 click('projects');click('reopen:0')
 assert t.locator('#studio-report h3').is_visible()
 click('home')
 click('audit');t.click('[data-mode=URL]')
 t.fill('#url','example.com')
 with t.expect_response('**/api/audit',timeout=80000) as request:
  t.click('#submit')
 response=request.value
 print('URL audit',response.status,response.text()[:125])
 assert response.ok
 t.wait_for_function("document.querySelector('#saved-audit-source').textContent.includes('example.com')")
 print('errors',errors);assert not errors
 b.close()
