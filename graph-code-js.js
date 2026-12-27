const AlgoHiveGraphCodeJS = {
bfs:`function bfs(graph, start) {
  const seen = Array(graph.length).fill(false);
  const queue = [start], order = [];
  seen[start] = true;
  while (queue.length) {
    const node = queue.shift();
    order.push(node);
    for (let next = 0; next < graph.length; next++) {
      if (graph[node][next] > 0 && !seen[next]) {
        seen[next] = true;
        queue.push(next);
      }
    }
  }
  return order;
}`,
dfs:`function dfs(graph, start) {
  const seen = Array(graph.length).fill(false);
  const stack = [start], order = [];
  while (stack.length) {
    const node = stack.pop();
    if (seen[node]) continue;
    seen[node] = true;
    order.push(node);
    for (let next = graph.length - 1; next >= 0; next--) {
      if (graph[node][next] > 0 && !seen[next]) stack.push(next);
    }
  }
  return order;
}`,
dijkstra:`function dijkstra(graph, start) {
  const n = graph.length;
  const distance = Array(n).fill(Infinity);
  const done = Array(n).fill(false);
  distance[start] = 0;
  for (let count = 0; count < n; count++) {
    let node = -1;
    for (let i = 0; i < n; i++)
      if (!done[i] && (node < 0 || distance[i] < distance[node])) node = i;
    if (node < 0 || distance[node] === Infinity) break;
    done[node] = true;
    for (let next = 0; next < n; next++) {
      const weight = graph[node][next];
      if (weight > 0 && distance[node] + weight < distance[next])
        distance[next] = distance[node] + weight;
    }
  }
  return distance;
}`,
bellmanFord:`function bellmanFord(graph, start) {
  const n = graph.length;
  const distance = Array(n).fill(Infinity);
  distance[start] = 0;
  for (let pass = 0; pass < n - 1; pass++) {
    let changed = false;
    for (let from = 0; from < n; from++)
      for (let to = 0; to < n; to++) {
        const weight = graph[from][to];
        if (weight > 0 && distance[from] + weight < distance[to]) {
          distance[to] = distance[from] + weight;
          changed = true;
        }
      }
    if (!changed) break;
  }
  return distance;
}`,
prim:`function prim(graph, start = 0) {
  const n = graph.length, used = Array(n).fill(false), edges = [];
  used[start] = true;
  while (edges.length < n - 1) {
    let best = null;
    for (let from = 0; from < n; from++) if (used[from])
      for (let to = 0; to < n; to++) if (!used[to] && graph[from][to] > 0)
        if (!best || graph[from][to] < best.weight)
          best = { from, to, weight: graph[from][to] };
    if (!best) break;
    used[best.to] = true;
    edges.push(best);
  }
  return edges;
}`,
kruskal:`function kruskal(graph) {
  const parent = graph.map((_, i) => i);
  const find = x => parent[x] === x ? x : (parent[x] = find(parent[x]));
  const edges = [];
  for (let a = 0; a < graph.length; a++)
    for (let b = a + 1; b < graph.length; b++)
      if (graph[a][b] > 0) edges.push([a, b, graph[a][b]]);
  edges.sort((a, b) => a[2] - b[2]);
  const tree = [];
  for (const [a, b, weight] of edges) {
    const ra = find(a), rb = find(b);
    if (ra !== rb) {
      parent[ra] = rb;
      tree.push({ from: a, to: b, weight });
      if (tree.length === graph.length - 1) break;
    }
  }
  return tree;
}`
};
if(typeof module!=='undefined'&&module.exports)module.exports=AlgoHiveGraphCodeJS;
