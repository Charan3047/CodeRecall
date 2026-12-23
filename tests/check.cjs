// Run with node tests/check.cjs. No packages, network or Android device required.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const read=name=>fs.readFileSync(path.join(__dirname,'../app/src/main/assets',name),'utf8');
const fields={},mem={},clicks={};
let passed=0,go=true;
function field(id){
 if(!fields[id])fields[id]={id,value:'',validity:{valid:true},focus(){},querySelector(){return null},innerHTML:''};
 return fields[id];
}
const doc={body:{},getElementById:field,addEventListener(type,func){clicks[type]=func},createElement(tag){return new URL('https://example.org')}};
const local={getItem(k){return mem[k]},setItem(k,v){mem[k]=v}};
function run(){
 const win={confirm:()=>go,scrollTo(){}};
 const context={document:doc,window:win,localStorage:local,setInterval(){},clearTimeout(){},setTimeout(){}};
 vm.runInNewContext(read("deck.js")+'\n'+read("script.js"),context);
 return context;
}
function check(v,msg){assert.ok(v,msg);passed++}
let a=run(),h=a.handle,s=a.state;
check(a.deck.length===12 && a.deck.every(c=>c.length===6),'deck');
check(a.daily().length===3,'3 questions');
check(field('main').innerHTML.includes('DSA warm-up'),'home');
check(a.shift('2026-12-19',14)==='2027-01-02','year boundary');
check(a.shift('2024-02-28',1)==='2024-02-29','leap day');
h('daily');for(let i=0;i<3;i++){h('reveal');check(field('main').innerHTML.includes('<code>'),'answer'+i);h(i===1?'again':'got')}
check(a.page==='finish'&&a.streak()===1,'completion');
h('learn');h('missed');h('reveal');h('got');check(a.page==='finish','review tricky cards');
h('learn');h('all');for(let i=0;i<12;i++){h('reveal');check(field('main').innerHTML.includes('<code>'),'study '+i);h('got')}
check(a.page==='finish','full session');
h('progress');check(field('main').innerHTML.includes('12 of 12 recalled'),'progress');
h('library');h('add');
let values={name:'   ',url:'https://example.org/p/',topic:'Arrays',level:'Easy',solved:a.shift(a.day(),-4),confidence:'3',notes:'<b>test</b>'};
Object.keys(values).forEach(k=>field(k).value=values[k]);const send=()=>a.submitProblem({preventDefault(){}});
send();check(!s.problems.length,'spaces');
field('name').value='Two Sum';field('url').value='javascript:void(0)';send();check(!s.problems.length,'scheme');
field('url').value=values.url;field('solved').value=a.shift(a.day(),1);send();check(!s.problems.length,'future date');
field('solved').value=values.solved;send();check(s.problems.length===1&&a.page==='detail','add');
let id=s.problems[0].id;check(a.due(s.problems[0])===a.day(),'due today');h('notes');check(field('main').innerHTML.includes('&lt;b&gt;'),'escaped notes');
h('revised');check(s.problems[0].revisions===1&&a.due(s.problems[0])===a.shift(a.day(),4),'revision');
h('add');field('url').value='https://example.org/p';send();check(s.problems.length===1&&a.page==='form','duplicate');a.window.goBack();h('problem:'+id);h('edit');field('name').value='Pair';send();check(s.problems[0].name==='Pair'&&s.problems[0].revisions===1,'edit');
a.window.goBack();field('search').value='abc';clicks.input({target:field('search')});check(field('matches').innerHTML.includes('No matches'),'filter');h('reset');check(field('matches').innerHTML.includes('Pair'),'reset');h('theme');a=run();check(a.state.dark&&a.state.problems.length===1,'reload');a.handle('library');a.handle('problem:'+id);go=false;a.handle('delete');check(a.state.problems.length===1,'cancel delete');go=true;a.handle('delete');check(!a.state.problems.length,'delete');
console.log(passed+' logic checks passed.');
