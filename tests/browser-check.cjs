// Optional real-browser regression: PLAYWRIGHT_MODULE=/path/to/playwright node tests/browser-check.cjs [URL]
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs');
const {pathToFileURL}=require('node:url');
const url=process.argv[2]||pathToFileURL(path.resolve(__dirname,'../index.html')).href;
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{})});
 try {
  const page=await browser.newPage();const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,500))});
  await page.addInitScript(()=>{
   window.cspViolations=[];window.workerAfterRender=[];
   document.addEventListener('securitypolicyviolation',e=>window.cspViolations.push(e.effectiveDirective));
   const NativeWorker=window.Worker;
   window.Worker=class extends NativeWorker{constructor(...args){window.workerAfterRender.push(!!document.querySelector('.home-setup'));super(...args)}};
  });
  const started=Date.now();await page.goto(url,{waitUntil:'commit',timeout:120000});
  await page.locator('.home-setup').waitFor();const homeMs=Date.now()-started;
  await page.waitForFunction(()=>HomeworkAudio.ready,null,{timeout:300000});
  await page.evaluate(()=>document.fonts.ready);
  const result=await page.evaluate(()=>({violations:window.cspViolations,workerAfterRender:window.workerAfterRender,fonts:[...document.fonts].map(f=>({family:f.family,status:f.status})),words:document.querySelector('vocab-app').pool().length}));
  assert.deepEqual(result.violations,[]);assert.deepEqual(errors,[]);
  assert(result.workerAfterRender.length>0&&result.workerAfterRender.every(Boolean));
  assert(result.fonts.some(f=>f.family.includes('WS CJK')&&f.status==='loaded'));assert.equal(result.words,1235);
  await page.getByRole('button',{name:'词库记录',exact:true}).click();
  await page.getByRole('textbox',{name:'搜索词汇'}).fill('apple');
  await page.evaluate(()=>{window.audioStates=[];window.addEventListener('homework-audio-state',e=>window.audioStates.push(e.detail.status))});
  await page.getByRole('button',{name:'朗读 apple',exact:true}).click();
  await page.waitForFunction(()=>window.audioStates.includes('playing')&&HomeworkAudio.status==='ready',null,{timeout:45000});
  assert.deepEqual(errors,[]);assert.deepEqual(await page.evaluate(()=>window.cspViolations),[]);
  // A failed module must keep a visible recovery control, not an empty screen.
  const broken=await browser.newPage();
  await broken.addInitScript(()=>{const original=URL.createObjectURL.bind(URL);let first=true;URL.createObjectURL=blob=>{if(first&&blob.type==='text/javascript'){first=false;return original(new Blob(['throw new Error("startup regression")'],{type:'text/javascript'}))}return original(blob)}});
  await broken.goto(url,{waitUntil:'commit',timeout:120000});
  await broken.getByRole('button',{name:'刷新页面',exact:true}).waitFor();
  // The app remains usable even before any model bytes are available.
  const early=await browser.newPage();
  const source=fs.readFileSync(path.resolve(__dirname,'../index.html'),'utf8');
  const prefix=source.slice(0,source.indexOf('<script id="tiny-voca-model"'))+'</body></html>';
  await early.route('https://offline.test/',route=>route.fulfill({contentType:'text/html',body:prefix}));
  await early.goto('https://offline.test/');await early.locator('.home-setup').waitFor();
  assert.equal(await early.evaluate(()=>HomeworkAudio.ready),false);
  await early.locator('.advanced-settings summary').click();
  await early.getByRole('button',{name:'拼写',exact:true}).click();
  await early.getByRole('button',{name:'开始测试',exact:false}).click();
  await early.locator('.question').first().waitFor();
  console.log(JSON.stringify({url,homeMs,...result,audio:true,startupRecovery:true,testWithoutModel:true,errors},null,2));
 } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
