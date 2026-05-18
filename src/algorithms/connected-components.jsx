const CC_CODE = `public CC(Graph G) {
    marked = new boolean[G.V()];
    id = new int[G.V()];
    count = 0;
    for (int v = 0; v < G.V(); v++) {
        if (!marked[v]) {
            dfs(G, v);
            count++;
        }
    }
}

private void dfs(Graph G, int v) {
    marked[v] = true;
    id[v] = count;
    for (int w : G.adj(v)) {
        if (!marked[w]) dfs(G, w);
    }
}`;

function runCC(graph) {
  const { adjList, neighborsSorted } = window.AlgoShared;
  // CC is inherently undirected — directed flag is ignored
  const adj = adjList(graph, false);
  const marked = new Set();
  const edgeTo = new Map();
  const componentId = new Map();
  const treeEdges = new Set();
  let count = 0;
  const steps = [];

  const push = (line, desc, extra = {}) => steps.push({
    line, desc,
    activeEdge: extra.activeEdge ?? null,
    activeNode: extra.activeNode ?? null,
    treeEdges: new Set(treeEdges),
    visitedNodes: new Set(marked),
    rejected: new Set(),
    state: {
      marked: new Set(marked),
      componentId: new Map(componentId),
      count,
    },
  });

  function dfs(v) {
    marked.add(v);
    componentId.set(v, count);
    push(14, `mark ${v},  id[${v}] = ${count}`, { activeNode: v });
    for (const e of neighborsSorted(adj, v)) {
      const w = e.to;
      push(15, `examine edge ${v}–${w}`, { activeNode: v, activeEdge: e.id });
      if (!marked.has(w)) {
        edgeTo.set(w, e.id);
        treeEdges.add(e.id);
        dfs(w);
        push(14, `return to ${v}`, { activeNode: v });
      }
    }
  }

  push(3, 'Initialize marked[], id[], count = 0');

  for (const node of [...graph.nodes].sort((a, b) => a.id - b.id)) {
    if (!marked.has(node.id)) {
      push(4, `unmarked vertex ${node.id} — start component ${count}`);
      dfs(node.id);
      count++;
      push(6, `Component ${count - 1} complete`);
    }
  }

  push(7, `Done — ${count} connected component${count !== 1 ? 's' : ''}`);
  return { steps, code: CC_CODE, language: 'java', tableKind: 'cc' };
}

window.Algorithms.cc = {
  id: 'cc',
  label: 'Connected Comp.',
  needsTarget: false,
  weighted: false,
  noSource: true,
  forceUndirected: true,
  run: runCC,
};
