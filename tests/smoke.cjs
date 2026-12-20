const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const url = process.env.BASE_URL || 'http://127.0.0.1:8765';
(async()=>{
 const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),headless:true,args:['--no-sandbox']});
 const context=await browser.newContext({viewport:{width:1440,height:940}});
 const page=await context.newPage();
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 const screenshot=async name=>{if(process.env.SCREENSHOT_DIR)await page.screenshot({path:process.env.SCREENSHOT_DIR+'/'+name+'.png',fullPage:true});};
 const checkOverflow=async()=>assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,'horizontal overflow');
 const click=async selector=>page.locator(selector).click();
 const expectText=async (selector,expected)=>assert.match(await page.locator(selector).innerText(),expected);
 const fillLogin=async (user,pin)=>{await page.locator('input[name=user]').fill(user);await page.locator('input[name=pin]').fill(pin);await click('button[type=submit]');};
 await page.goto(url);
 assert.equal(await page.locator('html').getAttribute('dir'),'rtl');
 await screenshot('login-fa');
 await fillLogin('mohammad.zare','0000');
 await expectText('.form-error',/اشتباه/);
 await page.locator('input[name=pin]').fill('۱۲۳۴');
 await click('[data-do=lang]');
 assert.equal(await page.locator('input[name=pin]').inputValue(),'۱۲۳۴');
 assert.equal(await page.locator('html').getAttribute('dir'),'ltr');
 await click('button[type=submit]');
 await expectText('h1',/Mohammad Zare/);
 await screenshot('student-en');await checkOverflow();
 await click('[data-do=lang]');
 await screenshot('student-fa');
 await page.locator('[data-do=start]').first().click();
 await screenshot('quiz-fa');
 await page.locator('.option').first().click();
 await click('[data-do=next]');
 await click('[data-do=exit]');
 await expectText('.resume',/نیمه‌تمام/);
 await click('[data-do=resume]');
 await expectText('h1',/۲/);
 await page.reload();
 await expectText('.resume',/نیمه‌تمام/);
 await click('[data-do=resume]');
 await click('[data-do=lang]');
 await expectText('h1',/Question 2/);
 // Jump to last question, then verify incomplete work is blocked.
 await page.locator('[data-do=jump][data-i="9"]').click();
 await page.locator('.option').first().click();
 await click('[data-do=next]');
 await expectText('#quiz-error',/Answer every question/);
 // Known correct choices, all 10.
 const correct=['walks','eat','Does',"don't",'brushes','work','do','has',"doesn't",'take'];
 for(let i=0;i<correct.length;i++){
   await page.locator('[data-do=jump][data-i="'+i+'"]').click();
   const options = await page.locator('.option').all();
   let chosen = false;
   for(const option of options){if(await option.getAttribute('data-choice')===correct[i]){await option.click();chosen=true;break;}}
   assert.equal(chosen,true,'correct option exists');
 }
 await click('[data-do=next]');
 await expectText('.score-ring',/10/);
 assert.equal(await page.locator('.answer.correct').count(),10);
 await screenshot('result-en');
 // Student history must be isolated.
 await click('[data-do=home] >> nth=1');
 await assert.doesNotReject(async()=>assert.equal(await page.locator('.result-row').count(),1));
 await click('[data-do=logout]');
 await fillLogin('reza.sinaei','1234');
 await expectText('h1',/Reza/);
 assert.equal(await page.locator('.result-row').count(),0);
 await page.locator('[data-do=start]').nth(1).click();
 await page.keyboard.press('1');
 assert.equal(await page.locator('.option[aria-pressed=true]').count(),1);
 await click('[data-do=logout]');
 await fillLogin('Hossein Nokte Rad','1234');
 await expectText('h1',/Homework review/);
 assert.equal(await page.locator('.student-card').count(),2);
 assert.equal(await page.locator('.result-row').count(),1);
 await screenshot('teacher-en');
 await page.locator('#student-filter').selectOption('reza.sinaei');
 assert.equal(await page.locator('.student-card').count(),1);
 assert.equal(await page.locator('.result-row').count(),0);
 await page.locator('#student-filter').selectOption('all');
 await page.locator('.result-row summary').click();
 assert.equal(await page.locator('.answer.correct').count(),10);
 await click('[data-do=lang]');
 await screenshot('teacher-fa');
 // check mobile render at narrow sizes and both directions
 for(const width of [320,375,430,768]){
   await page.setViewportSize({width,height:844});await checkOverflow();
   await click('[data-do=lang]');await checkOverflow();
   await click('[data-do=lang]');
 }
 await page.setViewportSize({width:375,height:844});await screenshot('teacher-mobile-fa');
 await click('[data-do=logout]');await checkOverflow();await screenshot('login-mobile-fa');
 await page.locator('.demo summary').click();
 await page.locator('[data-do=demo][data-i="2"]').click();
 await click('button[type=submit]');
 await expectText('.resume',/نیمه‌تمام/);await checkOverflow();await screenshot('student-mobile-fa');
 await click('[data-do=resume]');await checkOverflow();await screenshot('quiz-mobile-fa');
 // Malformed persisted data is safely ignored (no script errors).
 await page.evaluate(()=>localStorage.setItem('darsbar.demo.v2','{broken'));
 await page.reload();
 assert.equal(await page.locator('.notice').count(),1);
 assert.equal(errors.length,0,errors.join('\n'));
 await browser.close();
 console.log('PASS: bilingual login, student/teacher isolation, quiz grading, resume, language, filters, keyboard input, mobile overflow, malformed storage; no uncaught page errors.');
})().catch(err=>{console.error(err);process.exit(1)});
