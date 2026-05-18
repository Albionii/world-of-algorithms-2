const BFS_CODE = `public BreadthFirstPaths(Graph G, int s) {
    edgeTo = new int[G.V()];
    distTo = new int[G.V()];
    marked = new boolean[G.V()];
    for (int v = 0; v < G.V(); v++)
        distTo[v] = INFINITY;

    Queue<Integer> q = new Queue<>();
    distTo[s] = 0;
    marked[s] = true;
    q.enqueue(s);

    while (!q.isEmpty()) {
        int v = q.dequeue();
        for (int w : G.adj(v)) {
            if (!marked[w]) {
                edgeTo[w]  = v;
                distTo[w]  = distTo[v] + 1;
                marked[w]  = true;
                q.enqueue(w);
            }
        }
    }
}`;

function runBFS(graph, { source, directed }) {
  const { adjList, neighborsSorted } = window.AlgoShared;
  const adj = adjList(graph, directed);
  const distTo = new Map();
  const edgeTo = new Map();
  const marked = new Set();
  const treeEdges = new Set();
  const queue = [];
  const steps = [];

  const push = (line, desc, extra = {}) => steps.push({
    line, desc,
    activeEdge: extra.activeEdge ?? null,
    activeNode: extra.activeNode ?? null,
    treeEdges: new Set(treeEdges),
    visitedNodes: new Set(marked),
    rejected: new Set(),
    state: { distTo: new Map(distTo), edgeTo: new Map(edgeTo), queue: [...queue] },
  });

  for (const n of graph.nodes) distTo.set(n.id, Infinity);
  push(5, 'Initialize distTo[] = ∞');
  distTo.set(source, 0);
  marked.add(source);
  queue.push(source);
  push(11, `Enqueue source ${source}`, { activeNode: source });

  while (queue.length) {
    const v = queue.shift();
    push(14, `dequeue → ${v}`, { activeNode: v });
    for (const e of neighborsSorted(adj, v)) {
      const w = e.to;
      push(15, `examine ${v}→${w}`, { activeNode: v, activeEdge: e.id });
      if (!marked.has(w)) {
        edgeTo.set(w, e.id);
        distTo.set(w, distTo.get(v) + 1);
        marked.add(w);
        queue.push(w);
        treeEdges.add(e.id);
        push(20, `enqueue ${w}; distTo=${distTo.get(w)}`, { activeNode: v, activeEdge: e.id });
      } else {
        push(16, `${w} already marked — skip`, { activeNode: v, activeEdge: e.id });
      }
    }
  }
  push(23, 'Queue empty');
  return { steps, code: BFS_CODE, language: 'java', tableKind: 'distEdge' };
}

window.Algorithms.bfs = {
  id: 'bfs',
  label: 'BFS',
  needsTarget: false,
  weighted: false,
  run: runBFS,
};
