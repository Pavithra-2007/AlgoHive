const AlgoHiveGraphUI = (() => {
  const el=id=>document.getElementById(id);
  const algorithms=[
    {id:'bfs',name:'Breadth-first search',run:AlgoHiveGraph.bfs,frontier:'Queue'},
    {id:'dfs',name:'Depth-first search',run:AlgoHiveGraph.dfs,frontier:'Stack'},
    {id:'dijkstra',name:"Dijkstra's algorithm",run:AlgoHiveGraph.dijkstra,frontier:''}
  ];
  let graphData=cloneGraph(AlgoHiveGraph.graph),selected='bfs',iterator=null,event=null,step=0,playing=false,frame=0,last=0;
  let visited=[],frontier=[],order=[],dist=[],previous=[],mode='move',pendingNode=-1,selectedEdge=null,dragging=-1;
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
    visited=Array(graphData.points.length).fill(false);frontier=[];order=[];
    dist=Array(graphData.points.length).fill(Infinity);previous=Array(graphData.points.length).fill(-1);
    const source=Number(el('graphSource').value);
    iterator=algorithms.find(a=>a.id===selected).run(source,graphData);
    render();
  }
  function explain(e){
    if(!e)return 'Press Next step to begin.';
    if(e.type==='begin')return 'Start at node '+(e.node+1)+'.';
    if(e.type==='visit')return 'Visit node '+(e.node+1)+'.';
    if(e.type==='inspect')return selected==='dijkstra'
      ?'Check edge '+(e.node+1)+' ↔ '+(e.next+1)+' with weight '+e.weight+'.'
      :'Check neighbor node '+(e.next+1)+' from node '+(e.node+1)+'.';
    if(e.type==='discover')return 'Add node '+(e.next+1)+' to the '+algorithms.find(a=>a.id===selected).frontier.toLowerCase()+'.';
    if(e.type==='relax')return 'Update node '+(e.next+1)+' distance to '+e.candidate+'.';
    return 'Traversal complete.';
  }
  function render(){
    const current=event?.node;
    const queued=new Set(frontier),seen=new Set(order);
    const pathEdges=new Set();
    if(selected==='dijkstra'&&complete())previous.forEach((parent,node)=>{if(parent>=0)pathEdges.add([Math.min(parent,node),Math.max(parent,node)].join(':'));});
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
    el('graphAlgorithmName').textContent=algorithms.find(a=>a.id===selected).name;
    el('graphStepCount').textContent='Step '+step;
    el('graphExplanation').textContent=explain(event);
    el('graphOrder').textContent=order.length?order.map(n=>n+1).join(' → '):'None yet';
    el('graphFrontierCard').hidden=selected==='dijkstra';
    el('frontierHeading').textContent=algorithms.find(a=>a.id===selected).frontier;
    el('graphFrontier').textContent=frontier.length?frontier.map(n=>n+1).join(', '):'Empty';
    el('graphDistancesWrap').hidden=selected!=='dijkstra';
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
      graphData.edges.push([pendingNode,node,Number(el('graphWeight').value)]);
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
    graphData.edges[selectedEdge][2]=Number(el('graphWeight').value);
    build();reset();setHint('Edge weight updated.');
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
  el('graphSource').addEventListener('change',reset);
  el('graphStart').addEventListener('click',()=>{if(complete())reset();playing=true;last=0;render();frame=requestAnimationFrame(tick);});
  el('graphPause').addEventListener('click',pause);
  el('graphStep').addEventListener('click',advance);
  el('graphReset').addEventListener('click',reset);
  build();reset();updateMode('move');
  return {show:render,hide(){if(playing)pause();}};
})();
