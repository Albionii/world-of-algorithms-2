const KRUSKAL_CODE = `public KruskalMST(EdgeWeightedGraph G) {
    mst = new Queue<Edge>();
    MinPQ<Edge> pq = new MinPQ<>();
    for (Edge e : G.edges()) pq.insert(e);

    UF uf = new UF(G.V());
    while (!pq.isEmpty() && mst.size() < G.V() - 1) {
        Edge e = pq.delMin();
        int v = e.either(), w = e.other(v);
        if (!uf.connected(v, w)) {
            uf.union(v, w);
            mst.enqueue(e);
        }
    }
}`;

function runKruskal(graph) {
  const { fmt } = window.AlgoShared;
  const edges = [...graph.edges].sort((a, b) => a.weight - b.weight);
  const parent = new Map(graph.nodes.map(n => [n.id, n.id]));

  // path-compression union-find
  function find(x) {
    while (parent.get(x) !== x) {
      parent.set(x, parent.get(parent.get(x)));
      x = parent.get(x);
    }
    return x;
  }
  function union(a, b) { parent.set(find(a), find(b)); }

  const treeEdges = new Set();
  const rejected = new Set();
  const steps = [];

  const push = (line, desc, extra = {}) => steps.push({
    line, desc,
    activeEdge: extra.activeEdge ?? null,
    activeNode: null,
    treeEdges: new Set(treeEdges),
    visitedNodes: new Set(),
    rejected: new Set(rejected),
    state: {
      mst: [...treeEdges],
      considered: extra.considered || null,
      sorted: edges.map(e => e.id),
    },
  });

  push(3, `Sort ${edges.length} edges by weight`);

  for (const e of edges) {
    push(7, `delMin → ${e.from}–${e.to} (w=${fmt(e.weight)})`, { activeEdge: e.id, considered: e.id });
    if (find(e.from) !== find(e.to)) {
      union(e.from, e.to);
      treeEdges.add(e.id);
      push(10, `Accept — connects two components`, { activeEdge: e.id, considered: e.id });
    } else {
      rejected.add(e.id);
      push(9, `Reject — would form a cycle`, { activeEdge: e.id, considered: e.id });
    }
    if (treeEdges.size === graph.nodes.length - 1) break;
  }
  push(6, 'MST complete');
  return { steps, code: KRUSKAL_CODE, language: 'java', tableKind: 'mst' };
}

window.Algorithms.kruskal = {
  id: 'kruskal',
  label: 'Kruskal MST',
  needsTarget: false,
  weighted: true,
  forceUndirected: true,
  run: runKruskal,
};
