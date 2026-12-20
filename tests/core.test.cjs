const test=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'../public/app.js'),'utf8').replace(/if\(role\)home\(\);else login\(\);\s*$/,'');
const lessons=fs.readFileSync(path.join(__dirname,'../public/lessons.js'),'utf8');
function harness(storageError=false){
 const makeStorage=()=>{const store=new Map();return {getItem:k=>store.get(k)??null,setItem:(k,v)=>{if(storageError)throw Error('quota');store.set(k,v)},removeItem:k=>store.delete(k)}};
 const c=vm.createContext({document:{querySelector:()=>({}),addEventListener:()=>{}},localStorage:makeStorage(),sessionStorage:makeStorage(),console});
 vm.runInContext(lessons+'\n'+src,c);
 return {c,run:code=>vm.runInContext(code,c)};
}
test('all PIN digit systems and case-insensitive accounts',async()=>{
 const {run}=harness();
 assert.equal(await run("repository.login('  STUD1  ','۱۲۳۴')"),'mohammad.zare');
 assert.equal(await run("repository.login('stud2','١٢٣٤')"),'reza.sinaei');
 assert.equal(await run("repository.login('hrad','1234')"),'Hossein Nokte Rad');
 assert.equal(await run("repository.login('stud2','1235')"),null);
 assert.equal(await run("repository.login('mohammad.zare','1234')"),null);
});
test('grade every lesson precisely and reject invalid attempts',()=>{
 const {run}=harness();
 run("role='mohammad.zare'");
 for(let i=0;i<3;i++)assert.equal(run("repository.submit("+i+",lessons["+i+"][2].map(q=>q[1])).score"),10);
 assert.equal(run("repository.list().length"),3);
 assert.throws(()=>run("repository.submit(0,[])"),/Incomplete/);
 assert.throws(()=>run("repository.submit(99,[])"),/Invalid/);
 run("role=teacherId");
 assert.throws(()=>run("repository.submit(0,lessons[0][2].map(q=>q[1]))"),/Invalid/);
});
test('bad records are ignored and saved scores recalculated',()=>{
 const {run}=harness();
 run("localStorage.setItem(STORAGE_KEY,JSON.stringify([{student:'<script>',lesson:0,answers:[],date:Date.now()},{student:'mohammad.zare',lesson:0,answers:lessons[0][2].map(q=>q[1]),score:999,date:Date.now()}]))");
 assert.equal(run("repository.list().length"),1);
 assert.equal(run("repository.list()[0].score"),10);
 run("localStorage.setItem(STORAGE_KEY,'{broken')");
 assert.equal(run("repository.list().length"),0);
 assert.equal(run("storageWarning"),true);
});
test('per-student drafts are isolated and validated',()=>{
 const {run}=harness();
 run("role='mohammad.zare';attempt={lesson:0,index:1,answers:['walks',null,null,null,null,null,null,null,null,null]};saveDraft()");
 assert.equal(run("getDraft().index"),1);
 run("role='reza.sinaei'");
 assert.equal(run("getDraft()"),null);
 run("attempt={lesson:1,index:2,answers:Array(10).fill(null)};saveDraft();role='mohammad.zare'");
 assert.equal(run("getDraft().lesson"),0);
 run("role='reza.sinaei'");
 assert.equal(run("getDraft().lesson"),1);
});
test('failed storage writes preserve session results without claiming persistence',()=>{
 const {run}=harness(true);
 run("role='mohammad.zare'");
 assert.equal(run("repository.submit(0,lessons[0][2].map(q=>q[1])).persisted"),false);
 assert.equal(run("repository.list().length"),1);
 assert.equal(run("repository.submit(1,lessons[1][2].map(q=>q[1])).persisted"),false);
 assert.equal(run("repository.list().length"),2);
});
test('escaping dynamic HTML text',()=>{
 const {run}=harness();
 assert.equal(run("esc('<script>alert(1)</script>')"),'&lt;script&gt;alert(1)&lt;/script&gt;');
});
test('each grammar question has unique choices and two language explanations',()=>{
 const {run}=harness();
 assert.equal(run("lessons.length"),3);
 assert.equal(run("lessons.every((lesson,i)=>lesson[2].length===10&&lesson[2].every((q,j)=>q.length===4&&new Set(q.slice(1)).size===3&&explanations[i][j].length===2&&explanations[i][j].every(text=>typeof text==='string'&&text.length>10)))"),true);
});
test('sparse and tampered submissions are rejected',()=>{
 const {run}=harness();
 run("role='mohammad.zare'");
 assert.throws(()=>run("repository.submit(0,Array(10))"),/Incomplete/);
 assert.throws(()=>run("repository.submit(0,Array(10).fill('<img>'))"),/Incomplete/);
});
test('review output contains explanations for mistakes and not for correct answers',()=>{
 const {run}=harness();
 run("role='mohammad.zare';fa=false");
 const html=run("review(repository.submit(0,lessons[0][2].map((q,i)=>i===0?q[2]:q[1])))");
 assert.match(html,/With she in the present simple/);
 assert.equal((html.match(/class="grammar-note"/g)||[]).length,1);
 assert.equal((html.match(/class="answer correct"/g)||[]).length,9);
});
test('teacher lesson analytics use latest attempt per learner and ignore repeat attempts',()=>{
 const {run}=harness();
 run("role='mohammad.zare';repository.submit(0,lessons[0][2].map(q=>q[1]));repository.submit(0,lessons[0][2].map(q=>q[2]));role='reza.sinaei';repository.submit(0,lessons[0][2].map(q=>q[1]));");
 assert.equal(run("summarizeClass(repository.list())[0].completed"),2);
 assert.equal(run("summarizeClass(repository.list())[0].average"),50);
 assert.equal(run("summarizeClass(repository.list())[1].average"),null);
});
