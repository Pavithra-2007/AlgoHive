const AlgoHiveGraphUI = (() => {
  const el=id=>document.getElementById(id);
  const algorithms=[
    {id:'bfs',name:'Breadth-first search',run:AlgoHiveGraph.bfs,frontier:'Queue'},
    {id:'dfs',name:'Depth-first search',run:AlgoHiveGraph.dfs,frontier:'Stack'},
    {id:'dijkstra',name:"Dijkstra's algorithm",run:AlgoHiveGraph.dijkstra,frontier:''},
    {id:'bellmanFord',route:'bellman-ford',name:'Bellman–Ford',run:AlgoHiveGraph.bellmanFord,frontier:''},
    {id:'prim',name:'Prim minimum spanning tree',run:AlgoHiveGraph.prim,frontier:''},
    {id:'kruskal',name:'Kruskal minimum spanning tree',run:AlgoHiveGraph.kruskal,frontier:''}
  ];
  let graphData=cloneGraph(AlgoHiveGraph.graph),selected='bfs',iterator=null,event=null,step=0,playing=false,frame=0,last=0;
  let visited=[],frontier=[],order=[],dist=[],previous=[],treeEdges=[],codeLanguage='js',mode='move',pendingNode=-1,selectedEdge=null,dragging=-1;
  const complete=()=>event?.type==='complete';
  function cloneGraph(source){return {points:source.points.map(([x,y])=>[x,y]),edges:source.edges.map(e=>e.slice())};}
  function edgeWeight(a,b){return graphData.edges.find(e=>(e[0]===a&&e[1]===b)||(e[0]===b&&e[1]===a))?.[2];}
  function setHint(text){el('graphEditHint').textContent=text;}
  function build(){
    const svg=el('graphCanvas');svg.replaceChildren();
    graphData.edges.forEach(([a,b,w],index)=>{
      const [x1,y1]=graphData.points[a],[x2,y2]=graphData.points[b];
      const group=document.createElementNS('http://www.w3.org/2000/svg','g');
      group.setAttribute('class','graph-edge'+(index===selectedEdge?' selected':''));
      group.dataset.a=a;group.dataset.b=b;group.dataset.edge=index;
      const line=document.createElementNS('http://www.w3.org/2000/svg','line');
      for(const [key,value] of Object.entries({x1,y1,x2,y2}))line.setAttribute(key,value);
      const label=document.createElementNS('http://www.w3.org/2000/svg','text');
      label.setAttribute('x',(x1+x2)/2);label.setAttribute('y',(y1+y2)/2-8);label.textContent=w;
      group.append(line,label);
      group.addEventListener('click',()=>edgeClick(index));
      svg.append(group);
    });
    graphData.points.forEach(([x,y],node)=>{
      const group=document.createElementNS('http://www.w3.org/2000/svg','g');
      group.setAttribute('class','graph-node');group.dataset.node=node;group.setAttribute('aria-label','Node '+(node+1));
      const circle=document.createElementNS('http://www.w3.org/2000/svg','circle');
      circle.setAttribute('cx',x);circle.setAttribute('cy',y);circle.setAttribute('r',27);
      const label=document.createElementNS('http://www.w3.org/2000/svg','text');
      label.setAttribute('x',x);label.setAttribute('y',y+5);label.textContent=node+1;
      group.append(circle,label);
      group.addEventListener('pointerdown',event=>startDrag(event,node));
      group.addEventListener('click',event=>nodeClick(event,node));
      svg.append(group);
    });
    syncSource();
  }
  function syncSource(){
    const source=el('graphSource'),old=Number(source.value)||0;
    source.replaceChildren(...graphData.points.map((_,node)=>{
      const option=document.createElement('option');option.value=node;option.textContent='Node '+(node+1);return option;
    }));
    source.value=String(Math.min(old,graphData.points.length-1));
  }
  function pause(){playing=false;cancelAnimationFrame(frame);last=0;render();}
  function reset(){
    playing=false;cancelAnimationFrame(frame);last=0;event=null;step=0;pendingNode=-1;
    visited=Array(graphData.points.length).fill(false);frontier=[];order=[];treeEdges=[];
    dist=Array(graphData.points.length).fill(Infinity);previous=Array(graphData.points.length).fill(-1);
    const source=Number(el('graphSource').value);
    iterator=algorithms.find(a=>a.id===selected).run(source,graphData);
    render();
  }
  function explain(e){
    if(!e)return 'Press Next step to begin.';
    if(e.type==='begin')return 'Start at node '+(e.node+1)+'.';
    if(e.type==='visit')return 'Visit node '+(e.node+1)+'.';
    if(e.type==='inspect')return ['dijkstra','bellmanFord'].includes(selected)
      ?'Check edge '+(e.node+1)+' ↔ '+(e.next+1)+' with weight '+e.weight+'.'
      :['prim','kruskal'].includes(selected)
        ?'Consider edge '+(e.node+1)+'–'+(e.next+1)+' with weight '+e.weight+'.'
        :'Check neighbor node '+(e.next+1)+' from node '+(e.node+1)+'.';
    if(e.type==='discover')return 'Add node '+(e.next+1)+' to the '+algorithms.find(a=>a.id===selected).frontier.toLowerCase()+'.';
    if(e.type==='relax')return 'Update node '+(e.next+1)+' distance to '+e.candidate+'.';
    if(e.type==='addEdge')return 'Add edge '+(e.node+1)+'–'+(e.next+1)+' with weight '+e.weight+' to the minimum spanning tree.';
    return 'Traversal complete.';
  }
  function render(){
    const current=event?.node;
    const queued=new Set(frontier),seen=new Set(order);
    const pathEdges=new Set(treeEdges.map(edge=>[Math.min(edge[0],edge[1]),Math.max(edge[0],edge[1])].join(':')));
    if(['dijkstra','bellmanFord'].includes(selected)&&complete())previous.forEach((parent,node)=>{if(parent>=0)pathEdges.add([Math.min(parent,node),Math.max(parent,node)].join(':'));});
    for(const edge of el('graphCanvas').querySelectorAll('.graph-edge')){
      const a=Number(edge.dataset.a),b=Number(edge.dataset.b);
      const key=[Math.min(a,b),Math.max(a,b)].join(':');
      const active=event&&(event.node===a&&event.next===b||event.node===b&&event.next===a);
      edge.classList.toggle('active',!!active);
      edge.classList.toggle('path',pathEdges.has(key));
      edge.classList.toggle('selected',Number(edge.dataset.edge)===selectedEdge);
    }
    for(const node of el('graphCanvas').querySelectorAll('.graph-node')){
      const id=Number(node.dataset.node);
      node.setAttribute('class','graph-node '+(id===current?'current':queued.has(id)?'frontier':seen.has(id)?'visited':'unvisited'));
    }
    const selectedAlgorithm=algorithms.find(a=>a.id===selected);
    el('graphAlgorithmName').textContent=selectedAlgorithm.name;
    el('graphJsCode').textContent=AlgoHiveGraphCodeJS[selected]||'Code unavailable.';
    el('graphCCode').textContent=AlgoHiveGraphCodeC[selected]||'Code unavailable.';
    el('graphJavaCode').textContent=AlgoHiveGraphCodeJava[selected]||'Code unavailable.';
    for(const [language,panel] of [['js','graphJsPanel'],['c','graphCPanel'],['java','graphJavaPanel']]){
      const active=language===codeLanguage;el(panel).hidden=!active;
      el('graph'+(language==='js'?'Js':language==='c'?'C':'Java')+'Tab').setAttribute('aria-selected',String(active));
    }
    el('graphStepCount').textContent='Step '+step;
    el('graphExplanation').textContent=explain(event);
    el('graphOrder').textContent=order.length?order.map(n=>n+1).join(' → '):'None yet';
    const shortest=['dijkstra','bellmanFord'].includes(selected);
    el('graphFrontierCard').hidden=shortest||['prim','kruskal'].includes(selected);
    el('frontierHeading').textContent=algorithms.find(a=>a.id===selected).frontier;
    el('graphFrontier').textContent=frontier.length?frontier.map(n=>n+1).join(', '):'Empty';
    el('graphDistancesWrap').hidden=!shortest;
    el('graphDistances').replaceChildren(...dist.map((value,i)=>{
      const item=document.createElement('div');item.className='distance-chip'+(i===current?' current':'');
      const label=document.createElement('span');label.textContent='Node '+(i+1);
      const number=document.createElement('strong');number.textContent=Number.isFinite(value)?value:'∞';
      item.append(label,number);return item;
    }));
    el('graphStatus').textContent=complete()?'Traversal complete':playing?'Running':step?'Paused':'Ready';
    el('graphStart').disabled=playing||complete();
    el('graphStart').textContent=complete()?'Restart':'Start';
    el('graphPause').disabled=!playing;
    el('graphStep').disabled=playing||complete();
    el('graphEditor').disabled=playing||complete();
    el('graphSource').disabled=playing||complete();
    for(const button of el('graphAlgorithms').children)button.setAttribute('aria-pressed',String(button.dataset.algorithm===selected));
  }
  function advance(){
    if(!iterator||complete())return;
    const result=iterator.next();
    if(result.done){playing=false;render();return;}
    event=result.value;step++;
    if(event.type==='visit')visited[event.node]=true;
    if(event.order)order=event.order;
    if(event.frontier)frontier=event.frontier;
    if(event.dist)dist=event.dist;
    if(event.prev)previous=event.prev;
    if(event.chosen)treeEdges=event.chosen;
    render();
  }
  function tick(t){if(!playing)return;if(!last)last=t;if(t-last>=900){last=t;advance();}if(playing)frame=requestAnimationFrame(tick);}
  function updateMode(next){
    mode=next;pendingNode=-1;selectedEdge=null;
    for(const button of el('graphEditor').querySelectorAll('[data-mode]'))button.setAttribute('aria-pressed',String(button.dataset.mode===mode));
    const hints={move:'Drag nodes to reposition them.',connect:'Select two nodes to connect them with the chosen weight.',delete:'Select a node to remove it and its edges.',weight:'Select an edge, set a weight, then choose Apply weight.'};
    setHint(hints[mode]);
  }
  function nodeClick(event,node){
    event.stopPropagation();
    if(playing||complete()||mode==='move')return;
    if(mode==='delete'){
      if(graphData.points.length<=2){setHint('Keep at least two nodes in the graph.');return;}
      graphData.points.splice(node,1);
      graphData.edges=graphData.edges.filter(([a,b])=>a!==node&&b!==node).map(([a,b,w])=>[a>node?a-1:a,b>node?b-1:b,w]);
      selectedEdge=null;build();reset();setHint('Node removed.');return;
    }
    if(mode==='connect'){
      if(pendingNode<0){pendingNode=node;setHint('Now select a second node to connect to node '+(node+1)+'.');return;}
      if(pendingNode===node){pendingNode=-1;setHint('Choose two different nodes.');return;}
      if(edgeWeight(pendingNode,node)!==undefined){pendingNode=-1;setHint('Those nodes are already connected.');return;}
      const weight=Number(el('graphWeight').value);
      if(!Number.isInteger(weight)||weight<1||weight>99){setHint('Choose an edge weight from 1 to 99.');return;}
      graphData.edges.push([pendingNode,node,weight]);
      pendingNode=-1;build();reset();setHint('Edge added with weight '+el('graphWeight').value+'.');return;
    }
  }
  function edgeClick(index){
    if(playing||complete()||mode!=='weight')return;
    selectedEdge=index;
    const edge=graphData.edges[index];el('graphWeight').value=edge[2];
    setHint('Selected edge between nodes '+(edge[0]+1)+' and '+(edge[1]+1)+'. Set weight and press Apply weight.');
    render();
  }
  function startDrag(event,node){
    if(playing||complete()||mode!=='move')return;
    event.preventDefault();dragging=node;event.currentTarget.setPointerCapture(event.pointerId);
  }
  function moveNode(event){
    if(dragging<0)return;
    const svg=el('graphCanvas'),point=svg.createSVGPoint();
    point.x=event.clientX;point.y=event.clientY;
    const position=point.matrixTransform(svg.getScreenCTM().inverse());
    const x=Math.max(34,Math.min(766,position.x)),y=Math.max(34,Math.min(386,position.y));
    graphData.points[dragging]=[x,y];
    const group=Array.from(svg.querySelectorAll('.graph-node'))[dragging];
    const circle=group.querySelector('circle'),text=group.querySelector('text');
    circle.setAttribute('cx',x);circle.setAttribute('cy',y);text.setAttribute('x',x);text.setAttribute('y',y+5);
    for(const edge of svg.querySelectorAll('.graph-edge')){
      const a=Number(edge.dataset.a),b=Number(edge.dataset.b),[x1,y1]=graphData.points[a],[x2,y2]=graphData.points[b];
      const line=edge.querySelector('line'),label=edge.querySelector('text');
      line.setAttribute('x1',x1);line.setAttribute('y1',y1);line.setAttribute('x2',x2);line.setAttribute('y2',y2);
      label.setAttribute('x',(x1+x2)/2);label.setAttribute('y',(y1+y2)/2-8);
    }
  }
  function addNode(){
    if(graphData.points.length>=16){setHint('The graph can have up to 16 nodes.');return;}
    const index=graphData.points.length;
    const angle=index*2.4;
    const radius=70+22*(index%3);
    graphData.points.push([400+Math.cos(angle)*radius,210+Math.sin(angle)*radius]);
    build();reset();updateMode('connect');setHint('New node '+(index+1)+' added. Select two nodes to connect it.');
  }
  function applyWeight(){
    if(selectedEdge===null){setHint('Select an edge on the graph first.');return;}
    const weight=Number(el('graphWeight').value);
    if(!Number.isInteger(weight)||weight<1||weight>99){setHint('Choose an edge weight from 1 to 99.');return;}
    graphData.edges[selectedEdge][2]=weight;
    build();reset();setHint('Edge weight updated.');
  }
  const storageKey='algohive-saved-graphs';
  let lastShareToken='';
  function savedList(){
    try{const data=JSON.parse(localStorage.getItem(storageKey)||'[]');return Array.isArray(data)?data:[];}
    catch{return [];}
  }
  function refreshSaved(){
    const saved=savedList(),select=el('savedGraphs'),previousValue=select.value;
    select.replaceChildren(new Option('Choose a saved graph',''));
    saved.forEach((item,index)=>select.append(new Option(item.name,String(index))));
    if(Array.from(select.options).some(option=>option.value===previousValue))select.value=previousValue;
    el('graphLoadSaved').disabled=select.value==='';
    el('graphDeleteSaved').disabled=select.value==='';
  }
  function graphState(){
    return {version:1,graph:cloneGraph(graphData),algorithm:selected,start:Number(el('graphSource').value)};
  }
  function validateState(state){
    if(!state||state.version!==1||!state.graph||!Array.isArray(state.graph.points)||!Array.isArray(state.graph.edges))throw Error('This graph link is invalid.');
    const points=state.graph.points,edges=state.graph.edges;
    if(points.length<2||points.length>16||points.some(p=>!Array.isArray(p)||p.length!==2||p.some(n=>!Number.isFinite(n))||p[0]<0||p[0]>800||p[1]<0||p[1]>420))throw Error('The graph must have 2–16 valid nodes.');
    const seen=new Set();
    for(const edge of edges){
      if(!Array.isArray(edge)||edge.length!==3)throw Error('An edge in this graph is invalid.');
      const [a,b,w]=edge;
      if(!Number.isInteger(a)||!Number.isInteger(b)||a<0||b<0||a>=points.length||b>=points.length||a===b||!Number.isInteger(w)||w<1||w>99)throw Error('An edge has an invalid node or weight.');
      const key=[Math.min(a,b),Math.max(a,b)].join(':');
      if(seen.has(key))throw Error('This graph contains duplicate edges.');
      seen.add(key);
    }
    if(!algorithms.some(item=>item.id===state.algorithm)||!Number.isInteger(state.start)||state.start<0||state.start>=points.length)throw Error('The algorithm or start node is invalid.');
  }
  function loadState(state,name=''){
    validateState(state);
    graphData=cloneGraph(state.graph);selected=state.algorithm;
    build();el('graphSource').value=String(state.start);
    if(name)el('graphName').value=name;
    updateMode('move');reset();render();
  }
  function encodeState(state){
    const bytes=new TextEncoder().encode(JSON.stringify(state));
    let binary='';bytes.forEach(byte=>binary+=String.fromCharCode(byte));
    return btoa(binary).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
  }
  function decodeState(token){
    if(token.length>12000)throw Error('This graph link is too large.');
    const base=token.replace(/-/g,'+').replace(/_/g,'/');
    const binary=atob(base.padEnd(Math.ceil(base.length/4)*4,'='));
    const bytes=Uint8Array.from(binary,char=>char.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes));
  }
  function importSharedState(){
    const query=location.hash.split('?')[1]||'';
    const token=new URLSearchParams(query).get('state')||'';
    if(!token||token===lastShareToken)return false;
    try{
      loadState(decodeState(token));
      lastShareToken=token;
      el('graphSaveStatus').textContent='Shared graph loaded.';
      return true;
    }catch(error){el('graphSaveStatus').textContent=error.message;return false;}
  }
  function saveCurrent(){
    const name=el('graphName').value.trim()||'My graph';
    const saved=savedList();
    saved.push({name,state:graphState()});
    try{
      localStorage.setItem(storageKey,JSON.stringify(saved));
      refreshSaved();el('savedGraphs').value=String(saved.length-1);
      el('graphLoadSaved').disabled=false;
      el('graphSaveStatus').textContent='Saved “'+name+'” in this browser.';
    }catch{el('graphSaveStatus').textContent='Could not save. Browser storage may be unavailable.';}
  }
  function loadSaved(){
    const item=savedList()[Number(el('savedGraphs').value)];
    if(!item)return;
    try{loadState(item.state,item.name);el('graphSaveStatus').textContent='Loaded “'+item.name+'”.';}
    catch(error){el('graphSaveStatus').textContent=error.message;}
  }
  function deleteSaved(){
    const index=Number(el('savedGraphs').value);if(!el('savedGraphs').value)return;
    const saved=savedList();if(index<0||index>=saved.length)return;
    const name=saved[index].name;saved.splice(index,1);
    try{localStorage.setItem(storageKey,JSON.stringify(saved));refreshSaved();el('graphSaveStatus').textContent='Deleted “'+name+'”.';}
    catch{el('graphSaveStatus').textContent='Could not update saved graphs.';}
  }
  async function shareCurrent(){
    const url=new URL(location.href);
    url.hash='/graph?state='+encodeState(graphState());
    el('graphShareLink').value=url.href;el('graphShareLink').hidden=false;
    try{
      await navigator.clipboard.writeText(url.href);
      el('graphSaveStatus').textContent='Share link copied.';
    }catch{
      el('graphShareLink').focus();el('graphShareLink').select();
      el('graphSaveStatus').textContent='Copy the selected link.';
    }
  }
  for(const algorithm of algorithms){
    const button=document.createElement('button');button.type='button';button.textContent=algorithm.name;button.dataset.algorithm=algorithm.id;
    button.addEventListener('click',()=>{selected=algorithm.id;reset();});
    el('graphAlgorithms').append(button);
  }
  for(const [modeId,label] of [['move','Move nodes'],['connect','Connect nodes'],['delete','Remove node'],['weight','Edit edge weights']]){
    const button=document.createElement('button');button.type='button';button.textContent=label;button.dataset.mode=modeId;
    button.addEventListener('click',()=>updateMode(modeId));el('graphEditorActions').append(button);
  }
  el('graphAddNode').addEventListener('click',addNode);
  el('graphApplyWeight').addEventListener('click',applyWeight);
  el('graphCanvas').addEventListener('pointermove',moveNode);
  el('graphCanvas').addEventListener('pointerup',()=>{dragging=-1;});
  for(const [language,tab] of [['js','graphJsTab'],['c','graphCTab'],['java','graphJavaTab']])el(tab).addEventListener('click',()=>{codeLanguage=language;render();});
  el('graphSource').addEventListener('change',reset);
  el('savedGraphs').addEventListener('change',()=>{el('graphLoadSaved').disabled=el('savedGraphs').value==='';});
  el('graphSave').addEventListener('click',saveCurrent);
  el('graphLoadSaved').addEventListener('click',loadSaved);
  el('graphDeleteSaved').addEventListener('click',deleteSaved);
  el('graphShare').addEventListener('click',shareCurrent);
  el('graphStart').addEventListener('click',()=>{if(complete())reset();playing=true;last=0;render();frame=requestAnimationFrame(tick);});
  el('graphPause').addEventListener('click',pause);
  el('graphStep').addEventListener('click',advance);
  el('graphReset').addEventListener('click',reset);
  build();reset();updateMode('move');refreshSaved();
  function show(requested){
    const imported=importSharedState();
    const requestedItem=algorithms.find(item=>item.id===requested||item.route===requested);
    if(!imported&&requestedItem&&selected!==requestedItem.id){
      selected=requestedItem.id;el('graphSource').value='0';reset();
    }
    render();
  }
  return {cards:()=>algorithms.map(item=>({id:item.route||item.id,name:item.name})),show,hide(){if(playing)pause();}};
})();
