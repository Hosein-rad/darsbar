const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
 try{
 const p=await browser.newPage({viewport:{width:375,height:720},hasTouch:true,isMobile:true});
 let unlock;
 const gate=new Promise(resolve=>unlock=resolve);
 await p.route('**/app.js',async route=>{await gate;await route.continue()});
 await p.goto(process.env.BASE_URL||'http://127.0.0.1:8766',{waitUntil:'commit'});
 await p.locator('.ghost-form').waitFor();
 unlock();
 await p.waitForSelector('form');
 assert.equal(await p.locator('.skeleton').count(),0);
 const client=await p.context().newCDPSession(p);
 const touch=(type,y)=>client.send('Input.dispatchTouchEvent',{type,touchPoints:y?[{x:180,y}]:[]});
 const drag=async()=>{
 await touch('touchStart',110);
 for(let y=120;y<=260;y+=20)await touch('touchMove',y);
 await p.waitForTimeout(60);
 const offset=await p.locator('.page').evaluate(el=>el.getBoundingClientRect().top);
 await touch('touchEnd');
 return offset;
 };
 const pulled=await drag();console.log({pulled});assert.ok(pulled>10&&pulled<48);
 await p.waitForTimeout(430);
 assert.equal(await p.locator('.page').evaluate(el=>el.getBoundingClientRect().top),0);
 await p.emulateMedia({reducedMotion:'reduce'});
 assert.equal(await drag(),0);
 console.log('Motion checks passed');
 }finally{await browser.close()}
})()
