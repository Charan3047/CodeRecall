'use strict';
// Small inline icons avoid a network or font dependency.
var icons = {
 home:'M3 10 12 3l9 7v10H15v-6H9v6H3Z',
 book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 logo:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14M8 10l-2 2 2 2m8-4 2 2-2 2',
 plus:'M5 12h14M12 5v14',right:'M9 6l6 6-6 6',arrow:'M4 12h16m-6-6 6 6-6 6',
 back:'M20 12H4m6 6-6-6 6-6',down:'M6 9l6 6 6-6',check:'M5 12l4 4L19 6',
 chart:'M4 20v-6h3v6zM11 20V4h3v16zM18 20V9h3v11z',
 stack:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
 fire:'M12 2c2 5-3 7 0 10 2-1 4-4 4-6 6 6 5 15-4 16C3 21 2 14 6 8c0 2 1 3 2 3 0-4 3-5 4-9Z',
 moon:'M20 14A9 9 0 0 1 10 3a9 9 0 1 0 10 11Z',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M19 5l-1.5 1.5m-11 11L5 19',
 code:'M7 6l-6 6 6 6M17 6l6 6-6 6M14 3l-4 18',
 list:'M9 6h12M9 12h12M9 18h12M3 6h1m-1 6h1m-1 6h1',
 bulb:'M9 17v-1a7 7 0 1 1 6 0v1H9Zm1 4h4m-2-4v-6m-2-2 2 2 2-2',
 star:'M10 3l2.5 6.5L19 12l-6.5 2.5L10 21l-2.5-6.5L1 12l6.5-2.5ZM19 2v5m-2.5-2.5h5',
 tree:'M9 3h6v6H9zM3 16h6v5H3zm12 0h6v5h-6zm-3-7v3m-6 4v-4h12v4',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6',
 outside:'M14 3h7v7m0-7L10 14m1-10H4v16h16v-7',
 cap:'M2 8l10-5 10 5-10 5zM6 10v7q6 5 12 0v-7m4-2v8'
};
function $(id){return document.getElementById(id);}
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');}
function icon(name){return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[name]+'"/></svg>';}
function btn(action,label,style,aria){
  return '<button type="button" data-do="'+esc(action)+'" class="'+(style||'')+'"'+(aria?' aria-label="'+esc(aria)+'"':'')+'>'+label+'</button>';
}
function pad(n){return n<10?'0'+n:String(n);}
function day(){var d=new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());}
function shift(date,n){var d=new Date(date+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10);}
function pretty(s){return Number(s.slice(8))+' '+months[Number(s.slice(5,7))-1]+' '+s.slice(0,4);}
var months='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
var now=day(),intervals=[0,1,2,4,7,14],key='coderecall.mobile.1',canWrite=true;
var topics=['Arrays','Strings','Linked List','Stack','Queue','Trees','Graphs','Dynamic Programming','Recursion','Binary Search','Hashing','Sorting','Sliding Window','Two Pointers','Other'];
var levels=['Easy','Medium','Hard'];
var state={problems:[],log:{},cards:{},dark:false};
function warn(){canWrite=false;$('warning').hidden=false;$('warning').textContent='Device storage is unavailable. Changes will last for this session only.';}
try{
  var saved=JSON.parse(localStorage.getItem(key)||'null');
  if(saved && Array.isArray(saved.problems) && saved.log && saved.cards)state=saved;
  else if(saved)warn();
}catch(e){warn();}
function save(){if(canWrite)try{localStorage.setItem(key,JSON.stringify(state));}catch(e){warn();}}
function due(p){return shift(p.lastRevised||p.solved,intervals[p.confidence]);}
function dueList(){return state.problems.filter(function(p){return due(p)<=now;}).sort(function(a,b){return due(a).localeCompare(due(b));});}
function lookupProblem(id){return state.problems.filter(function(p){return p.id===id;})[0];}
function logActivity(type){
  var rec=state.log[now]||(state.log[now]={reviews:0,cards:0});
  rec[type]++;save();
}
function streak(){
  var date=state.log[now]?now:shift(now,-1),n=0;
  while(state.log[date]){n++;date=shift(date,-1);}return n;
}
var toastTimer;
function toast(message){
  clearTimeout(toastTimer);$('toast').textContent=message;$('toast').hidden=false;
  toastTimer=setTimeout(function(){$('toast').hidden=true;},2600);
}
var page='home',activeId='',sourcePage='home',session=[],sessionTitle='',returnPage='home',pos=0,correct=0,revealed=false,notesShown=false;
var query='',filterTopic='',filterLevel='',sort='Newest first';
var nav=[['home','Today','home'],['library','Problems','list'],['add','','plus'],['learn','Learn','book'],['progress','Progress','chart']];
function renderHeader(){
  document.body.className=state.dark?'dark':'';
  var sub={form:activeId?'Edit problem':'Add a problem',detail:'Problem details',study:sessionTitle,finish:'Session summary',queue:'Revision queue'};
  var label=sub[page];
  var brand='<div class="brand"><div class="logo">'+icon('logo')+'</div>Code<span>Recall</span></div>';
  $('top').innerHTML=(label?'<div class="row">'+btn('back',icon('back'),'round','Go back')+'<b class="headtitle">'+esc(label)+'</b></div>':brand)+
      '<div class="row">'+(label?'':btn('progress',icon('fire')+streak(),'pill flame',streak()+' day streak'))+
      btn('theme',icon(state.dark?'sun':'moon'),'round',state.dark?'Use light theme':'Use dark theme')+'</div>';
  $('tabs').hidden=!!label;
  $('tabs').innerHTML='<div class="tabbar">'+nav.map(function(t){
    return btn(t[0],icon(t[2])+t[1],t[0]==='add'?'fab':page===t[0]?'active':'',t[1]||'Add problem');
  }).join('')+'</div>';
  var current=$('tabs').querySelector('.active');if(current)current.setAttribute('aria-current','page');
}
function week(){
  var first=shift(now,-((new Date(now+'T12:00:00Z').getUTCDay()+6)%7)),n=0;
  var days=['M','T','W','T','F','S','S'].map(function(letter,i){
    var d=shift(first,i),done=!!state.log[d];if(done)n++;
    return '<div class="day'+(done?' done':'')+(d===now?' now':'')+'" aria-label="'+pretty(d)+(done?', studied':'')+'">'+letter+'<i>'+(done?icon('check'):Number(d.slice(8)))+'</i></div>';
  }).join('');
  return '<div class="panel week"><div class="spread"><b>This week</b><span>'+n+' of 7 days active</span></div><div class="row days">'+days+'</div></div>';
}
function title(name,action,label){return '<div class="title"><h2>'+name+'</h2>'+(action?btn(action,label||'See all'):'')+'</div>';}
function tile(i){return '<span class="square tone'+(i%5)+'">'+icon(['code','search','stack','tree','bulb'][i%5])+'</span>';}
function line(action,i,name,sub,badge){
  return btn(action,tile(i)+'<span class="grow"><b>'+esc(name)+'</b><small>'+esc(sub)+'</small></span>'+(badge||'')+icon('right'),'line');
}
function badge(text,c){return '<span class="badge '+c+'">'+esc(text)+'</span>';}
function problemRow(p){
  var d=due(p),sub=p.topic+' · '+(d===now?'Due today':d<now?'Overdue · '+pretty(d):'Next '+pretty(d));
  return line('problem:'+p.id,topics.indexOf(p.topic),p.name,sub,badge(p.difficulty,p.difficulty.toLowerCase()));
}
function cardRow(i){
  var c=deck[i],rate=state.cards[i];
  return line('card:'+i,i,c[1],c[0],rate?badge(rate.ok?'Recalled':'Review',rate.ok?'got':'again'):'');
}
function empty(name,desc,action,label){
  return '<section class="panel empty"><div class="square">'+icon('book')+'</div><h3>'+name+'</h3><p>'+desc+'</p>'+btn(action,label,'ghost full')+'</section>';
}
function daily(){
  var index=(Math.floor(Date.parse(now+'T12:00:00Z')/86400000)*3)%deck.length;
  return [index,index+1,index+2];
}
function remaining(){return daily().filter(function(i){return !state.cards[i]||state.cards[i].day!==now;});}
function home(){
  var list=dueList(),left=remaining().length;
  var h='<section class="hero"><img class="owl" alt="" src="owl.svg"><div class="copy"><div class="eyebrow">'+icon('star')+'Daily practice</div><h1>'+(left?'DSA warm-up':'Goal reached!')+'</h1><p>'+(left?'3 flashcards · 5 min':'3 cards practised today')+'</p>'+
    btn('daily',(left===3?'Start session':left?'Continue':'Practise again')+icon('arrow'),'light')+'</div></section>'+week();
  if(list.length)h+=title('Due for revision','queue','View all ('+list.length+')')+list.slice(0,3).map(problemRow).join('');
  h+=title('Today’s cards','learn')+daily().map(cardRow).join('');
  if(!list.length)h+=title('Revision queue','library','My problems')+empty(state.problems.length?'All caught up':'Track a solved problem',state.problems.length?'Nothing is due today.':'Add a problem and choose your confidence level to schedule the next review.','add','Add problem');
  return h;
}
function options(values,current,placeholder){
  return (placeholder?'<option value="">'+placeholder+'</option>':'')+values.map(function(v){
    return '<option'+(v===current?' selected':'')+'>'+esc(v)+'</option>';
  }).join('');
}
function metrics(pairs){
  return '<div class="flex">'+pairs.map(function(p){return '<div class="metric"><b>'+p[0]+'</b>'+p[1]+'</div>';}).join('')+'</div>';
}
function library(){
  return '<h1>My problems</h1><p class="subtitle">'+state.problems.length+' saved · '+dueList().length+' due for revision</p>'+
  '<div class="filters"><input id="search" type="search" placeholder="Search problems" aria-label="Search problems" value="'+esc(query)+'"><div class="flex"><select id="topicFilter" aria-label="Topic">'+options(topics,filterTopic,'All topics')+'</select><select id="levelFilter" aria-label="Difficulty">'+options(levels,filterLevel,'All levels')+
  '</select></div><div class="flex"><select id="sort" aria-label="Sort">'+options(['Newest first','Oldest first','Name A–Z','Name Z–A'],sort)+'</select>'+btn('reset','Reset','textBtn')+'</div></div><div id="matches"></div>';
}
function listProblems(){
  var items=state.problems.filter(function(p){
    return (!filterTopic||filterTopic===p.topic)&&(!filterLevel||filterLevel===p.difficulty)&&p.name.toLowerCase().indexOf(query.trim().toLowerCase())>=0;
  }).sort(function(a,b){
    if(sort==='Name A–Z')return a.name.localeCompare(b.name);
    if(sort==='Name Z–A')return b.name.localeCompare(a.name);
    return sort==='Oldest first'?a.solved.localeCompare(b.solved):b.solved.localeCompare(a.solved);
  });
  $('matches').innerHTML=items.length?items.map(problemRow).join(''):state.problems.length?empty('No matches','Try a different search or topic.','reset','Clear filters'):empty('Your library starts here','Keep a link, notes and a review date for each problem you solve.','add','Add your first problem');
}
function stat(k,v){return '<div class="statrow"><span>'+k+'</span><strong>'+esc(v)+'</strong></div>';}
function details(){
  var p=lookupProblem(activeId);
  return '<article class="panel">'+badge(p.difficulty,p.difficulty.toLowerCase())+'<h1 class="big">'+esc(p.name)+'</h1><p>'+esc(p.topic)+'</p>'+
  stat('Solved',pretty(p.solved))+stat('Next review',pretty(due(p)))+stat('Confidence',p.confidence+' / 5')+stat('Revisions',p.revisions)+
  '<a class="ghost full" href="'+esc(p.url)+'">Open problem'+icon('outside')+'</a></article>'+
  title('Recall your approach')+'<section class="panel"><p>Explain your algorithm and its time complexity before checking your notes.</p>'+
  (p.notes?(notesShown?'<div class="answer padded">'+esc(p.notes)+'</div>':btn('notes','Show notes','ghost full')):'<p class="small">Edit this problem to add your notes.</p>')+'</section>'+
  btn('revised','Mark revised'+icon('check'),'solid full')+'<div class="flex padded">'+btn('edit','Edit','ghost')+btn('delete','Delete','ghost danger')+'</div>';
}
function editForm(){
  var p=lookupProblem(activeId)||{name:'',url:'',topic:'',difficulty:'',solved:now,confidence:3,notes:''};
  function field(text,id,type,value,attrs){return '<label class="field">'+text+'<input id="'+id+'" type="'+type+'" value="'+esc(value)+'" '+attrs+'></label>';}
  return '<form id="editForm" novalidate>'+
    field('Problem name','name','text',p.name,'required maxlength="100" placeholder="e.g. Two Sum"')+
    field('Problem link','url','url',p.url,'required placeholder="https://…"')+
    '<div class="flex"><label class="field">Topic<select id="topic">'+options(topics,p.topic,'Choose topic')+'</select></label>'+
    '<label class="field">Difficulty<select id="level">'+options(levels,p.difficulty,'Choose level')+'</select></label></div>'+
    field('Solved on','solved','date',p.solved,'required max="'+now+'"')+
    '<label class="field">Confidence<select id="confidence">'+[1,2,3,4,5].map(function(n){
       return '<option value="'+n+'"'+(p.confidence===n?' selected':'')+'>'+n+' / 5 · '+['','Very low','Low','Moderate','High','Very high'][n]+' · '+intervals[n]+(n===1?' day':' days')+'</option>';
    }).join('')+'</select><span class="small">The interval starts on your last review or solve date.</span></label>'+
    '<label class="field">Recall notes (optional)<textarea id="notes" maxlength="500" placeholder="What was the key step?">'+esc(p.notes)+'</textarea></label>'+
    '<p class="error" role="alert" id="error"></p><div class="flex">'+btn('back','Cancel','ghost')+'<button type="submit" class="solid">'+(activeId?'Save changes':'Save problem')+'</button></div></form>';
}
function urlKey(value){
  if(!/^https?:\/\/[^\s]+$/i.test(value))return '';
  var el=document.createElement('a');el.href=value;
  if(!el.hostname||el.username||el.password)return '';
  el.hash='';return el.href.replace(/\/+$/,'');
}
function submitProblem(e){
  e.preventDefault();
  var prev=lookupProblem(activeId),name=$('name').value.trim(),url=$('url').value.trim(),solved=$('solved').value;
  function err(id,msg){$(id).focus();$('error').textContent=msg;toast(msg);}
  if(name.length<2||name.length>100)return err('name','Enter 2 to 100 characters.');
  var canonical=urlKey(url);
  if(!canonical||!$('url').validity.valid)return err('url','Enter a valid HTTP or HTTPS link.');
  if(state.problems.some(function(p){return p.id!==activeId&&urlKey(p.url)===canonical;}))return err('url','You have already saved this link.');
  if(!$('topic').value)return err('topic','Select a topic.');
  if(!$('level').value)return err('level','Select a difficulty.');
  if(!solved||solved.length!==10||solved>day())return err('solved','Select today or an earlier date.');
  if(prev&&prev.lastRevised&&solved>prev.lastRevised)return err('solved','The solve date must be on or before your last revision.');
  var p=prev||{id:'p'+Date.now(),revisions:0,lastRevised:null};
  p.name=name;p.url=url;p.topic=$('topic').value;p.difficulty=$('level').value;
  p.solved=solved;p.confidence=Number($('confidence').value);p.notes=$('notes').value.trim();
  if(!prev)state.problems.unshift(p);
  save();activeId=p.id;notesShown=false;
  if(!prev){resetFilters();sourcePage='library';}
  show('detail');toast(prev?'Changes saved':'Problem added');
}
function reviewIds(){return deck.map(function(c,i){return i;}).filter(function(i){return state.cards[i]&&!state.cards[i].ok;});}
function learn(){
  var missed=reviewIds();
  return '<h1>Learn</h1><p class="subtitle">Recall the idea first. Then compare it with Java code.</p>'+
    '<div class="panel"><div class="eyebrow">'+icon('cap')+'Java · DSA</div><h2 class="big">Recall practice</h2><p>12 short questions on core patterns and their time and space costs.</p>'+
    btn('all','Study all 12 cards'+icon('arrow'),'solid full')+(missed.length?btn('missed','Review tricky cards ('+missed.length+')','ghost full'):'')+'</div>'+
    title('Concepts')+deck.map(function(c,i){return cardRow(i);}).join('');
}
function bar(value,total){return '<div class="track"><i style="width:'+Math.round(total?value*100/total:0)+'%"></i></div>';}
function study(){
  var c=deck[session[pos]];
  return '<div class="spread"><b>Card '+(pos+1)+' of '+session.length+'</b><span class="count">'+correct+' recalled</span></div>'+bar(pos,session.length)+
   '<article class="panel"><span class="eyebrow">'+icon('bulb')+esc(c[0])+'</span><h1 class="big">'+esc(c[2])+'</h1>'+
   (!revealed?'<p>Try answering aloud or trace it on paper.</p>'+btn('reveal','Reveal answer'+icon('down'),'solid full'):
    '<p>'+esc(c[3])+'</p><pre><code>'+esc(c[4])+'</code></pre><b class="small">'+esc(c[5])+'</b>')+'</article>'+
   (revealed?'<h3 class="padded">How did it go?</h3><div class="flex padded">'+btn('again','Review again','ghost')+btn('got','Got it'+icon('check'),'solid')+'</div>':'');
}
function start(ids,label){
  session=ids;pos=0;correct=0;revealed=false;returnPage=page;sessionTitle=label;show('study');
}
function finish(){
  return '<section class="panel empty"><div class="square">'+icon('cap')+'</div><h1>Session complete</h1><p>You recalled '+correct+' of '+session.length+' cards. '+(correct===session.length?'Try another topic to keep practising.':'Find the cards you marked for review in Learn.')+'</p>'+
  btn('learn','Browse concepts','solid full')+btn('home','Back to Today','ghost full')+'</section>';
}
function progress(){
  var n=state.problems.length,total=0,practice=0;
  Object.keys(state.log).forEach(function(date){total+=state.log[date].reviews;practice+=state.log[date].cards;});
  var known=Object.keys(state.cards).length-reviewIds().length;
  return '<h1>Progress</h1><p class="subtitle">Your study activity on this device</p>'+
  metrics([[streak(),'Day streak'],[practice,'Card tries'],[total,'Revisions']])+week()+
  title('Concept recall')+'<div class="panel"><div class="spread"><b>'+known+' of '+deck.length+' recalled</b>'+icon('cap')+'</div>'+bar(known,deck.length)+
  '<p class="small">Based on your latest self-rating for each card. A day counts when you rate a card or revise a saved problem.</p>'+btn('learn','Keep learning','ghost full')+'</div>'+
  title('Problems by difficulty','library',n+' total')+metrics(levels.map(function(l){return [state.problems.filter(function(p){return p.difficulty===l;}).length,l];}))+
  title('How revision works')+'<div class="panel"><p>Confidence levels 1 to 5 schedule your next review in 1, 2, 4, 7 or 14 days. Marking a problem revised starts that interval again from today.</p><p class="small">CodeRecall · Data stays on this device. Clearing app storage or uninstalling removes it.</p></div>';
}
function resetFilters(){query='';filterTopic='';filterLevel='';sort='Newest first';}
function show(target){
  page=target;now=day();renderHeader();var m=$('main');m.className='';
  var screens={home:home,library:library,form:editForm,detail:details,learn:learn,progress:progress,study:study,finish:finish,
    queue:function(){return dueList().length?dueList().map(problemRow).join(''):empty('All caught up','There are no outstanding revisions.','home','Back to Today');}};
  m.innerHTML=screens[page]();if(page==='library')listProblems();
  if(page==='form')$('editForm').onsubmit=submitProblem;
  window.scrollTo(0,0);void m.offsetWidth;m.className='enter';
}
window.goBack=function(){
  if(page==='home')return false;
  if(page==='form')show(activeId?'detail':sourcePage);
  else if(page==='detail')show(sourcePage);
  else if(page==='study'||page==='finish')show(returnPage);
  else show('home');
  return true;
};
function handle(action){
  var split=action.split(':'),type=split[0],id=split[1],p;
  switch(type){
    case 'home':case 'learn':case 'progress':case 'library':case 'queue':show(type);break;
    case 'theme':state.dark=!state.dark;renderHeader();save();break;
    case 'back':window.goBack();break;
    case 'add':sourcePage=page;activeId='';show('form');break;
    case 'edit':show('form');break;
    case 'problem':sourcePage=page;activeId=id;notesShown=false;show('detail');break;
    case 'notes':notesShown=true;show('detail');break;
    case 'delete':
      p=lookupProblem(activeId);
      if(window.confirm('Delete “'+p.name+'” from your problems?')){
        state.problems.splice(state.problems.indexOf(p),1);save();show(sourcePage);toast('Problem deleted');
      }break;
    case 'revised':
      p=lookupProblem(activeId);p.lastRevised=day();now=p.lastRevised;p.revisions++;logActivity('reviews');
      show(sourcePage);toast('Next revision · '+pretty(due(p)));break;
    case 'reset':resetFilters();show('library');break;
    case 'daily':start(remaining().length?remaining():daily(),'Daily warm-up');break;
    case 'all':start(deck.map(function(c,i){return i;}),'Concept practice');break;
    case 'missed':start(reviewIds(),'Tricky cards');break;
    case 'card':start([Number(id)],'Quick recall');break;
    case 'reveal':revealed=true;show('study');break;
    case 'got':case 'again':
      if(!revealed||page!=='study')break;
      var ok=type==='got';if(ok)correct++;
      state.cards[session[pos]]={day:day(),ok:ok};now=day();logActivity('cards');pos++;revealed=false;
      show(pos===session.length?'finish':'study');break;
  }
}
document.addEventListener('click',function(event){
  var el=event.target;
  while(el&&el!==document){
    if(el.getAttribute && el.getAttribute('data-do')){handle(el.getAttribute('data-do'));return;}
    el=el.parentNode;
  }
});
document.addEventListener('input',function(e){if(e.target.id==='search'){query=e.target.value;listProblems();}});
document.addEventListener('change',function(){
  if(page!=='library')return;
  filterTopic=$('topicFilter').value;filterLevel=$('levelFilter').value;sort=$('sort').value;listProblems();
});
window.checkDay=function(){
  if(day()!==now){now=day();if(page==='form')$('solved').max=now;else show(page);}
};
setInterval(window.checkDay,60000);
show('home');
