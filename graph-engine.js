const AlgoHiveGraph = (() => {
  const points=[
    [100,205],[245,95],[245,315],[420,95],[420,315],[590,145],[590,270],[735,205]
  ];
  const edges=[
    [0,1,4],[0,2,2],[1,2,1],[1,3,5],[2,4,7],
    [3,4,2],[3,5,3],[4,5,2],[4,6,4],[5,6,1],[5,7,6],[6,7,2]
  ];
  const graph={points,edges};
  function* bfs(start,activeGraph=graph){
    const seen=Array(activeGraph.points.length).fill(false),queue=[start],order=[];
    seen[start]=true;
    yield {type:'begin',node:start,frontier:queue.slice(),order:order.slice()};
    while(queue.length){
      const node=queue.shift();order.push(node);
      yield {type:'visit',node,frontier:queue.slice(),order:order.slice()};
      for(const [next] of neighbors(node,activeGraph)){
        yield {type:'inspect',node,next,frontier:queue.slice(),order:order.slice()};
        if(!seen[next]){
          seen[next]=true;queue.push(next);
          yield {type:'discover',node,next,frontier:queue.slice(),order:order.slice()};
        }
      }
    }
    yield {type:'complete',order:order.slice(),frontier:[]};
  }
  function* dfs(start,activeGraph=graph){
    const seen=Array(activeGraph.points.length).fill(false),stack=[start],order=[];
    yield {type:'begin',node:start,frontier:stack.slice(),order:order.slice()};
    while(stack.length){
      const node=stack.pop();
      if(seen[node])continue;
      seen[node]=true;order.push(node);
      yield {type:'visit',node,frontier:stack.slice(),order:order.slice()};
      const nexts=neighbors(node,activeGraph).map(([n])=>n).reverse();
      for(const next of nexts){
        yield {type:'inspect',node,next,frontier:stack.slice(),order:order.slice()};
        if(!seen[next]){
          stack.push(next);
          yield {type:'discover',node,next,frontier:stack.slice(),order:order.slice()};
        }
      }
    }
    yield {type:'complete',order:order.slice(),frontier:[]};
  }
  function* dijkstra(start,activeGraph=graph){
    const dist=Array(activeGraph.points.length).fill(Infinity),done=Array(activeGraph.points.length).fill(false),prev=Array(activeGraph.points.length).fill(-1);
    const order=[];
    dist[start]=0;
    yield {type:'begin',node:start,dist:dist.slice(),prev:prev.slice(),order:order.slice()};
    while(true){
      let node=-1;
      for(let i=0;i<activeGraph.points.length;i++)if(!done[i]&&(node<0||dist[i]<dist[node]))node=i;
      if(node<0||dist[node]===Infinity)break;
      done[node]=true;order.push(node);
      yield {type:'visit',node,dist:dist.slice(),prev:prev.slice(),order:order.slice()};
      for(const [next,weight] of neighbors(node,activeGraph)){
        if(done[next])continue;
        const candidate=dist[node]+weight;
        yield {type:'inspect',node,next,weight,candidate,dist:dist.slice(),prev:prev.slice(),order:order.slice()};
        if(candidate<dist[next]){
          dist[next]=candidate;prev[next]=node;
          yield {type:'relax',node,next,weight,candidate,dist:dist.slice(),prev:prev.slice(),order:order.slice()};
        }
      }
    }
    yield {type:'complete',dist:dist.slice(),prev:prev.slice(),order:order.slice()};
  }
  function neighbors(node,activeGraph=graph){
    const result=[];
    for(const [a,b,weight] of activeGraph.edges){
      if(a===node)result.push([b,weight]);
      else if(b===node)result.push([a,weight]);
    }
    return result.sort((a,b)=>a[0]-b[0]);
  }
  return {graph,neighbors,bfs,dfs,dijkstra};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=AlgoHiveGraph;


