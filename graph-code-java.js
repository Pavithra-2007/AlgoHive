const AlgoHiveGraphCodeJava = {
bfs:`static void bfs(int[][] graph, int start) {
  boolean[] seen = new boolean[graph.length];
  Queue<Integer> queue = new ArrayDeque<>();
  seen[start] = true;
  queue.add(start);
  while (!queue.isEmpty()) {
    int node = queue.remove();
    System.out.print(node + " ");
    for (int next = 0; next < graph.length; next++)
      if (graph[node][next] > 0 && !seen[next]) {
        seen[next] = true;
        queue.add(next);
      }
  }
}`,
dfs:`static void dfs(int[][] graph, int start) {
  boolean[] seen = new boolean[graph.length];
  Deque<Integer> stack = new ArrayDeque<>();
  stack.push(start);
  while (!stack.isEmpty()) {
    int node = stack.pop();
    if (seen[node]) continue;
    seen[node] = true;
    System.out.print(node + " ");
    for (int next = graph.length - 1; next >= 0; next--)
      if (graph[node][next] > 0 && !seen[next]) stack.push(next);
  }
}`,
dijkstra:`static int[] dijkstra(int[][] graph, int start) {
  int n = graph.length;
  int[] dist = new int[n];
  boolean[] done = new boolean[n];
  Arrays.fill(dist, Integer.MAX_VALUE);
  dist[start] = 0;
  for (int count = 0; count < n; count++) {
    int node = -1;
    for (int i = 0; i < n; i++)
      if (!done[i] && (node < 0 || dist[i] < dist[node])) node = i;
    if (node < 0 || dist[node] == Integer.MAX_VALUE) break;
    done[node] = true;
    for (int next = 0; next < n; next++)
      if (graph[node][next] > 0 && dist[node] + graph[node][next] < dist[next])
        dist[next] = dist[node] + graph[node][next];
  }
  return dist;
}`,
bellmanFord:`static int[] bellmanFord(int[][] graph, int start) {
  int n = graph.length;
  int[] dist = new int[n];
  Arrays.fill(dist, Integer.MAX_VALUE);
  dist[start] = 0;
  for (int pass = 0; pass < n - 1; pass++) {
    boolean changed = false;
    for (int from = 0; from < n; from++)
      for (int to = 0; to < n; to++)
        if (graph[from][to] > 0 && dist[from] != Integer.MAX_VALUE &&
            dist[from] + graph[from][to] < dist[to]) {
          dist[to] = dist[from] + graph[from][to];
          changed = true;
        }
    if (!changed) break;
  }
  return dist;
}`,
prim:`static List<int[]> prim(int[][] graph, int start) {
  int n = graph.length;
  boolean[] used = new boolean[n];
  List<int[]> tree = new ArrayList<>();
  used[start] = true;
  for (int count = 0; count < n - 1; count++) {
    int best = Integer.MAX_VALUE, from = -1, to = -1;
    for (int a = 0; a < n; a++) if (used[a])
      for (int b = 0; b < n; b++)
        if (!used[b] && graph[a][b] > 0 && graph[a][b] < best) {
          best = graph[a][b]; from = a; to = b;
        }
    if (to < 0) break;
    used[to] = true;
    tree.add(new int[]{from, to, best});
  }
  return tree;
}`,
kruskal:`static List<int[]> kruskal(int[][] graph) {
  int n = graph.length;
  List<int[]> edges = new ArrayList<>(), tree = new ArrayList<>();
  int[] parent = new int[n];
  for (int i = 0; i < n; i++) parent[i] = i;
  for (int a = 0; a < n; a++)
    for (int b = a + 1; b < n; b++)
      if (graph[a][b] > 0) edges.add(new int[]{a,b,graph[a][b]});
  edges.sort(Comparator.comparingInt(edge -> edge[2]));
  for (int[] edge : edges) {
    int a = root(parent, edge[0]), b = root(parent, edge[1]);
    if (a != b) {
      parent[a] = b;
      tree.add(edge);
      if (tree.size() == n - 1) break;
    }
  }
  return tree;
}
static int root(int[] parent, int node) {
  if (parent[node] != node) parent[node] = root(parent, parent[node]);
  return parent[node];
}`
};
if(typeof module!=='undefined'&&module.exports)module.exports=AlgoHiveGraphCodeJava;
