'use strict';

const main = document.querySelector('main');
const header = document.querySelector('header');
const footer = document.querySelector('footer');
const STORAGE_KEY = 'darsbar.demo.v2';
const SESSION_KEY = 'darsbar.demo.session';
const DRAFT_KEY = 'darsbar.demo.draft';
const accounts = ['Hossein Nokte Rad', 'mohammad.zare', 'reza.sinaei'];
// Keep internal account IDs stable so existing results and drafts are preserved.
const usernames = ['hrad', 'stud1', 'stud2'];
const username = id => usernames[accounts.indexOf(id)] || '';
const teacherId = accounts[0];
let storageWarning = false;

function read(key, fallback, session = false) {
  try {
    const value = (session ? sessionStorage : localStorage).getItem(key);
    return value === null ? fallback : JSON.parse(value);
  } catch {
    storageWarning = true;
    return fallback;
  }
}
function write(key, value, session = false) {
  try {
    (session ? sessionStorage : localStorage).setItem(key, JSON.stringify(value));
    return true;
  } catch {
    storageWarning = true;
    return false;
  }
}
function remove(key, session = false) {
  try { (session ? sessionStorage : localStorage).removeItem(key); } catch { storageWarning = true; }
}
let fa = true;
try { fa = localStorage.getItem('language') !== 'en'; } catch { storageWarning = true; }
let role = read(SESSION_KEY, null, true);
if (!accounts.includes(role)) role = null;
let screen = 'login', attempt = null, lastResult = null, teacherFilter = 'all', historyOpen = false;
let memoryResults = [];
let volatileResults = false;
const draftKey = () => DRAFT_KEY + '.' + role;

const t = (f, e) => fa ? f : e;
const n = x => String(x).replace(/\d/g, d => fa ? '۰۱۲۳۴۵۶۷۸۹'[d] : d);
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const person = id => [t('حسین نکته راد', accounts[0]), t('محمد زارع','Mohammad Zare'), t('رضا نکته سینایی','Reza Nokte Sinaei')][accounts.indexOf(id)] || '';
const title = i => t(['برنامهٔ روزانه','همین حالا','دیروز'][i], lessons[i][0]);
const topic = i => t(['حال ساده','حال استمراری','گذشتهٔ ساده'][i], lessons[i][1]);
const lessonLabel = i => t('درس ','Lesson ') + n(i + 1);
const scoreLabel = r => t(n(r.score) + ' از ۱۰', r.score + '/10');
const dateLabel = date => new Intl.DateTimeFormat(t('fa-IR','en-GB'), {dateStyle:'medium',timeStyle:'short'}).format(date);
const icon = (name, size = 20) => {
  const paths = {
    globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/>',
    book:'<path d="M4 5c3-1 6 0 8 2v14c-2-2-5-3-8-2zM20 5c-3-1-6 0-8 2v14c2-2 5-3 8-2z"/>',
    logout:'<path d="M10 17l5-5-5-5M4 12h11M13 4h7v16h-7"/>',
    clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    check:'<path d="m5 12 4 4L19 6"/>',
    grid:'<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><rect x="14" y="14" width="6" height="6" rx="1"/>',
    users:'<circle cx="10" cy="8" r="3"/><path d="M4 20v-2a6 6 0 0 1 12 0v2M17 5a3 3 0 0 1 0 6M20 20v-2a6 6 0 0 0-3-5"/>',
    target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    history:'<path d="M3 12a9 9 0 1 1 3 7M3 6v6h6M12 8v5l3 2"/>',
    eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
    alert:'<circle cx="12" cy="12" r="9"/><path d="M12 7v6M12 16h.01"/>',
    chevron:'<path d="m9 18 6-6-6-6"/>',
    arrow:'<path d="M5 12h14m-6-6 6 6-6 6"/>',
    close:'<path d="m6 6 12 12M18 6 6 18"/>',
  };
  return '<svg class="icon '+(name==='arrow'||name==='chevron'?'directional':'')+'" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+paths[name]+'</svg>';
};
const brand = () => '<span class="brand-mark">'+icon('book',24)+'</span><span class="brand-word">'+t('درس‌بار','Darsbar')+'</span>';
const validLesson = i => Number.isInteger(i) && i >= 0 && i < lessons.length;
function validResult(r) {
  return r && accounts.slice(1).includes(r.student) && validLesson(r.lesson) &&
    Array.isArray(r.answers) && r.answers.length === lessons[r.lesson][2].length &&
    lessons[r.lesson][2].every((q,i) => q.slice(1).includes(r.answers[i])) &&
    Number.isFinite(r.date) && r.date >= 0 && r.date < 8.64e15;
}
function normalizeResults(value) {
  if (!Array.isArray(value)) { storageWarning=true;return []; }
  const valid=value.filter(validResult);
  if(valid.length!==value.length)storageWarning=true;
  return valid.map(r => ({
    ...r, score:r.answers.filter((a,i) => a === lessons[r.lesson][2][i][1]).length
  })).sort((a,b) => b.date - a.date);
}
function getDraft() {
  const draft = read(draftKey(), null, true);
  if (!draft || draft.student !== role || !validLesson(draft.lesson) ||
      !Number.isInteger(draft.index) || draft.index < 0 ||
      draft.index >= lessons[draft.lesson][2].length || !Array.isArray(draft.answers) ||
      draft.answers.length > lessons[draft.lesson][2].length ||
      !draft.answers.every((a,i) => a === null || lessons[draft.lesson][2][i].slice(1).includes(a))) return null;
  return draft;
}
// Demo-only repository. For real students replace with authenticated server APIs.
const repository = {
  async login(name, pin) {
    const ascii = pin.replace(/[۰-۹٠-٩]/g, d => String(d.charCodeAt(0) % 16));
    return ascii === '1234' ? accounts[usernames.indexOf(name.trim().toLowerCase())] || null : null;
  },
  list() {
    return normalizeResults(volatileResults ? memoryResults : read(STORAGE_KEY, memoryResults));
  },
  submit(lesson, answers) {
    if (!accounts.slice(1).includes(role) || !validLesson(lesson)) throw new Error('Invalid student or lesson');
    const result = {student:role, lesson, answers:[...answers], date:Date.now()};
    if (!validResult(result)) throw new Error('Incomplete or invalid attempt');
    result.score = answers.filter((a,i) => a === lessons[lesson][2][i][1]).length;
    const updated = [result, ...this.list()];
    memoryResults = updated;
    const persisted = write(STORAGE_KEY, updated);
    volatileResults = !persisted;
    return {...result, persisted};
  }
};
function saveDraft() {
  if (attempt) write(draftKey(), {...attempt, student:role}, true);
}
function notice() {
  return storageWarning ? '<aside class="notice">'+icon('alert')+'<span>'+t('ذخیره‌سازی مرورگر در دسترس نیست یا داده‌های قبلی خراب شده‌اند. ممکن است با بستن صفحه، داده‌ها از بین بروند.','Browser storage is unavailable or previous data was invalid. Progress may be lost when this page closes.')+'</span></aside>' : '';
}
function themeButton() {
  const dark=document.documentElement.dataset.theme==='dark';
  const label=dark?t('حالت روشن','Light mode'):t('حالت تاریک','Dark mode');
  const shape=dark
    ? '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>'
    : '<path d="M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z"/>';
  return '<button class="icon-button theme" data-do="theme" title="'+label+'" aria-label="'+label+'"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+shape+'</svg></button>';
}
function themeColor() {
  document.querySelector('meta[name=theme-color]').content=document.documentElement.dataset.theme==='dark'?'#0c0e1c':'#f6f6ff';
}
function view(html, {focus=true} = {}) {
  document.documentElement.lang = t('fa','en');
  document.documentElement.dir = t('rtl','ltr');
  document.title = t('درس‌بار | تمرین انگلیسی','Darsbar | English practice');
  document.querySelector('.skip').textContent = t('رفتن به محتوای اصلی','Skip to main content');
  header.innerHTML = '<div class="topbar"><button class="brand" data-do="'+(role?'home':'login')+'" aria-label="'+t('درس‌بار، صفحهٔ اصلی','Darsbar home')+'">'+brand()+'</button><div class="header-actions">'+themeButton()+'<button class="icon-button language" data-do="lang" aria-label="'+t('تغییر زبان به انگلیسی','Switch language to Persian')+'">'+icon('globe')+'<span>'+t('EN','فارسی')+'</span></button>'+(role?'<span class="user-chip"><span class="avatar">'+esc(person(role).charAt(0))+'</span><span><b>'+esc(person(role))+'</b><small>'+ (role===teacherId?t('معلم','Teacher'):t('دانش‌آموز','Student'))+'</small></span></span><button class="icon-button logout" data-do="logout" aria-label="'+t('خروج','Sign out')+'">'+icon('logout')+'<span>'+t('خروج','Sign out')+'</span></button>':'')+'</div></div>';
  themeColor();
  main.innerHTML = notice() + html;
  main.removeAttribute('aria-busy');
  enterPage();
  footer.innerHTML = '<span>'+t('درس‌بار · نسخهٔ آزمایشی','Darsbar · Prototype')+' <bdi dir="ltr" style="display:inline-block;padding:2px 8px;border-radius:999px;background:var(--primary-soft);color:var(--primary-dark);font-weight:700">v0.1.0</bdi></span><span>'+t('داده‌ها فقط در همین مرورگر ذخیره می‌شوند.','Data is stored in this browser only.')+'</span>';
  if (focus) { window.scrollTo(0,0); main.focus({preventScroll:true}); }
}
function login(preserved = {}) {
  role = null; attempt = null; screen = 'login';
  view('<section class="login-panel"><div class="login-art"><div class="art-copy"><span class="art-mark">'+icon('book',24)+'</span><h2>'+t('هر روز، یک قدم جلوتر.','A little better every day.')+'</h2><p>'+t('تمرین‌های کوتاه برای ساختن عادت‌های بزرگ.','Small lessons. Lasting progress.')+'</p></div></div><div class="login-content"><form novalidate><span class="eyebrow">'+t('یادگیری زبان انگلیسی','English learning')+'</span><h1>'+t('خوش اومدی!','Welcome back.')+'</h1><p class="muted">'+t('برای ادامه، وارد حساب درس‌بارت شو.','Sign in to pick up where you left off.')+'</p><label for="username">'+t('نام کاربری','Username')+'</label><input id="username" dir="ltr" name="user" autocomplete="username" autocapitalize="none" spellcheck="false" placeholder="'+t('نام کاربری را وارد کن','Enter your username')+'" required><label for="pin">'+t('رمز ورود','PIN')+'</label><div class="password-field"><input id="pin" dir="ltr" name="pin" type="password" inputmode="numeric" maxlength="4" autocomplete="current-password" placeholder="'+t('رمز چهاررقمی','4-digit PIN')+'" required><button type="button" class="password-toggle" data-do="show-pin" aria-label="'+t('نمایش رمز','Show PIN')+'" aria-pressed="false">'+icon('eye')+'</button></div><p class="form-error" role="alert"></p><button class="primary full" type="submit">'+t('ورود به درس‌بار','Sign in')+icon('arrow')+'</button><details class="demo"><summary>'+t('حساب‌های آزمایشی','Demo accounts')+'</summary><p>'+t('برای پر کردن فرم، یک حساب را انتخاب کن.','Select an account to fill the form.')+'</p>'+usernames.map((a,i)=>'<button type="button" class="demo-user" data-do="demo" data-i="'+i+'"><span>'+ (i?t('دانش‌آموز','Student'):t('معلم','Teacher'))+'</span><bdi>'+esc(a)+'</bdi>'+icon('arrow',15)+'</button>').join('')+'<p class="demo-pin">'+t('رمز همهٔ حساب‌ها:','All PINs:')+' <bdi>1234</bdi></p></details></form></div></section>');
  const form = main.querySelector('form');
  form.elements.user.value = preserved.user || '';
  form.elements.pin.value = preserved.pin || '';
  form.querySelector('details').open = !!preserved.open;
  form.onsubmit = async e => {
    e.preventDefault();
    const error = form.querySelector('[role=alert]');
    const submit = form.querySelector('[type=submit]');
    for(const input of [form.elements.user, form.elements.pin])input.removeAttribute('aria-invalid');
    if (!form.elements.user.value.trim() || !form.elements.pin.value) {
      error.textContent = t('نام کاربری و رمز را وارد کن.','Enter your username and PIN.');
      const missing=!form.elements.user.value.trim()?form.elements.user:form.elements.pin;
      missing.setAttribute('aria-invalid','true');missing.focus();
      return;
    }
    submit.disabled = true;
    try {
      const account = await repository.login(form.elements.user.value,form.elements.pin.value);
      if (!account) { error.textContent = t('نام کاربری یا رمز اشتباه است.','Incorrect username or PIN.'); form.elements.pin.setAttribute('aria-invalid','true');form.elements.pin.focus();return; }
      role = account;
      write(SESSION_KEY, role, true);
      historyOpen = false;
      teacherFilter = 'all';
      home();
    } finally { submit.disabled = false; }
  };
}
function statsCard(label, value, iconName, color) {
  return '<article class="stat"><span class="stat-icon '+color+'">'+icon(iconName)+'</span><div><span class="muted">'+label+'</span><strong>'+value+'</strong></div></article>';
}
function studentHome(results) {
  const draft = getDraft();
  const done = new Set(results.map(r=>r.lesson)).size;
  const avg = results.length ? n(Math.round(results.reduce((sum,r)=>sum+r.score,0)/results.length*10))+'%' : '—';
  view('<div class="dashboard-title"><div><span class="eyebrow">'+t('داشبورد دانش‌آموز','Student dashboard')+'</span><h1>'+t('سلام، ','Hi, ')+esc(person(role))+'!</h1><p class="muted">'+t('آماده‌ای امروز کمی انگلیسی تمرین کنیم؟','Ready for a little English practice today?')+'</p></div></div><section class="hero"><div class="hero-content"><span class="hero-kicker">'+icon('target')+t('مسیر یادگیری من','My learning journey')+'</span><h2>'+t('قدم بعدی، پیشرفت بیشتر','Your next step starts here.')+'</h2><p>'+t(n(done)+' درس از '+n(lessons.length)+' درس را تکمیل کرده‌ای.',done+' of '+lessons.length+' lessons completed.')+'</p><div class="progress-label"><span>'+t('پیشرفت کلی','Overall progress')+'</span><b>'+n(Math.round(done/lessons.length*100))+'%</b></div><progress max="'+lessons.length+'" value="'+done+'" aria-label="'+t('پیشرفت کلی','Overall progress')+'"></progress></div><div class="hero-art" aria-hidden="true"></div></section><div class="stats">'+statsCard(t('درس‌های تکمیل شده','Lessons completed'),n(done)+' / '+n(lessons.length),'check','mint')+statsCard(t('میانگین نمره','Average score'),avg,'target','lilac')+statsCard(t('تعداد تمرین‌ها','Attempts'),n(results.length),'history','amber')+'</div>'+(draft?'<aside class="resume"><div><b>'+t('یک درس نیمه‌تمام داری','You have an unfinished lesson')+'</b><p>'+esc(title(draft.lesson))+' · '+t('سؤال ','Question ')+n(draft.index+1)+'</p></div><button class="primary" data-do="resume">'+t('ادامهٔ تمرین','Resume')+icon('arrow')+'</button></aside>':'')+'<div class="section-head"><div><h2>'+t('درس‌های من','My lessons')+'</h2><p class="muted">'+t('یکی از درس‌ها را انتخاب کن.','Choose a lesson to practice.')+'</p></div><span class="count">'+n(lessons.length)+' '+t('درس','lessons')+'</span></div><div class="lesson-grid">'+lessons.map(([name,topicName,questions],i)=>{
    const latest=results.find(r=>r.lesson===i);
    const cls=['mint','amber','lilac'][i%3];
    return '<article class="lesson-card"><div class="lesson-top"><span class="lesson-icon '+cls+'">'+icon(['book','clock','history'][i%3],25)+'</span>'+(latest?'<span class="badge success">'+icon('check',15)+scoreLabel(latest)+'</span>':'<span class="badge neutral">'+t('آمادهٔ شروع','Not started')+'</span>')+'</div><span class="lesson-number">'+lessonLabel(i)+'</span><h3>'+esc(title(i))+'</h3><p class="muted">'+esc(topic(i))+'</p><div class="lesson-meta">'+icon('grid',16)+n(questions.length)+' '+t('سؤال','questions')+'</div><button class="'+(latest?'secondary':'primary')+' full" data-do="start" data-i="'+i+'">'+(latest?t('تلاش دوباره','Try again'):t('شروع درس','Start lesson'))+icon('arrow')+'</button></article>';
  }).join('')+'</div><div class="section-head history-head"><div><h2>'+t('تاریخچهٔ تمرین‌ها','Practice history')+'</h2><p class="muted">'+t('نتیجهٔ تلاش‌های قبلی‌ات را مرور کن.','Review your previous attempts.')+'</p></div></div><section class="history-list">'+(results.length?results.slice(0,historyOpen?results.length:5).map(resultRow).join('')+(results.length>5?'<button class="secondary full" data-do="history">'+(historyOpen?t('نمایش کمتر','Show less'):t('همهٔ تمرین‌ها','View all attempts'))+'</button>':''):'<div class="empty">'+icon('history',28)+'<p>'+t('هنوز تمرینی ثبت نشده است.','No attempts yet.')+'</p></div>')+'</section>');
}
function home() {
  if (!role) return login();
  screen='home'; attempt=null;
  const results=repository.list();
  if (role===teacherId) teacher(results);
  else studentHome(results.filter(r=>r.student===role));
}
function resultRow(r) {
  return '<details class="result-row"><summary><div class="result-title"><span class="mini-icon">'+icon('book',18)+'</span><span><b>'+esc(title(r.lesson))+'</b><small>'+esc(dateLabel(r.date))+'</small></span></div><span class="result-score">'+scoreLabel(r)+'</span>'+icon('chevron',16)+'</summary><div class="review-list">'+review(r)+'</div></details>';
}
function review(r) {
  return lessons[r.lesson][2].map(([q,correct],i) => {
    const ok=r.answers[i]===correct;
    return '<div class="answer '+(ok?'correct':'incorrect')+'"><span class="answer-icon">'+icon(ok?'check':'close',17)+'</span><div><b dir="ltr" lang="en">'+(i+1)+'. '+esc(q)+'</b><p><span>'+t('پاسخ شما: ','Your answer: ')+'</span><bdi>'+esc(r.answers[i])+'</bdi>'+(!ok?' <span class="correct-text">· '+t('پاسخ درست: ','Correct: ')+'<bdi>'+esc(correct)+'</bdi></span>':'')+'</p>'+(!ok?'<p class="grammar-note">'+esc(t(...explanations[r.lesson][i]))+'</p>':'')+'</div></div>';
  }).join('');
}
function summarizeClass(results) {
  return lessons.map((_,lesson) => {
    const latest=accounts.slice(1).map(id=>results.find(r=>r.student===id&&r.lesson===lesson)).filter(Boolean);
    return {lesson, completed:latest.length, total:accounts.length-1, average:latest.length?Math.round(latest.reduce((sum,r)=>sum+r.score*10,0)/latest.length):null};
  });
}
function classBreakdown(results) {
  return '<section class="lesson-overview"><div class="section-head"><div><h2>'+t('وضعیت هر درس','Progress by lesson')+'</h2><p class="muted">'+t('بر اساس آخرین تلاش هر دانش‌آموز','Based on each student’s latest attempt')+'</p></div></div><div class="lesson-overview-list">'+summarizeClass(results).map(item=>'<article class="overview-row"><div class="overview-lesson"><span class="mini-icon '+['mint','amber','lilac'][item.lesson]+'">'+icon('book',18)+'</span><div><h3>'+esc(title(item.lesson))+'</h3><span class="muted">'+esc(topic(item.lesson))+'</span></div></div><div class="overview-progress"><div class="progress-label"><span>'+n(item.completed)+' / '+n(item.total)+' '+t('دانش‌آموز','students')+'</span></div><progress max="'+item.total+'" value="'+item.completed+'" aria-label="'+esc(title(item.lesson))+'"></progress></div><div class="overview-score"><span class="muted">'+t('میانگین','Average')+'</span><b>'+(item.average===null?'—':n(item.average)+'%')+'</b></div></article>').join('')+'</div></section>';
}
function teacher(results) {
  const students=accounts.slice(1);
  const completed=students.reduce((sum,id)=>sum+new Set(results.filter(r=>r.student===id).map(r=>r.lesson)).size,0);
  const avg=results.length?n(Math.round(results.reduce((sum,r)=>sum+r.score,0)/results.length*10))+'%':'—';
  view('<div class="dashboard-title"><div><span class="eyebrow">'+t('داشبورد معلم','Teacher dashboard')+'</span><h1>'+t('بررسی تکالیف','Homework review')+'</h1><p class="muted">'+t('پیشرفت دانش‌آموزان و نتایج تمرین‌ها در یک نگاه.','Student progress and practice results at a glance.')+'</p></div><button class="secondary refresh" data-do="home">'+icon('history',18)+t('به‌روزرسانی','Refresh')+'</button></div><div class="stats">'+statsCard(t('دانش‌آموزان','Students'),n(students.length),'users','mint')+statsCard(t('تمرین‌های ثبت‌شده','Submissions'),n(results.length),'book','amber')+statsCard(t('میانگین نمره','Average score'),avg,'target','lilac')+'</div><section class="teacher-overview"><div><h2>'+t('پیشرفت کلاس','Class progress')+'</h2><p class="muted">'+t(n(completed)+' از '+n(students.length*lessons.length)+' درس تکمیل شده است.',completed+' of '+students.length*lessons.length+' assigned lessons completed.')+'</p></div><div class="class-progress"><strong>'+n(Math.round(completed/(students.length*lessons.length)*100))+'%</strong><progress value="'+completed+'" max="'+students.length*lessons.length+'" aria-label="'+t('پیشرفت کلاس','Class progress')+'"></progress></div></section>'+classBreakdown(results)+'<div class="section-head"><div><h2>'+t('دانش‌آموزان','Students')+'</h2><p class="muted">'+t('برای مرور پاسخ‌ها، روی هر تمرین بزن.','Open any submission to review answers.')+'</p></div><label class="filter"><span class="sr-only">'+t('فیلتر دانش‌آموز','Filter students')+'</span><select id="student-filter"><option value="all">'+t('همهٔ دانش‌آموزان','All students')+'</option>'+students.map((id,i)=>'<option value="'+esc(id)+'" '+(teacherFilter===id?'selected':'')+'>'+esc(person(id))+'</option>').join('')+'</select></label></div><div class="student-list">'+students.filter(id=>teacherFilter==='all'||teacherFilter===id).map(id=>{
    const rows=results.filter(r=>r.student===id);
    const count=new Set(rows.map(r=>r.lesson)).size;
    return '<section class="student-card"><div class="student-card-head"><div class="student-ident"><span class="student-avatar">'+esc(person(id).charAt(0))+'</span><div><h3>'+esc(person(id))+'</h3><p class="muted"><bdi>'+esc(username(id))+'</bdi></p></div></div><div class="student-progress"><span>'+n(count)+' / '+n(lessons.length)+' '+t('درس','lessons')+'</span><progress max="'+lessons.length+'" value="'+count+'" aria-label="'+t('درس‌های تکمیل‌شده','Lessons completed')+'"></progress></div></div>'+(rows.length?rows.map(resultRow).join(''):'<div class="empty">'+icon('history')+'<span>'+t('هنوز تمرینی تحویل نداده است.','No submissions yet.')+'</span></div>')+'</section>';
  }).join('')+'</div>');
  main.querySelector('#student-filter').value=teacherFilter;
  main.querySelector('#student-filter').onchange=e=>{teacherFilter=e.target.value;teacher(results);main.querySelector('#student-filter').focus();};
}
function question() {
  if (!attempt || !validLesson(attempt.lesson)) return home();
  screen='question';
  const i=attempt.lesson,j=attempt.index,questions=lessons[i][2],total=questions.length;
  const [prompt,...options]=questions[j];
  const shift=[2,0,1,1,2,0,2,1,0,2][(i+j)%10];
  options.push(...options.splice(0,shift));
  const answered=attempt.answers.filter(Boolean).length;
  view('<div class="quiz-shell"><div class="quiz-nav"><button class="secondary" data-do="exit">'+icon('close',17)+t('خروج از درس','Exit lesson')+'</button><span class="muted">'+lessonLabel(i)+' · '+esc(title(i))+'</span></div><section class="quiz-card"><div class="quiz-top"><div><span class="eyebrow">'+t('تمرین گرامر','Grammar practice')+'</span><h1>'+t('سؤال ','Question ')+n(j+1)+' <span class="muted">/ '+n(total)+'</span></h1></div><span class="quiz-progress-count">'+icon('check')+n(answered)+' '+t('پاسخ داده شده','answered')+'</span></div><progress max="'+total+'" value="'+answered+'" aria-label="'+t('تعداد پاسخ‌ها','Answered questions')+'"></progress><p class="question-instruction">'+t('گزینهٔ درست را انتخاب کن.','Choose the correct word.')+'</p><h2 class="question-prompt" dir="ltr" lang="en">'+esc(prompt)+'</h2><div class="options">'+options.map((a,k)=>'<button class="option" dir="ltr" lang="en" aria-pressed="'+(attempt.answers[j]===a)+'" data-do="pick" data-choice="'+esc(a)+'"><span class="choice-letter">'+('ABC'[k])+'</span><span>'+esc(a)+'</span><span class="choice-check">'+icon('check',19)+'</span></button>').join('')+'</div><div class="question-actions"><button class="secondary" data-do="back" '+(j===0?'disabled':'')+'>'+t('قبلی','Previous')+'</button><button class="primary" data-do="next" '+(attempt.answers[j]?'':'disabled')+'>'+(j===total-1?t('ثبت پاسخ‌ها','Submit answers'):t('سؤال بعدی','Next question'))+icon('arrow')+'</button></div><p class="form-error" id="quiz-error" role="alert"></p></section><nav class="question-nav" aria-label="'+t('سؤال‌ها','Questions')+'">'+questions.map((_,k)=>'<button class="dot '+(attempt.answers[k]?'answered ':'')+(k===j?'current':'')+'" data-do="jump" data-i="'+k+'" '+(k===j?'aria-current="step"':'')+' aria-label="'+t('سؤال ','Question ')+n(k+1)+(attempt.answers[k]?t('، پاسخ داده شده',', answered'):'')+'">'+n(k+1)+'</button>').join('')+'</nav></div>');
}
function selectAnswer(choice) {
  if (!attempt || screen!=='question') return;
  if (!lessons[attempt.lesson][2][attempt.index].slice(1).includes(choice)) return;
  attempt.answers[attempt.index]=choice;
  saveDraft();
  main.querySelectorAll('.option').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.choice===choice)));
  main.querySelector('[data-do=next]').disabled=false;
  const answered=attempt.answers.filter(Boolean).length;
  main.querySelector('progress').value=answered;
  main.querySelector('.quiz-progress-count').innerHTML=icon('check')+n(answered)+' '+t('پاسخ داده شده','answered');
  const current=main.querySelector('.dot.current');
  current.classList.add('answered');
  current.setAttribute('aria-label',t('سؤال ','Question ')+n(attempt.index+1)+t('، پاسخ داده شده',', answered'));
}
function resultView(r) {
  screen='result';lastResult=r;
  const percent=r.score/lessons[r.lesson][2].length*100;
  view('<section class="result-hero"><span class="result-celebrate">'+icon('check',36)+'</span><span class="eyebrow">'+lessonLabel(r.lesson)+' · '+esc(title(r.lesson))+'</span><h1>'+t('آفرین! تمرین تمام شد.','Nice work! Lesson complete.')+'</h1><div class="score-ring" style="--score:'+percent+'%"><div><strong>'+n(r.score)+'<small> / '+n(10)+'</small></strong><span>'+t('نمرهٔ نهایی','Your score')+'</span></div></div><p class="muted">'+(r.persisted===false?t('نتیجه تنها برای این نشست در دسترس است و ذخیره نشد.','Result is available for this session, but could not be saved.'):t('پاسخ‌هایت در این مرورگر ذخیره شدند.','Your answers were saved in this browser.'))+'</p><div class="result-actions"><button class="primary" data-do="home">'+t('بازگشت به درس‌ها','Back to lessons')+icon('arrow')+'</button><button class="secondary" data-do="start" data-i="'+r.lesson+'">'+t('تمرین دوباره','Practice again')+'</button></div></section><section class="review-card"><h2>'+t('مرور پاسخ‌ها','Answer review')+'</h2><div class="review-list">'+review(r)+'</div></section>');
}
function start(i) {
  if (!role || role===teacherId || !validLesson(i)) return;
  const draft=getDraft();
  if (draft && !confirm(t('تمرین نیمه‌تمام با شروع تمرین جدید جایگزین می‌شود. ادامه می‌دهی؟','Starting a new lesson will replace your unfinished attempt. Continue?'))) return;
  attempt={lesson:i,index:0,answers:Array(lessons[i][2].length).fill(null),student:role};
  saveDraft();question();
}
function exit() { saveDraft(); home(); }
document.addEventListener('click',async e=>{
  const b=e.target.closest('button[data-do]');
  if (!b || b.disabled) return;
  switch(b.dataset.do) {
    case 'theme': {
      const root=document.documentElement;
      root.dataset.theme=root.dataset.theme==='dark'?'light':'dark';
      try {localStorage.setItem('darsbar.theme',root.dataset.theme);} catch {}
      themeColor();
      b.outerHTML=themeButton();
      header.querySelector('.theme').focus({preventScroll:true});
      return;
    }
    case 'login': return login();
    case 'lang': {
      const form=screen==='login'?main.querySelector('form'):null;
      const preserved=form?{user:form.elements.user.value,pin:form.elements.pin.value,open:form.querySelector('details').open}:{};
      fa=!fa;
      try { localStorage.setItem('language',t('fa','en')); } catch { storageWarning=true; }
      if(screen==='login')return login(preserved);
      if(screen==='question')return question();
      if(screen==='result')return resultView(lastResult);
      return home();
    }
    case 'show-pin': {
      const input=main.querySelector('#pin');
      input.type=input.type==='password'?'text':'password';
      b.setAttribute('aria-pressed',String(input.type==='text'));
      b.setAttribute('aria-label',input.type==='text'?t('پنهان کردن رمز','Hide PIN'):t('نمایش رمز','Show PIN'));
      return;
    }
    case 'demo': {
      const form=main.querySelector('form');
      form.elements.user.value=usernames[Number(b.dataset.i)]||'';
      form.elements.pin.value='1234';form.querySelector('[role=alert]').textContent='';
      form.querySelector('[type=submit]').focus();return;
    }
    case 'logout':
      if(screen==='question')saveDraft();
      remove(SESSION_KEY,true);return login();
    case 'home': return screen==='question'?exit():home();
    case 'history': historyOpen=!historyOpen; return home();
    case 'start': return start(Number(b.dataset.i));
    case 'resume': attempt=getDraft();if(attempt)return question();return home();
    case 'exit': return exit();
    case 'pick': return selectAnswer(b.dataset.choice);
    case 'jump':
      if(attempt && Number.isInteger(Number(b.dataset.i)) && Number(b.dataset.i)>=0 && Number(b.dataset.i)<lessons[attempt.lesson][2].length){
        attempt.index=Number(b.dataset.i);saveDraft();return question();
      } return;
    case 'back': if(attempt && attempt.index>0){attempt.index--;saveDraft();return question();}return;
    case 'next': {
      if(!attempt || !attempt.answers[attempt.index]) return;
      const total=lessons[attempt.lesson][2].length;
      if(attempt.index<total-1){attempt.index++;saveDraft();return question();}
      const missing=attempt.answers.findIndex(a=>!a);
      if(missing>=0){attempt.index=missing;saveDraft();question();main.querySelector('#quiz-error').textContent=t('پیش از ثبت، به همهٔ سؤال‌ها پاسخ بده.','Answer every question before submitting.');return;}
      b.disabled=true;
      try {
        const result=repository.submit(attempt.lesson,attempt.answers);
        attempt=null;remove(draftKey(),true);resultView(result);
      } catch {
        b.disabled=false;main.querySelector('#quiz-error').textContent=t('ثبت پاسخ‌ها انجام نشد. دوباره تلاش کن.','Could not submit. Please try again.');
      }
      return;
    }
  }
});
document.addEventListener('keydown',e=>{
  if(screen!=='question' || e.ctrlKey || e.metaKey || e.altKey || /input|textarea|select/i.test(e.target.tagName))return;
  const key=e.key.toLowerCase();
  const index=['1','2','3'].indexOf(key.replace(/[۰-۹٠-٩]/g,d=>String(d.charCodeAt(0)%16)));
  if(index>=0){const option=main.querySelectorAll('.option')[index];if(option){e.preventDefault();option.click();option.focus();}}
});
// The viewport clips the elastic translation so it cannot add scroll range.
let renderedScreen, entrance;
function enterPage() {
  const next = screen==='question' ? 'question-'+attempt.index : screen;
  const previous = renderedScreen;
  renderedScreen = next;
  if (previous===next || !main.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const quizStep = next.startsWith('question-') && previous?.startsWith('question-');
  entrance?.cancel();
  entrance = main.animate([
    {opacity:.55,transform:'translateY('+(quizStep?3:7)+'px)'},
    {opacity:1,transform:'translateY(0)'}
  ],{duration:quizStep?130:210,easing:'cubic-bezier(.2,.7,.25,1)'});
}

function enableBounce() {
  const page = document.querySelector('.page');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let touch, wheelTimer, distance=0, bounce;
  function pull(pixels) {
    bounce?.cancel();
    distance = 48*(1-Math.exp(-pixels/145));
    page.style.transform='translateY('+distance+'px)';
  }
  function release() {
    touch=null;
    clearTimeout(wheelTimer);
    page.style.transform='';
    if (distance && !reduced.matches) {
      bounce=page.animate([
        {transform:'translateY('+distance+'px)'},
        {transform:'translateY('+(-distance*.065)+'px)',offset:.68},
        {transform:'translateY(0)'}
      ],{duration:330,easing:'cubic-bezier(.22,.7,.35,1)'});
    }
    distance=0;
  }
  // Track only vertical pulls. Leave native scrolling, pinch zoom and form controls alone.
  window.addEventListener('touchstart',e=>{
    release();
    if (!reduced.matches && e.touches.length===1 && !e.target.closest('input,select,textarea')) {
      touch={x:e.touches[0].clientX,y:e.touches[0].clientY};
    }
  },{passive:true});
  window.addEventListener('touchmove',e=>{
    if (!touch) return;
    const {clientX:x,clientY:y}=e.touches[0];
    if (scrollY>0 || y<touch.y) {
      if (distance) release();
      else touch={x,y};
      return;
    }
    const dy=y-touch.y;
    if (dy>5 && dy>Math.abs(x-touch.x)) pull(dy-5);
  },{passive:true});
  for (const event of ['touchend','touchcancel','blur']) window.addEventListener(event,release);
  window.addEventListener('wheel',e=>{
    if (touch || reduced.matches || e.ctrlKey || e.defaultPrevented) return;
    if (scrollY>0 || e.deltaY>=0) { if(distance)release(); return; }
    if (Math.abs(e.deltaX)>-e.deltaY || e.target.closest('input,select,textarea')) return;
    const delta=Math.min(90,-e.deltaY*(e.deltaMode?16:1));
    pull(Math.min(180,distance*3+delta*.65));
    clearTimeout(wheelTimer);
    wheelTimer=setTimeout(release,85);
  },{passive:true});
  reduced.addEventListener('change',()=>{entrance?.cancel();bounce?.cancel();release();});
}
if (typeof window!=='undefined' && document.body.animate) enableBounce();
if(role)home();else login();
