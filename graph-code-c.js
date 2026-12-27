const AlgoHiveGraphCodeC = {
bfs:`void bfs(int graph[16][16], int n, int start) {
  int seen[16]={0}, queue[16], head=0, tail=0;
  seen[start]=1; queue[tail++]=start;
  while (head<tail) {
    int node=queue[head++];
    printf("%d ",node);
    for (int next=0;next<n;next++)
      if (graph[node][next]>0 && !seen[next]) {
        seen[next]=1; queue[tail++]=next;
      }
  }
}`,
dfs:`void dfsVisit(int graph[16][16], int n, int node, int seen[]) {
  seen[node]=1; printf("%d ",node);
  for (int next=0;next<n;next++)
    if (graph[node][next]>0 && !seen[next])
      dfsVisit(graph,n,next,seen);
}
void dfs(int graph[16][16], int n, int start) {
  int seen[16]={0};
  dfsVisit(graph,n,start,seen);
}`,
dijkstra:`void dijkstra(int graph[16][16], int n, int start, int dist[]) {
  int done[16]={0};
  for (int i=0;i<n;i++) dist[i]=999999;
  dist[start]=0;
  for (int count=0;count<n;count++) {
    int node=-1;
    for (int i=0;i<n;i++)
      if (!done[i] && (node<0 || dist[i]<dist[node])) node=i;
    if (node<0 || dist[node]==999999) break;
    done[node]=1;
    for (int next=0;next<n;next++)
      if (graph[node][next]>0 && dist[node]+graph[node][next]<dist[next])
        dist[next]=dist[node]+graph[node][next];
  }
}`,
bellmanFord:`void bellmanFord(int graph[16][16], int n, int start, int dist[]) {
  for (int i=0;i<n;i++) dist[i]=999999;
  dist[start]=0;
  for (int pass=0;pass<n-1;pass++) {
    int changed=0;
    for (int from=0;from<n;from++)
      for (int to=0;to<n;to++)
        if (graph[from][to]>0 && dist[from]!=999999 &&
            dist[from]+graph[from][to]<dist[to]) {
          dist[to]=dist[from]+graph[from][to]; changed=1;
        }
    if (!changed) break;
  }
}`,
prim:`void prim(int graph[16][16], int n, int start) {
  int used[16]={0}; used[start]=1;
  for (int count=0;count<n-1;count++) {
    int best=999999, from=-1, to=-1;
    for (int a=0;a<n;a++) if (used[a])
      for (int b=0;b<n;b++)
        if (!used[b] && graph[a][b]>0 && graph[a][b]<best) {
          best=graph[a][b]; from=a; to=b;
        }
    if (to<0) break;
    printf("%d - %d : %d\n",from,to,best);
    used[to]=1;
  }
}`,
kruskal:`typedef struct { int from, to, weight; } Edge;
int findRoot(int parent[], int x) {
  return parent[x]==x ? x : (parent[x]=findRoot(parent,parent[x]));
}
void kruskal(int graph[16][16], int n) {
  Edge edges[120]; int count=0, parent[16];
  for (int i=0;i<n;i++) parent[i]=i;
  for (int a=0;a<n;a++) for (int b=a+1;b<n;b++)
    if (graph[a][b]>0) edges[count++]=(Edge){a,b,graph[a][b]};
  for (int i=0;i<count;i++) for (int j=i+1;j<count;j++)
    if (edges[j].weight<edges[i].weight) {
      Edge t=edges[i]; edges[i]=edges[j]; edges[j]=t;
    }
  int added=0;
  for (int i=0;i<count && added<n-1;i++) {
    int a=findRoot(parent,edges[i].from),b=findRoot(parent,edges[i].to);
    if (a!=b) {
      parent[a]=b; added++;
      printf("%d - %d : %d\n",edges[i].from,edges[i].to,edges[i].weight);
    }
  }
}`
};
if(typeof module!=='undefined'&&module.exports)module.exports=AlgoHiveGraphCodeC;
