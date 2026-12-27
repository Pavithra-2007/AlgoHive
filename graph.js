const AlgoHiveGraphUI = (() => {
  const el=id=>document.getElementById(id);
  const algorithms=[
    {id:'bfs',name:'Breadth-first search',run:AlgoHiveGraph.bfs,frontier:'Queue'},
    {id:'dfs',name:'Depth-first search',run:AlgoHiveGraph.dfs,frontier:'Stack'},
    {id:'dijkstra',name:"Dijkstra's algorithm",run:AlgoHiveGraph.dijkstra,frontier:''}
  ];
  let selected='bfs',iterator=null,event=null,step=0,playing=false,frame=0,last=0;
  let visited=[],frontier=[],order=[],dist=[],previous=[];
  const graph=AlgoHiveGraph.graph;
  const colorClass={unvisited:'',current:'current',frontier:'frontier',visited:'visited',path:'path'};
  function build(){
    const svg=el('graphCanvas');
    svg.replaceChildren();
    for(const [a,b,w] of graph.edges){
      const p1=graph.points[a],p2=graph.points[b];
      const group=document.createElementNS('http://www.w3.org/2000/svg','g');
      group.setAttribute('class','graph-edge');group.dataset.a=a;group.dataset.b=b;
      const line=document.createElementNS('http://www.w3.org/2000/svg','line');
      line.setAttribute('x1',p1[0]);line.setAttribute('y1',p1[1]);line.setAttribute('x2',p2[0]);line.setAttribute('y2',p2[1]);
      const label=document.createElementNS('http://www.w3.org/2000/svg','text');
      label.setAttribute('x',(p1[0]+p2[0])/2);label.setAttribute('y',(p1[1]+p2[1])/2-8);label.textContent=w;
      group.append(line,label);svg.append(group);
    }
    graph.points.forEach(([x,y],node)=>{
      const group=document.createElementNS('http://www.w3.org/2000/svg','g');
      group.setAttribute('class','graph-node');group.dataset.node=node;group.setAttribute('aria-label','Node '+(node+1));
      const circle=document.createElementNS('http://www.w3.org/2000/svg','circle');circle.setAttribute('cx',x);circle.setAttribute('cy',y);circle.setAttribute('r',27);
      const label=document.createElementNS('http://www.w3.org/2000/svg','text');label.setAttribute('x',x);label.setAttribute('y',y+5);label.textContent=node+1;
      group.append(circle,label);svg.append(group);
    });
  }
  function pause(){
    playing=false;cancelAnimationFrame(frame);last=0;render();
  }
  function reset(){
    playing=false;cancelAnimationFrame(frame);last=0;event=null;step=0;
    visited=Array(8).fill(false);frontier=[];order=[];dist=Array(8).fill(Infinity);previous=Array(8).fill(-1);
    const source=Number(el('graphSource').value);
    iterator=algorithms.find(a=>a.id===selected).run(source);
    render();
  }
  function explain(e){
    if(!e)return 'Press Next step to begin.';
    if(e.type==='begin')return 'Start at node '+(e.node+1)+'.';
    if(e.type==='visit')return 'Visit node '+(e.node+1)+'.';
    if(e.type==='inspect')return selected==='dijkstra'
      ?'Check edge '+(e.node+1)+' → '+(e.next+1)+' with weight '+e.weight+'.'
      :'Check neighbor node '+(e.next+1)+' from node '+(e.node+1)+'.';
    if(e.type==='discover')return 'Add node '+(e.next+1)+' to the '+algorithms.find(a=>a.id===selected).frontier.toLowerCase()+'.';
    if(e.type==='relax')return 'Update node '+(e.next+1)+' distance to '+e.candidate+'.';
    return 'Traversal complete.';
  }
  function render(){
    const current=event?.node;
    const queued=new Set(frontier),seen=new Set(order);
    const pathNodes=new Set();
    if(selected==='dijkstra'&&event?.type==='complete'){
      let node=Number(el('graphSource').value);
      pathNodes.add(node);
      while(previous[node]>=0){node=previous[node];pathNodes.add(node);}
    }
    for(const edge of el('graphCanvas').querySelectorAll('.graph-edge')){
      const a=Number(edge.dataset.a),b=Number(edge.dataset.b);
      const active=event&&(event.node===a&&event.next===b||event.node===b&&event.next===a);
      const onPath=pathNodes.has(a)&&pathNodes.has(b)&&
        ((previous[a]===b)||(previous[b]===a));
      edge.classList.toggle('active',!!active);
      edge.classList.toggle('path',!!onPath);
    }
    for(const node of el('graphCanvas').querySelectorAll('.graph-node')){
      const id=Number(node.dataset.node);
      node.setAttribute('class','graph-node '+(id===current?'current':pathNodes.has(id)?'path':queued.has(id)?'frontier':seen.has(id)?'visited':'unvisited'));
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
      item.innerHTML='<span>Node '+(i+1)+'</span><strong>'+(Number.isFinite(value)?value:'∞')+'</strong>';
      return item;
    }));
    const done=event?.type==='complete';
    el('graphStatus').textContent=done?'Traversal complete':playing?'Running':step?'Paused':'Ready';
    el('graphStart').disabled=playing||done;
    el('graphStart').textContent=done?'Restart':'Start';
    el('graphPause').disabled=!playing;
    el('graphStep').disabled=playing||done;
    for(const button of el('graphAlgorithms').children)button.setAttribute('aria-pressed',String(button.dataset.algorithm===selected));
  }
  function advance(){
    if(!iterator)return;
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
  function tick(t){
    if(!playing)return;
    if(!last)last=t;
    if(t-last>=900){last=t;advance();}
    if(playing)frame=requestAnimationFrame(tick);
  }
  algorithms.forEach(a=>{
    const button=document.createElement('button');button.type='button';button.textContent=a.name;
    button.dataset.algorithm=a.id;
    button.addEventListener('click',()=>{selected=a.id;reset();});
    el('graphAlgorithms').append(button);
  });
  for(let node=0;node<8;node++){
    const option=document.createElement('option');option.value=node;option.textContent='Node '+(node+1);el('graphSource').append(option);
  }
  el('graphSource').addEventListener('change',reset);
  el('graphStart').addEventListener('click',()=>{
    if(event?.type==='complete')reset();
    playing=true;last=0;render();frame=requestAnimationFrame(tick);
  });
  el('graphPause').addEventListener('click',pause);
  el('graphStep').addEventListener('click',advance);
  el('graphReset').addEventListener('click',reset);
  build();reset();
  function show(){render();}
  function hide(){if(playing)pause();}
  return {show,hide};
})();
