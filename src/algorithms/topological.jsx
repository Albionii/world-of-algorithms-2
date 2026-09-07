const TOPO_CODE = `public Topological(Digraph G) {
    order = new Stack<Integer>();
    marked = new boolean[G.V()];
    for (int v = 0; v < G.V(); v++)
        if (!marked[v]) dfs(G, v);
}

private void dfs(Digraph G, int v) {
    marked[v] = true;
    for (int w : G.adj(v))
        if (!marked[w]) dfs(G, w);
    order.push(v);
}`;

function runTopological(graph) {
  const { adjList, neighborsSorted } = window.AlgoShared;
  const adj = adjList(graph, true);
  const marked = new Set();
  const order = [];
  const treeEdges = new Set();
  const steps = [];

  const push = (line, desc, extra = {}) => steps.push({
    line, desc,
    activeEdge: extra.activeEdge ?? null,
    activeNode: extra.activeNode ?? null,
    treeEdges: new Set(treeEdges),
    visitedNodes: new Set(marked),
    rejected: new Set(),
    state: { order: [...order] },
  });

  function dfs(v) {
    marked.add(v);
    push(9, `dfs(${v})`, { activeNode: v });
    for (const e of neighborsSorted(adj, v)) {
      const w = e.to;
      push(10, `${v}→${w}`, { activeNode: v, activeEdge: e.id });
      if (!marked.has(w)) {
        treeEdges.add(e.id);
        dfs(w);
        push(9, `back at ${v}`, { activeNode: v });
      }
    }
    order.push(v);
    push(12, `push ${v} onto order stack`);
  }

  for (const node of [...graph.nodes].sort((a, b) => a.id - b.id)) {
    if (!marked.has(node.id)) {
      push(4, `start dfs from ${node.id}`);
      dfs(node.id);
    }
  }

  // topological order = reverse of post-order
  const finalOrder = [...order].reverse();
  push(5, `topological order: ${finalOrder.join(' → ')}`);
  steps[steps.length - 1].state.finalOrder = finalOrder;

  // reverse-postorder is only a valid topological order on a DAG; verify it
  // respects every edge, since this DFS never checks for cycles up front
  const posOf = new Map(finalOrder.map((id, i) => [id, i]));
  const hasCycle = graph.edges.some(e => posOf.get(e.from) >= posOf.get(e.to));
  if (hasCycle) {
    push(5, 'Cycle detected — this digraph is not a DAG, so no valid topological order exists');
    steps[steps.length - 1].state.finalOrder = finalOrder;
    steps[steps.length - 1].state.warning = 'Graph has a cycle: the order above does not respect every edge';
  }

  return { steps, code: TOPO_CODE, language: 'java', tableKind: 'topo' };
}

window.Algorithms.topo = {
  id: 'topo',
  label: 'Topological',
  needsTarget: false,
  weighted: false,
  forceDirected: true,
  run: runTopological,
};
