const DFS_CODE = `public DepthFirstPaths(Graph G, int s) {
    edgeTo = new int[G.V()];
    marked = new boolean[G.V()];
    dfs(G, s);
}

private void dfs(Graph G, int v) {
    marked[v] = true;
    for (int w : G.adj(v)) {
        if (!marked[w]) {
            edgeTo[w] = v;
            dfs(G, w);
        }
    }
}`;

function runDFS(graph, { source, directed }) {
  const { adjList, neighborsSorted } = window.AlgoShared;
  const adj = adjList(graph, directed);
  const edgeTo = new Map();
  const marked = new Set();
  const treeEdges = new Set();
  const stack = [];
  const steps = [];

  const push = (line, desc, extra = {}) => steps.push({
    line, desc,
    activeEdge: extra.activeEdge ?? null,
    activeNode: extra.activeNode ?? null,
    treeEdges: new Set(treeEdges),
    visitedNodes: new Set(marked),
    rejected: new Set(),
    state: { edgeTo: new Map(edgeTo), stack: [...stack] },
  });

  function dfs(v) {
    marked.add(v);
    stack.push(v);
    push(8, `mark ${v}`, { activeNode: v });
    for (const e of neighborsSorted(adj, v)) {
      const w = e.to;
      push(9, `look at ${v}→${w}`, { activeNode: v, activeEdge: e.id });
      if (!marked.has(w)) {
        edgeTo.set(w, e.id);
        treeEdges.add(e.id);
        push(11, `edgeTo[${w}] = ${v}`, { activeNode: v, activeEdge: e.id });
        push(12, `dfs(${w})`, { activeNode: w, activeEdge: e.id });
        dfs(w);
        push(8, `back at ${v}`, { activeNode: v });
      } else {
        push(10, `${w} already marked`, { activeNode: v, activeEdge: e.id });
      }
    }
    stack.pop();
  }

  push(3, `dfs(${source})`);
  dfs(source);
  push(14, 'DFS complete');
  return { steps, code: DFS_CODE, language: 'java', tableKind: 'edgeOnly' };
}

window.Algorithms.dfs = {
  id: 'dfs',
  label: 'DFS',
  needsTarget: false,
  weighted: false,
  run: runDFS,
};
