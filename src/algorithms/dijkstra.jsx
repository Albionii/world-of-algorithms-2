const DIJKSTRA_CODE = `public void dijkstra(EdgeWeightedDigraph G, int s) {
    distTo = new double[G.V()];
    edgeTo = new DirectedEdge[G.V()];
    for (int v = 0; v < G.V(); v++)
        distTo[v] = Double.POSITIVE_INFINITY;
    distTo[s] = 0.0;

    pq = new IndexMinPQ<Double>(G.V());
    pq.insert(s, 0.0);
    while (!pq.isEmpty()) {
        int v = pq.delMin();
        for (DirectedEdge e : G.adj(v))
            relax(e);
    }
}

private void relax(DirectedEdge e) {
    int v = e.from(), w = e.to();
    if (distTo[w] > distTo[v] + e.weight()) {
        distTo[w] = distTo[v] + e.weight();
        edgeTo[w] = e;
        if (pq.contains(w)) pq.changeKey(w, distTo[w]);
        else                pq.insert(w, distTo[w]);
    }
}`;

function runDijkstra(graph, { source, directed }) {
  const { adjList, neighborsSorted, fmt } = window.AlgoShared;
  const adj = adjList(graph, directed);
  const distTo = new Map();
  const edgeTo = new Map();
  const treeEdges = new Set();
  const visited = new Set();
  const pq = new Map();
  const steps = [];
  // Dijkstra's correctness relies on non-negative weights; the UI lets
  // edges be edited freely, so warn rather than silently return a
  // possibly-wrong shortest-paths tree.
  const warning = graph.edges.some(e => e.weight < 0)
    ? 'This graph has a negative edge weight — Dijkstra assumes non-negative weights, so the result may be wrong (use Bellman-Ford instead)'
    : null;

  const snapState = (extra) => ({
    distTo: new Map(distTo),
    edgeTo: new Map(edgeTo),
    pq: [...pq.entries()].sort((a, b) => a[1] - b[1]).map(([k, v]) => ({ v: k, d: v })),
    warning,
    ...extra,
  });

  const push = (line, desc, extra = {}) => steps.push({
    line, desc,
    activeEdge: extra.activeEdge ?? null,
    activeNode: extra.activeNode ?? null,
    treeEdges: new Set(treeEdges),
    visitedNodes: new Set(visited),
    rejected: new Set(),
    state: snapState(extra),
  });

  for (const n of graph.nodes) distTo.set(n.id, Infinity);
  distTo.set(source, 0);
  push(7, 'Initialize distTo[] to ∞');
  push(8, `distTo[${source}] = 0`);
  pq.set(source, 0);
  push(11, `Insert source ${source} into PQ`);

  while (pq.size) {
    let v = null, best = Infinity;
    for (const [k, d] of pq) if (d < best) { best = d; v = k; }
    pq.delete(v);
    visited.add(v);
    push(13, `delMin → vertex ${v}`, { activeNode: v });

    for (const e of neighborsSorted(adj, v)) {
      const edge = graph.edges.find(x => x.id === e.id);
      if (!edge) continue;
      push(14, `Relax edge ${edge.from}→${edge.to}`, { activeNode: v, activeEdge: e.id });
      const w = e.to;
      const nd = distTo.get(v) + e.w;
      push(21, `distTo[${w}] = ${fmt(distTo.get(w))}  vs  distTo[${v}]+w = ${fmt(nd)}`, { activeNode: v, activeEdge: e.id });
      if (distTo.get(w) > nd) {
        if (edgeTo.has(w)) treeEdges.delete(edgeTo.get(w));
        distTo.set(w, nd);
        edgeTo.set(w, e.id);
        treeEdges.add(e.id);
        if (pq.has(w)) {
          pq.set(w, nd);
          push(25, `decreaseKey(${w}, ${fmt(nd)})`, { activeNode: v, activeEdge: e.id });
        } else {
          pq.set(w, nd);
          push(26, `insert(${w}, ${fmt(nd)})`, { activeNode: v, activeEdge: e.id });
        }
      }
    }
  }
  push(15, 'PQ empty — shortest-paths tree complete');
  return { steps, code: DIJKSTRA_CODE, language: 'java', tableKind: 'distEdge' };
}

window.Algorithms.dijkstra = {
  id: 'dijkstra',
  label: 'Dijkstra',
  needsTarget: false,
  weighted: true,
  run: runDijkstra,
};
