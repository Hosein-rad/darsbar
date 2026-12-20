const main=document.querySelector('main'), header=document.querySelector('header')
const key='darsbar.demo.v1'
// Demo-only boundary. Replace with server sessions and authenticated requests before real use.
const repository={
 async login(name,pin){
   return (name==='student'&&pin==='2841'||name==='teacher'&&pin==='7392')?name:null
 },
 async list(){return JSON.parse(localStorage.getItem(key)||'[]')},
 async submit(lesson,answers){
   const result={student:'student',lesson,answers,score:answers.filter((a,j)=>a===lessons[lesson][2][j][1]).length,date:Date.now()}
   localStorage.setItem(key,JSON.stringify([result,...await this.list()]))
   return result
 }
}
let role=null, attempt=null
const brand='<div class="brand"><svg width="35" height="35" viewBox="0 0 36 36"><rect width="36" height="36" rx="11" fill="#087965"/><path fill="white" d="M6 9q6 0 11 4v16q-5-4-11-4zM30 9q-6 0-11 4v16q5-4 11-4z"/><circle fill="#ffdb7b" cx="18" cy="7" r="3"/></svg>Darsbar</div>'
function view(html){
 header.innerHTML=brand+(role?'<div class="row"><b>'+ (role==='teacher'?'Teacher':'Student')+'</b><button class="light" data-do="logout">Sign out</button></div>':'<span class="pill">English practice</span>')
 main.innerHTML=html+'<p id="error" role="alert"></p>'
 window.scrollTo(0,0)
}
function login(){
 role=attempt=null
 view(`<section class="login box"><div class="art"></div>
 <form><small>ENGLISH PRACTICE</small><h1>Welcome back</h1><p>Sign in to your Darsbar account.</p>
 <label>Username<input name="user" autocomplete="username" autocapitalize="none" placeholder="Enter your username" required></label>
 <label>PIN<input name="pin" type="password" inputmode="numeric" maxlength="4" autocomplete="current-password" placeholder="4-digit PIN" required></label>
 <div role="alert"></div><button>Sign in &nbsp; →</button>
 <details><summary>Demo accounts</summary>student · 2841 &nbsp; / &nbsp; teacher · 7392</details></form></section>`)
 main.querySelector('form').onsubmit=async e=>{
  e.preventDefault()
  const f=e.target
  role=await repository.login(f.user.value.trim().toLowerCase(),f.pin.value)
  if(!role){f.querySelector('[role=alert]').textContent='Check your username and PIN.';return}
  home()
 }
}
async function home(){
 attempt=null
 try{
 const results=await repository.list()
 if(role==='teacher')return teacher(results)
 const done=new Set(results.map(r=>r.lesson)).size
 view(`<section class="hero box"><small>MY ENGLISH COURSE</small><h1>My lessons</h1>
 <p>${done} of 3 lessons completed</p><progress max="3" value="${done}"></progress></section>
 <div class="cards">${lessons.map(([name,topic],i)=>{
 const latest=results.find(r=>r.lesson===i)
 return `<article class="box"><div class="row"><small>LESSON 0${i+1}</small><span class="pill">${latest?'✓ '+latest.score+'/10':'10 questions'}</span></div>
 <h2>${name}</h2><p>${topic}</p><button data-do="start" data-i="${i}">${latest?'Try again':'Start lesson'} &nbsp; →</button></article>`
 }).join('')}</div>`)
 }catch{view('<h2>Browser storage unavailable</h2>Enable local storage and sign in again.')}
}
function review(r){
 return lessons[r.lesson][2].map(([q,correct],i)=>`<div class="answer"><b>${i+1}. ${q}</b><div>${r.answers[i]===correct?'✓ '+correct:'✗ '+r.answers[i]+' · Correct answer: '+correct}</div></div>`).join('')
}
function teacher(results){
 view(`<small>TEACHER</small><h1>Homework review</h1><p>Completed lessons by student · Latest submissions first</p>
 <section class="box report"><div class="row"><h2>Student</h2><span class="pill">${new Set(results.map(r=>r.lesson)).size} / 3 completed</span></div>
 ${results.length?results.map(r=>`<details><summary>Lesson ${r.lesson+1} · ${lessons[r.lesson][0]} <strong>${r.score}/10</strong><time>${new Date(r.date).toLocaleString('en-GB')}</time></summary>${review(r)}</details>`).join(''):'<p>No submissions yet. Complete a lesson as the student in this browser.</p>'}</section>`)
}
function question(){
 const {lesson:i,index:j,answers}=attempt
 const [name,,questions]=lessons[i], [prompt,...options]=questions[j]
 const shift=[2,0,1,1,2,0,2,1,0,2][(i+j)%10]
 options.push(...options.splice(0,shift))
 view(`<section class="box quiz"><div class="row"><small>LESSON ${i+1} · ${name}</small><b>${j+1} / 10</b></div>
 <progress max="10" value="${j+1}"></progress><p>Choose the correct word.</p><h2>${prompt}</h2>
 ${options.map((a,k)=>`<button class="option" aria-pressed="${answers[j]===a}" data-do="pick"><span>${'ABC'[k]}</span>${a}</button>`).join('')}
 <div class="row bottom"><button class="light" data-do="back">${j?'Back':'Exit lesson'}</button>
 <button data-do="next" ${answers[j]?'':'disabled'}>${j===9?'Submit':'Next →'}</button></div></section>`)
}
document.addEventListener('click',async e=>{
 const b=e.target.closest('[data-do]')
 if(!b)return
 switch(b.dataset.do){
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
 view(`<section class="box quiz"><small>LESSON ${r.lesson+1} COMPLETE</small><h1>${r.score} / 10</h1><p>Your answers have been saved.</p><button data-do="home">Back to lessons</button><h2>Answer review</h2>${review(r)}</section>`)
 }catch{b.disabled=false;document.querySelector('#error').textContent='Could not save. Check browser storage and retry.'}
 }
})
login()
