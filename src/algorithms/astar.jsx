const ASTAR_CODE = `public void aStar(Graph G, int s, int t) {
    distTo = new double[G.V()];
    edgeTo = new DirectedEdge[G.V()];
    for (int v = 0; v < G.V(); v++)
        distTo[v] = Double.POSITIVE_INFINITY;
    distTo[s] = 0.0;

    pq = new IndexMinPQ<Double>(G.V());
    pq.insert(s, h(s, t));
    while (!pq.isEmpty()) {
        int v = pq.delMin();
        if (v == t) return;                   // goal reached
        for (DirectedEdge e : G.adj(v)) {
            int w = e.to();
            double g = distTo[v] + e.weight();
            if (g < distTo[w]) {
                distTo[w] = g;
                edgeTo[w] = e;
                pq.insertOrChange(w, g + h(w, t));
            }
        }
    }
}`;

function runAStar(graph, { source, target, directed }) {
  const { adjList, neighborsSorted, fmt } = window.AlgoShared;
  const adj = adjList(graph, directed);
  const nodeById = new Map(graph.nodes.map(n => [n.id, n]));
  const tgt = nodeById.get(target);

  // Euclidean distance to target, scaled into the same range as edge weights
  const h = (id) => {
    const n = nodeById.get(id);
    if (!n || !tgt) return 0;
    return Math.hypot(n.x - tgt.x, n.y - tgt.y) / 200;
  };

  const distTo = new Map();
  const edgeTo = new Map();
  const treeEdges = new Set();
  const visited = new Set();
  const pq = new Map();
  const steps = [];

  const push = (line, desc, extra = {}) => steps.push({
    line, desc,
    activeEdge: extra.activeEdge ?? null,
    activeNode: extra.activeNode ?? null,
    treeEdges: new Set(treeEdges),
    visitedNodes: new Set(visited),
    rejected: new Set(),
    state: {
      distTo: new Map(distTo),
      edgeTo: new Map(edgeTo),
      pq: [...pq.entries()].sort((a, b) => a[1] - b[1]).map(([k, v]) => ({ v: k, f: v })),
      h: graph.nodes.map(n => ({ id: n.id, h: h(n.id) })),
    },
  });

  for (const n of graph.nodes) distTo.set(n.id, Infinity);
  distTo.set(source, 0);
  pq.set(source, h(source));
  push(8, `Insert source ${source} with f = h = ${fmt(h(source))}`);

  while (pq.size) {
    let v = null, best = Infinity;
    for (const [k, f] of pq) if (f < best) { best = f; v = k; }
    pq.delete(v);
    visited.add(v);
    push(11, `delMin → ${v} (f=${fmt(best)})`, { activeNode: v });
    if (v === target) {
      push(12, `Goal ${target} reached — done`, { activeNode: v });
      break;
    }
    for (const e of neighborsSorted(adj, v)) {
      const w = e.to;
      push(14, `examine ${v}→${w}`, { activeNode: v, activeEdge: e.id });
      const g = distTo.get(v) + e.w;
      if (g < distTo.get(w)) {
        if (edgeTo.has(w)) treeEdges.delete(edgeTo.get(w));
        distTo.set(w, g);
        edgeTo.set(w, e.id);
        treeEdges.add(e.id);
        const f = g + h(w);
        pq.set(w, f);
        push(19, `update ${w}: g=${fmt(g)}, f=${fmt(f)}`, { activeNode: v, activeEdge: e.id });
      }
    }
  }
  return { steps, code: ASTAR_CODE, language: 'java', tableKind: 'astar' };
}

window.Algorithms.astar = {
  id: 'astar',
  label: 'A*',
  needsTarget: true,
  weighted: true,
  run: runAStar,
};
