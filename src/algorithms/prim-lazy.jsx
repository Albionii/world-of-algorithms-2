const PRIM_LAZY_CODE = `public LazyPrimMST(EdgeWeightedGraph G) {
    pq = new MinPQ<Edge>();
    mst = new Queue<Edge>();
    marked = new boolean[G.V()];
    visit(G, 0);

    while (!pq.isEmpty() && mst.size() < G.V() - 1) {
        Edge e = pq.delMin();
        int v = e.either(), w = e.other(v);
        if (marked[v] && marked[w]) continue;
        mst.enqueue(e);
        if (!marked[v]) visit(G, v);
        if (!marked[w]) visit(G, w);
    }
}

private void visit(EdgeWeightedGraph G, int v) {
    marked[v] = true;
    for (Edge e : G.adj(v))
        if (!marked[e.other(v)])
            pq.insert(e);
}`;

function runPrimLazy(graph) {
  const { adjList, neighborsSorted, fmt } = window.AlgoShared;
  const sortedIds = graph.nodes.map(n => n.id).sort((a, b) => a - b);
  if (sortedIds.length === 0) return { steps: [], code: PRIM_LAZY_CODE, language: 'java', tableKind: 'primLazy' };
  const startNode = sortedIds[0];

  const adj = adjList(graph, false);
  const marked = new Set();
  const treeEdges = new Set();
  const mstOrder = [];
  const pq = [];
  const steps = [];

  const push = (line, desc, extra = {}) => steps.push({
    line, desc,
    activeEdge: extra.activeEdge ?? null,
    activeNode: extra.activeNode ?? null,
    treeEdges: new Set(treeEdges),
    visitedNodes: new Set(marked),
    rejected: new Set(),
    state: { mstOrder: [...mstOrder], pqSize: pq.length },
  });

  function visit(v) {
    marked.add(v);
    push(18, `mark ${v}`, { activeNode: v });
    for (const e of neighborsSorted(adj, v)) {
      const w = e.to;
      if (!marked.has(w)) {
        pq.push({ eid: e.id, v, w, weight: e.w });
        pq.sort((a, b) => a.weight - b.weight);
        push(21, `insert ${v}–${w} (w=${fmt(e.w)}) into PQ`, { activeNode: v, activeEdge: e.id });
      }
    }
  }

  push(2, 'Initialize PQ, MST queue, marked[]');
  visit(startNode);

  while (pq.length > 0 && mstOrder.length < graph.nodes.length - 1) {
    const { eid, v, w, weight } = pq.shift();
    push(8, `delMin → ${v}–${w} (w=${fmt(weight)})`, { activeEdge: eid });
    if (marked.has(v) && marked.has(w)) {
      push(10, `both ${v} and ${w} marked — obsolete, skip`, { activeEdge: eid });
      continue;
    }
    mstOrder.push(eid);
    treeEdges.add(eid);
    push(11, `add ${v}–${w} to MST`, { activeEdge: eid });
    if (!marked.has(v)) visit(v);
    if (!marked.has(w)) visit(w);
  }

  push(7, `MST complete — ${mstOrder.length} edge${mstOrder.length !== 1 ? 's' : ''}`);
  return { steps, code: PRIM_LAZY_CODE, language: 'java', tableKind: 'primLazy' };
}

window.Algorithms['prim-lazy'] = {
  id: 'prim-lazy',
  label: 'Prim (lazy)',
  needsTarget: false,
  weighted: true,
  noSource: true,
  forceUndirected: true,
  run: runPrimLazy,
};
