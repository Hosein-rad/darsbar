const main=document.querySelector('main'), header=document.querySelector('header')
const key='darsbar.demo.v2'
let fa=localStorage.getItem('language')!=='en', screen, lastResult
const t=(f,e)=>fa?f:e
const n=x=>String(x).replace(/\d/g,d=>fa?'۰۱۲۳۴۵۶۷۸۹'[d]:d)
const accounts=['Hossein Nokte Rad','mohammad.zare','reza.sinaei']
const person=id=>[t('حسین نکته راد',accounts[0]),t('محمد زارع','Mohammad Zare'),t('رضا نکته سینایی','Reza Nokte Sinaei')][accounts.indexOf(id)]
const title=i=>t(['برنامهٔ روزانه','همین حالا','دیروز'][i],lessons[i][0])
const lessonLabel=i=>t('درس ','Lesson ')+n(i+1)
const scoreLabel=r=>t(n(r.score)+' از ۱۰',r.score+'/10')
const globe='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4" ry="10"/><path d="M2 12h20"/></svg>'
// Demo-only boundary. Replace with server sessions and authenticated requests before real use.
const repository={
 async login(name,pin){
   return pin.replace(/[۰-۹٠-٩]/g,d=>d.charCodeAt(0)%16)==='1234'?accounts.find(a=>a.toLowerCase()===name.toLowerCase())||null:null
 },
 async list(){return JSON.parse(localStorage.getItem(key)||'[]')},
 async submit(lesson,answers){
   const result={student:role,lesson,answers,score:answers.filter((a,j)=>a===lessons[lesson][2][j][1]).length,date:Date.now()}
   localStorage.setItem(key,JSON.stringify([result,...await this.list()]))
   return result
 }
}
let role=null, attempt=null
const brand='<div class="brand"><svg width="35" height="35" viewBox="0 0 36 36"><rect width="36" height="36" rx="11" fill="#087965"/><path fill="white" d="M6 9q6 0 11 4v16q-5-4-11-4zM30 9q-6 0-11 4v16q5-4 11-4z"/><circle fill="#ffdb7b" cx="18" cy="7" r="3"/></svg>Darsbar</div>'
function view(html){
 document.documentElement.lang=t('fa','en')
 document.documentElement.dir=t('rtl','ltr')
 document.title=t('درس‌بار | تمرین انگلیسی','Darsbar | English practice')
 document.querySelector('footer').textContent=t('درس‌بار ۰.۱.۰ · نتایج فقط در همین مرورگر ذخیره می‌شوند','Darsbar v0.1.0 · Results stay in this browser')
 header.innerHTML=brand.replace('Darsbar',t('درس‌بار','Darsbar'))+`<div class="row"><button class="light lang" data-do="lang">${globe}${t('EN','فارسی')}</button>${role?'<b>'+person(role)+'</b><button class="light" data-do="logout">'+t('خروج','Sign out')+'</button>':''}</div>`
 main.innerHTML=html+'<p id="error" role="alert"></p>'
 window.scrollTo(0,0)
}
function login(){
 role=attempt=null;screen='login'
 view(`<section class="login box"><div class="art"></div>
 <form><small>${t('تمرین زبان انگلیسی','English practice')}</small><h1>${t('خوش اومدی!','Welcome back')}</h1><p>${t('وارد حساب درس‌بارت شو.','Sign in to your Darsbar account.')}</p>
 <label>${t('نام کاربری','Username')}<input dir="ltr" name="user" autocomplete="username" autocapitalize="none" placeholder="${t('نام کاربری را وارد کن','Enter your username')}" required></label>
 <label>${t('رمز ورود','PIN')}<input dir="ltr" name="pin" type="password" inputmode="numeric" maxlength="4" autocomplete="current-password" placeholder="${t('رمز چهاررقمی','4-digit PIN')}" required></label>
 <div role="alert"></div><button>${t('ورود ←','Sign in →')}</button>
 <details><summary>${t('حساب‌های آزمایشی','Demo accounts')}</summary>${accounts.map((a,i)=>'<div>'+ (i?t('دانش‌آموز','Student'):t('معلم','Teacher'))+' · <bdi>'+a+'</bdi></div>').join('')}<b>${t('رمز همهٔ حساب‌ها','All PINs')} <bdi>1234</bdi></b></details></form></section>`)
 main.querySelector('form').onsubmit=async e=>{
  e.preventDefault()
  const f=e.target
  role=await repository.login(f.user.value.trim().toLowerCase(),f.pin.value)
  if(!role){f.querySelector('[role=alert]').textContent=t('نام کاربری یا رمز اشتباه است.','Check your username and PIN.');return}
  home()
 }
}
async function home(){
 screen='home'
 attempt=null
 try{
 const results=(await repository.list()).filter(r=>role===accounts[0]||r.student===role)
 if(role===accounts[0])return teacher(results)
 const done=new Set(results.map(r=>r.lesson)).size
 view(`<section class="hero box"><small>${person(role)}</small><h1>${t('درس‌های من','My lessons')}</h1>
 <p>${t(n(done)+' درس از ۳ درس تکمیل شده',done+' of 3 lessons completed')}</p><progress max="3" value="${done}"></progress></section>
 <div class="cards">${lessons.map(([name,topic],i)=>{
 const latest=results.find(r=>r.lesson===i)
 return `<article class="box"><div class="row"><small>${lessonLabel(i)}</small><span class="pill">${latest?'✓ '+scoreLabel(latest):t('۱۰ سؤال','10 questions')}</span></div>
 <h2>${title(i)}</h2><p>${t(['حال ساده','حال استمراری','گذشتهٔ ساده'][i],topic)}</p><button data-do="start" data-i="${i}">${latest?t('تلاش دوباره','Try again'):t('شروع درس','Start lesson')} &nbsp; ${t('←','→')}</button></article>`
 }).join('')}</div>`)
 }catch{view(t('ذخیره‌سازی مرورگر را فعال کن و دوباره وارد شو.','Enable local storage and sign in again.'))}
}
function review(r){
 return lessons[r.lesson][2].map(([q,correct],i)=>`<div class="answer"><b dir="ltr" lang="en">${i+1}. ${q}</b><div>${r.answers[i]===correct?'✓ <bdi>'+correct+'</bdi>':'✗ <bdi>'+r.answers[i]+'</bdi> · '+t('پاسخ درست','Correct answer')+' <bdi>'+correct+'</bdi>'}</div></div>`).join('')
}
function teacher(results){
 view(`<small>${t('پنل معلم','Teacher')}</small><h1>${t('بررسی تکالیف','Homework review')}</h1><p>${t('تمرین‌های تکمیل‌شدهٔ هر دانش‌آموز، از جدید به قدیم','Completed lessons by student · Latest first')}</p>
 ${accounts.slice(1).map(id=>{
 const rows=results.filter(r=>r.student===id)
 const count=new Set(rows.map(r=>r.lesson)).size
 return `<section class="box report"><div class="row"><h2>${person(id)}</h2><span class="pill">${t(n(count)+' از ۳ درس',count+' / 3 completed')}</span></div>
 ${rows.length?rows.map(r=>`<details><summary>${lessonLabel(r.lesson)} · ${title(r.lesson)} <strong>${scoreLabel(r)}</strong><time>${new Date(r.date).toLocaleString(t('fa-IR','en-GB'))}</time></summary>${review(r)}</details>`).join(''):'<p>'+t('هنوز تمرینی تحویل نداده است.','No submissions yet.')+'</p>'}</section>`
 }).join('')}`)
}
function resultView(r){
 screen='result';lastResult=r
 view(`<section class="box quiz"><small>${lessonLabel(r.lesson)} ${t('تکمیل شد','complete')}</small><h1>${scoreLabel(r)}</h1><p>${t('پاسخ‌هایت ذخیره شدند.','Your answers have been saved.')}</p><button data-do="home">${t('بازگشت به درس‌ها','Back to lessons')}</button><h2>${t('مرور پاسخ‌ها','Answer review')}</h2>${review(r)}</section>`)
}
function question(){
 screen='question'
 const {lesson:i,index:j,answers}=attempt
 const [name,,questions]=lessons[i], [prompt,...options]=questions[j]
 const shift=[2,0,1,1,2,0,2,1,0,2][(i+j)%10]
 options.push(...options.splice(0,shift))
 view(`<section class="box quiz"><div class="row"><small>${lessonLabel(i)} · ${title(i)}</small><b><bdi dir="ltr">${n(j+1)} / ${n(10)}</bdi></b></div>
 <progress max="10" value="${j+1}"></progress><p>${t('کلمهٔ درست را انتخاب کن.','Choose the correct word.')}</p><h2 dir="ltr" lang="en">${prompt}</h2>
 ${options.map((a,k)=>`<button class="option" dir="ltr" lang="en" aria-pressed="${answers[j]===a}" data-do="pick"><span>${'ABC'[k]}</span>${a}</button>`).join('')}
 <div class="row bottom"><button class="light" data-do="back">${j?t('قبلی','Back'):t('خروج از درس','Exit lesson')}</button>
 <button data-do="next" ${answers[j]?'':'disabled'}>${j===9?t('ثبت پاسخ‌ها','Submit'):t('بعدی ←','Next →')}</button></div></section>`)
}
document.addEventListener('click',async e=>{
 const b=e.target.closest('[data-do]')
 if(!b)return
 switch(b.dataset.do){
 case 'lang':{
 const form=main.querySelector('form')
 fa=!fa
 localStorage.setItem('language',t('fa','en'))
 if(screen==='login'){
 login()
 const next=main.querySelector('form')
 next.user.value=form.user.value;next.pin.value=form.pin.value
 return
 }
 if(screen==='question')return question()
 if(screen==='result')return resultView(lastResult)
 return home()
 }
 case 'logout':return login()
 case 'home':return home()
 case 'start':attempt={lesson:+b.dataset.i,index:0,answers:[]};return question()
 case 'pick':
 attempt.answers[attempt.index]=b.lastChild.textContent
 main.querySelectorAll('.option').forEach(el=>el.setAttribute('aria-pressed',el===b))
 main.querySelector('[data-do=next]').disabled=false
 return
 case 'back':if(attempt.index===0)return home();attempt.index--;return question()
 case 'next':
 if(attempt.index<9){attempt.index++;return question()}
 b.disabled=true
 try{
 const r=await repository.submit(attempt.lesson,attempt.answers)
 attempt=null
 resultView(r)
 }catch{b.disabled=false;document.querySelector('#error').textContent=t('ذخیره نشد. تنظیمات مرورگر را بررسی کن.','Could not save. Check browser storage and retry.')}
 }
})
login()
