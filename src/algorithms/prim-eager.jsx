const PRIM_EAGER_CODE = `public PrimMST(EdgeWeightedGraph G) {
    edgeTo = new Edge[G.V()];
    distTo = new double[G.V()];
    marked = new boolean[G.V()];
    pq = new IndexMinPQ<Double>(G.V());
    for (int v = 0; v < G.V(); v++)
        distTo[v] = Double.POSITIVE_INFINITY;
    distTo[0] = 0.0;
    pq.insert(0, 0.0);
    while (!pq.isEmpty()) {
        int v = pq.delMin();
        scan(G, v);
    }
}

private void scan(EdgeWeightedGraph G, int v) {
    marked[v] = true;
    for (Edge e : G.adj(v)) {
        int w = e.other(v);
        if (marked[w]) continue;
        if (e.weight() < distTo[w]) {
            distTo[w] = e.weight();
            edgeTo[w] = e;
            if (pq.contains(w)) pq.decreaseKey(w, distTo[w]);
            else                pq.insert(w, distTo[w]);
        }
    }
}`;

function runPrimEager(graph) {
  const { adjList, neighborsSorted, fmt } = window.AlgoShared;
  const sortedIds = graph.nodes.map(n => n.id).sort((a, b) => a - b);
  if (sortedIds.length === 0) return { steps: [], code: PRIM_EAGER_CODE, language: 'java', tableKind: 'primEager' };
  const startNode = sortedIds[0];

  const adj = adjList(graph, false);
  const marked = new Set();
  const treeEdges = new Set();
  const edgeTo = new Map();
  const distTo = new Map();
  const pq = [];
  const steps = [];

  for (const n of graph.nodes) distTo.set(n.id, Infinity);

  const push = (line, desc, extra = {}) => steps.push({
    line, desc,
    activeEdge: extra.activeEdge ?? null,
    activeNode: extra.activeNode ?? null,
    treeEdges: new Set(treeEdges),
    visitedNodes: new Set(marked),
    rejected: new Set(),
    state: { edgeTo: new Map(edgeTo), distTo: new Map(distTo), startNode },
  });

  function pqInsertOrUpdate(v, weight) {
    const idx = pq.findIndex(e => e.v === v);
    if (idx >= 0) pq.splice(idx, 1);
    pq.push({ v, weight });
    pq.sort((a, b) => a.weight - b.weight);
  }

  function scan(v) {
    marked.add(v);
    push(17, `scan ${v} — mark it`, { activeNode: v });
    for (const e of neighborsSorted(adj, v)) {
      const w = e.to;
      if (marked.has(w)) continue;
      if (e.w < distTo.get(w)) {
        distTo.set(w, e.w);
        edgeTo.set(w, e.id);
        pqInsertOrUpdate(w, e.w);
        push(22, `update distTo[${w}]=${fmt(e.w)}, edgeTo[${w}]=${v}–${w}`, { activeNode: v, activeEdge: e.id });
      }
    }
  }

  distTo.set(startNode, 0);
  push(8, `Initialize: distTo[] = ∞, distTo[${startNode}] = 0`);
  pq.push({ v: startNode, weight: 0 });

  while (pq.length > 0) {
    const { v } = pq.shift();
    const eid = edgeTo.get(v);
    if (eid !== undefined) treeEdges.add(eid);
    push(11, `delMin → vertex ${v} (key=${fmt(distTo.get(v))})`, { activeNode: v, activeEdge: eid || null });
    scan(v);
  }

  push(10, 'MST complete');
  return { steps, code: PRIM_EAGER_CODE, language: 'java', tableKind: 'primEager' };
}

window.Algorithms['prim-eager'] = {
  id: 'prim-eager',
  label: 'Prim (eager)',
  needsTarget: false,
  weighted: true,
  noSource: true,
  forceUndirected: true,
  run: runPrimEager,
};
