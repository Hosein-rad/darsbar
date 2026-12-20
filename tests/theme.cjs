const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
 try{
  const p=await browser.newPage({viewport:{width:375,height:844},colorScheme:'dark'});
  await p.goto(process.env.BASE_URL||'http://127.0.0.1:8765');
  const mode=()=>p.locator('html').getAttribute('data-theme');
  const toggle=()=>p.click('[data-do=theme]');
  assert.equal(await mode(),'dark');
  await toggle();
  await p.reload();
  assert.equal(await mode(),'light');
  await p.fill('[name=user]','stud1');
  await p.fill('[name=pin]','1234');
  await p.click('[type=submit]');
  await p.locator('[data-do=start]').first().click();
  await p.locator('.option').first().click();
  await toggle();
  assert.equal(await mode(),'dark');
  assert.equal(await p.locator('.option').first().getAttribute('aria-pressed'),'true');
  await p.click('[data-do=lang]');
  assert.equal(await mode(),'dark');
  console.log('Theme persistence, device preference and answer retention passed');
 }finally{await browser.close()}
})();
