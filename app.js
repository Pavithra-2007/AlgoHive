const $ = id => document.getElementById(id);
const algorithm=$('algorithm'),pattern=$('pattern'),size=$('size'),speed=$('speed');
let original=[],values=[],iterator=null,playing=false,finished=false,frame=0,last=0;
let counts={comparisons:0,writes:0,steps:0};
let recent=[];
let foundIndex=-1;
let previousKind="sort";
const algorithms=[...AlgoHive,...AlgoHiveSearch];
const isSearch=()=>current()?.kind==="search";
let mergeNodes=new Map();
const rangeKey=(lo,hi)=>lo+":"+hi;
for(const item of algorithms){const opt=document.createElement('option');opt.value=item.id;opt.textContent=item.name;algorithm.append(opt);}
function makeChoices(select,containerId){
  const container=$(containerId);
  const buttons=Array.from(select.options,option=>{
    const button=document.createElement('button');
    button.type='button';button.textContent=option.textContent;
    button.addEventListener('click',()=>{
      if(select.value===option.value)return;
      select.value=option.value;
      select.dispatchEvent(new Event('change'));
    });
    container.append(button);
    return {button,value:option.value};
  });
  const sync=()=>buttons.forEach(({button,value})=>button.setAttribute('aria-pressed',String(select.value===value)));
  select.addEventListener('change',sync);sync();
}
function addCard(item,list){
  const link=document.createElement('a');
  link.className='algorithm-card';link.href='#/'+item.id;
  const title=document.createElement('strong');title.textContent=item.name;
  link.append(title);
  link.insertAdjacentHTML('afterbegin', `
    <svg class="hex-art" viewBox="0 0 240 220" aria-hidden="true" focusable="false">
      <path class="hex-fill" d="M20 110 L70 23.3975 L170 23.3975 L220 110 L170 196.6025 L70 196.6025 Z"/>
      <path class="hex-outline" d="M12 110 L66 16.4693 L174 16.4693 L228 110 L174 203.5307 L66 203.5307 Z"/>
      <path class="hex-traveller" pathLength="100" d="M12 110 L66 16.4693 L174 16.4693 L228 110 L174 203.5307 L66 203.5307 Z"/>
      <path class="hex-sphere hex-teal" pathLength="100" d="M12 110 L66 16.4693 L174 16.4693 L228 110 L174 203.5307 L66 203.5307 Z"/>
      <path class="hex-sphere hex-amber" pathLength="100" d="M12 110 L66 16.4693 L174 16.4693 L228 110 L174 203.5307 L66 203.5307 Z"/>
    </svg>`);
  $(list).append(link);
}
for(const item of AlgoHive)addCard(item,'algorithmList');
for(const item of AlgoHiveSearch)addCard(item,'searchList');
for(const item of AlgoHiveGraphUI.cards()){
  const card={id:'graph/'+item.id,name:item.name};
  addCard(card,'graphList');
}
makeChoices(pattern,'patternChoices');
const current=()=>algorithms.find(s=>s.id===algorithm.value);
function makeArray(){
  const n=Number(size.value),mode=isSearch()&&current().sorted?'sorted':pattern.value;
  const sorted=Array.from({length:n},(_,i)=>Math.round(5+95*(i+1)/n));
  if(mode==='sorted')return sorted;
  if(mode==='reverse')return sorted.reverse();
  if(mode==='few')return Array.from({length:n},()=>[20,40,60,80,100][Math.floor(Math.random()*5)]);
  if(mode==='nearly'){
    for(let i=0;i<Math.max(1,Math.floor(n/10));i++){const a=Math.floor(Math.random()*n),b=Math.floor(Math.random()*n);[sorted[a],sorted[b]]=[sorted[b],sorted[a]];}
    return sorted;
  }
  for(let i=n-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[sorted[i],sorted[j]]=[sorted[j],sorted[i]];}
  return sorted;
}
function render(event){
  if(arguments.length)lastVisualEvent=event;
  else event=lastVisualEvent;
  const nodes=$('numberGrid').children;
  for(let i=0;i<values.length;i++){
    const el=nodes[i];
    el.firstElementChild.textContent=String(values[i]);
    el.style.setProperty('--value', values[i]);
    const highlighted=event&&event.indices.includes(i);
    if(isSearch()){
      const matched=i===foundIndex;
      const excluded=event?.search&&event.lo!==undefined&&(i<event.lo||i>event.hi);
      el.className='number-tile'+(matched?' done':highlighted?' active':excluded?' excluded':'');
    }else{
      el.className='number-tile'+(finished?' done':highlighted?(event.type==='write'?' write':' active'):'');
    }
  }
  $('comparisons').textContent=counts.comparisons.toLocaleString();
  $('writes').textContent=counts.writes.toLocaleString();
  $('steps').textContent=counts.steps.toLocaleString();
  updateGuide();
  renderMerge(event);
  renderWalkthrough(event);
}
function buildTiles(){
  const frag=document.createDocumentFragment();
  for(let i=0;i<values.length;i++){const tile=document.createElement('div');tile.className='number-tile';tile.setAttribute('role','listitem');const label=document.createElement('span');label.className='bar-value';tile.append(label);frag.append(tile);}
  $('numberGrid').classList.toggle('dense',values.length>60);
  $('numberGrid').replaceChildren(frag);
}
let displayedGuide=null;
let selectedCodeTab="pseudo";
let lastVisualEvent=null;
function renderWalkthrough(event){
  const guide=AlgoHiveLearning.guides[current().id];
  if(!guide)return;
  $('sourceCode').textContent=AlgoHiveCode[current().id]||'Code example unavailable.';
  $('cSource').textContent=AlgoHiveC[current().id]||'Code example unavailable.';
  $('javaSource').textContent=AlgoHiveJava[current().id]||'Code example unavailable.';
  if(displayedGuide!==current().id){
    $('codeLines').replaceChildren(...guide[0].map(line=>{
      const li=document.createElement('li');
      const code=document.createElement('code');code.textContent=line;li.append(code);return li;
    }));
    displayedGuide=current().id;
  }
  const active=!finished&&event?(event.line??guide[1][event.type]):undefined;
  for(const [tab,panel] of [['pseudo','codePanel'],['javascript','javascriptPanel'],['c','cPanel'],['java','javaPanel']]){
    const active=selectedCodeTab===tab;
    $(panel).hidden=!active;
    $(tab+'Tab').setAttribute('aria-selected',String(active));
    $(tab+'Tab').tabIndex=active?0:-1;
  }
  Array.from($('codeLines').children).forEach((line,i)=>{
    line.classList.toggle('current-line',i===active);
    if(i===active)line.setAttribute('aria-current','step');
    else line.removeAttribute('aria-current');
  });
  $('codeState').textContent=finished?'Complete':active!==undefined?'Line '+(active+1):'Ready';
}
function renderMerge(event){
  const view=$('mergeView');
  view.hidden=algorithm.value!=='merge';
  if(view.hidden)return;
  const m=event&&event.merge;
  const range=m||{lo:0,hi:values.length,phase:finished?'complete':'ready'};
  const tree=$('mergeTree');
  const levels=[];
  let lo=0,hi=values.length;
  const node=(a,b)=>{
    const el=document.createElement('div');
    el.className='tree-node'+(a===range.lo&&b===range.hi?' current':'');
    const stored=mergeNodes.get(rangeKey(a,b))||values.slice(a,b);
    el.textContent='['+stored.join(', ')+']';
    el.title='Positions '+(a+1)+'–'+b;
    return el;
  };
  let row=document.createElement('div');row.className='tree-level';row.append(node(lo,hi));levels.push(row);
  while(hi-lo>1){
    const mid=Math.floor((lo+hi)/2);
    row=document.createElement('div');row.className='tree-level';
    row.append(node(lo,mid),node(mid,hi));levels.push(row);
    if(lo===range.lo&&hi===range.hi)break;
    if(range.hi<=mid)hi=mid;
    else if(range.lo>=mid)lo=mid;
    else break;
  }
  tree.replaceChildren(...levels);
  function buffer(id,items,focus,consumed){
    const el=$(id);
    el.replaceChildren(...items.map((v,i)=>{
      const tile=document.createElement('span');
      tile.className='buffer-tile'+(i===focus?' focus':'')+(i<consumed?' consumed':'');
      tile.textContent=v;return tile;
    }));
    if(!items.length){const empty=document.createElement('span');empty.className='buffer-empty';empty.textContent='Empty';el.append(empty);}
  }
  const merging=m&&m.left;
  buffer('leftBuffer',merging?m.left:[],m&&m.phase==='compare'?m.i:-1,merging?m.i:0);
  buffer('rightBuffer',merging?m.right:[],m&&m.phase==='compare'?m.j:-1,merging?m.j:0);
  buffer('outputBuffer',finished?values:merging?m.output:[],m&&m.phase==='write'?m.output.length-1:-1,0);
  const phase=range.phase;
  $('mergePhase').textContent=({ready:'Ready',split:'Splitting',merge:'Merge ready',compare:'Comparing',write:'Writing',complete:'Complete'})[phase];
  $('mergeHint').textContent=({
    ready:'Step forward to split the array into halves.',
    split:'Each half will be split again until it contains one value.',
    merge:'Both halves are sorted. Compare their first remaining values.',
    compare:'The highlighted values are compared to choose the smaller one.',
    write:'The selected value has been written to the merged output.',
    complete:'The final merged array is sorted.'
  })[phase];
}
function explain(event){
  const positions=event.indices.map(i=>i+1);
  if(event.search){
    if(event.type==='found')return 'Target '+event.target+' found at position '+positions[0]+'.';
    if(event.type==='miss')return 'Target '+event.target+' was not found.';
    return 'Compare '+event.value+' at position '+positions[0]+' with target '+event.target+'.';
  }
  if(event.type==='split')return 'Split positions '+(event.merge.lo+1)+'–'+event.merge.hi+' into two halves.';
  if(event.type==='merge')return 'Merge the sorted halves from positions '+(event.merge.lo+1)+'–'+event.merge.hi+'.';
  if(event.type==='write')return 'Write '+event.value+' to position '+positions[0]+'.';
  if(event.type==='read')return 'Read the value at position '+positions[0]+' for grouping or counting.';
  if(event.operands)return 'Compare '+event.operands[0]+' and '+event.operands[1]+' (positions '+positions.join(' and ')+').';
  return 'Compare the entries at positions '+positions.join(' and ')+'.';
}
function updateGuide(){
  $('stepNumber').textContent='Step '+counts.steps.toLocaleString();
  $('stepExplanation').textContent=finished?(isSearch()?(foundIndex>=0?'Target found at position '+(foundIndex+1)+'.':'Target not found.'):'Sorting complete. All values are in ascending order.'):recent.length?recent[recent.length-1].text:'Ready. Press Step to perform one operation.';
  const items=recent.map(entry=>{
    const li=document.createElement('li');
    li.textContent='Step '+entry.number.toLocaleString()+' · '+entry.text;
    return li;
  });
  $('history').replaceChildren(...items);
}
function controls(){
  $('start').textContent=finished?'▶ Replay':'▶ Start';
  $('start').disabled=playing;
  $('pause').disabled=!playing;
  $('step').disabled=playing||finished;
  $('previous').disabled=playing||counts.steps===0;
  $('status').textContent=finished?(isSearch()?(foundIndex>=0?'Found':'Not found'):'Complete'):playing?(isSearch()?'Searching':'Sorting'):counts.steps?'Paused':'Ready';
}
function pause(){playing=false;cancelAnimationFrame(frame);last=0;controls();}
function reset(){
  pause();values=original.slice();foundIndex=-1;lastVisualEvent=null;iterator=current().run(values,Number($('target').value));finished=false;
  counts={comparisons:0,writes:0,steps:0};recent=[];mergeNodes=new Map([[rangeKey(0,values.length),values.slice()]]);buildTiles();render();updateGuide();controls();
}
function fresh(){
  original=makeArray();
  $('customStatus').textContent='Enter 2–160 whole numbers from 0 to 100.';
  if(isSearch())$('target').value=original[Math.floor(original.length/2)];
  reset();
}
function details(){
  const s=current();$('stageTitle').textContent=s.name;$('detailPageTitle').textContent=s.name;
  $('workspace').classList.toggle('search-mode',isSearch());
  document.querySelector('#workspace .stage').setAttribute('aria-label',isSearch()?'Searching visualization':'Sorting visualization');
  $('targetControl').hidden=!isSearch();
  $('sortedNote').hidden=!(isSearch()&&s.sorted);
  document.querySelector('.pattern-group').hidden=!!(isSearch()&&s.sorted);
  $('description').textContent=s.description;
  for(const key of ['best','average','worst','space'])$(key).textContent=s[key];
}
function advance(){
  if(finished)return null;
  const result=iterator.next();
  if(result.done){finished=true;playing=false;controls();return null;}
  const e=result.value;counts.steps++;
  if(e.search&&e.type==='found')foundIndex=e.indices[0];
  if(e.merge){
    const {lo,mid,hi,phase,output}=e.merge;
    if(phase==="split"){
      mergeNodes.set(rangeKey(lo,mid),values.slice(lo,mid));
      mergeNodes.set(rangeKey(mid,hi),values.slice(mid,hi));
    }
    if(phase==="write"&&output.length===hi-lo)mergeNodes.set(rangeKey(lo,hi),output.slice());
  }
  if(e.type==='compare')counts.comparisons++;
  if(e.type==='write')counts.writes++;
  recent.push({number:counts.steps,text:explain(e)});
  if(recent.length>5)recent.shift();
  return e;
}
function tick(t){
  if(!playing)return;
  if(!last)last=t;
  const interval=1200-Number(speed.value)*11;
  if(t-last>=interval){
    last=t;
    const event=advance();
    render(event);
    controls();
  }
  if(playing)frame=requestAnimationFrame(tick);
}
$('start').addEventListener('click',()=>{
  if(playing){pause();return;}
  if(finished)reset();
  playing=true;controls();frame=requestAnimationFrame(tick);
});
$('pause').addEventListener('click',pause);
$('step').addEventListener('click',()=>{const e=advance();render(e);controls();});
$('previous').addEventListener('click',()=>{
  const target=Math.max(0,counts.steps-1);
  reset();
  let event=null;
  while(counts.steps<target&&!finished)event=advance();
  render(event);controls();
});
$('reset').addEventListener('click',reset);
$('shuffle').addEventListener('click',fresh);
algorithm.addEventListener('change',()=>{
  const kind=isSearch()?'search':'sort', changed=kind!==previousKind;
  previousKind=kind;details();
  if(isSearch()||changed)fresh();else reset();
});
$('target').addEventListener('change',()=>{if($('target').value==='')$('target').value=50;reset();});
pattern.addEventListener('change',fresh);
size.addEventListener('input',()=>{$('sizeValue').textContent=size.value;fresh();});
speed.addEventListener('input',()=>{$('speedValue').textContent=speed.value+'%';});
for(const tab of ['pseudo','javascript','c','java']){
  $(tab+'Tab').addEventListener('click',()=>{selectedCodeTab=tab;render();});
}
$('customForm').addEventListener('submit',event=>{
  event.preventDefault();
  try{
    let values=AlgoHiveLearning.parseArray($('customValues').value);
    if(isSearch()&&current().sorted)values=values.slice().sort((a,b)=>a-b);
    original=values;
    size.value=String(values.length);$('sizeValue').textContent=size.value;
    $('customStatus').textContent=isSearch()&&current().sorted?'Custom array applied and sorted for this search.':'Custom array applied.';
    reset();
  }catch(error){
    $('customStatus').textContent=error.message;
  }
});
details();fresh();
function route(){
  const id=location.hash.startsWith('#/')?location.hash.slice(2).split('?')[0]:'';
  const racing=id==='race';
  const quizzing=id==='quiz';
  const graphing=id==='graph'||id.startsWith('graph/');
  const structuring=id==='stack'||id==='queue';
  const linkedListing=id==='linked-list';
  const treeing=id==='tree';
  const trieing=id==='trie';
  const hashTable=id==='hash-table';
  const graphAlgorithm=id.startsWith('graph/')?id.slice(6):'';
  const item=algorithms.find(s=>s.id===id);
  $('homePage').hidden=!!item||racing||quizzing||graphing||structuring||linkedListing||treeing||trieing||hashTable;
  $('workspace').hidden=!item;
  $('racePage').hidden=!racing;
  $('quizPage').hidden=!quizzing;
  $('graphPage').hidden=!graphing;
  $('structurePage').hidden=!structuring;
  $('linkedListPage').hidden=!linkedListing;
  $('treePage').hidden=!treeing;
  $('triePage').hidden=!trieing;
  $('hashTablePage').hidden=!hashTable;
  if(hashTable){
    pause();AlgoHiveRace.hide();AlgoHiveGraphUI.hide();AlgoHiveHashTableUI.show();
    document.title='Hash Table | AlgoHive';
  }else if(treeing){
    pause();AlgoHiveRace.hide();AlgoHiveGraphUI.hide();AlgoHiveTreeUI.show();
    document.title='Binary Search Tree | AlgoHive';
  }else if(trieing){
    pause();AlgoHiveRace.hide();AlgoHiveGraphUI.hide();AlgoHiveTrieUI.show();
    document.title='Trie | AlgoHive';
  }else if(linkedListing){
    pause();AlgoHiveRace.hide();AlgoHiveGraphUI.hide();AlgoHiveLinkedListUI.show();
    document.title='Linked List | AlgoHive';
  }else if(structuring){
    pause();AlgoHiveRace.hide();AlgoHiveGraphUI.hide();AlgoHiveStructureUI.show(id);
    document.title=(id==='stack'?'Stack':'Queue')+' | AlgoHive';
  }else if(graphing){
    pause();AlgoHiveRace.hide();AlgoHiveGraphUI.show(graphAlgorithm);
    document.title='Graph Algorithms | AlgoHive';
  }else if(quizzing){
    pause();AlgoHiveRace.hide();AlgoHiveGraphUI.hide();AlgoHiveQuiz.show();
    document.title='Interactive Quiz | AlgoHive';
  }else if(racing){
    pause();AlgoHiveGraphUI.hide();AlgoHiveRace.show();
    document.title='Algorithm Race | AlgoHive';
  }else if(item){
    AlgoHiveGraphUI.hide();AlgoHiveRace.hide();
    if(algorithm.value!==item.id){
      algorithm.value=item.id;
      algorithm.dispatchEvent(new Event('change'));
    }
    document.title=item.name+' | AlgoHive';
  }else{
    AlgoHiveGraphUI.hide();AlgoHiveRace.hide();pause();
    document.title='AlgoHive — Sorting and searching algorithms';
  }
  window.scrollTo(0,0);
}
window.addEventListener('hashchange',route);
route();
