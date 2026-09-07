const BF_CODE = `public BellmanFordSP(EdgeWeightedDigraph G, int s) {
    distTo = new double[G.V()];
    edgeTo = new DirectedEdge[G.V()];
    for (int v = 0; v < G.V(); v++)
        distTo[v] = Double.POSITIVE_INFINITY;
    distTo[s] = 0.0;

    for (int pass = 0; pass < G.V() - 1; pass++) {
        for (int v = 0; v < G.V(); v++) {
            for (DirectedEdge e : G.adj(v)) {
                int w = e.to();
                if (distTo[w] > distTo[v] + e.weight()) {
                    distTo[w] = distTo[v] + e.weight();
                    edgeTo[w] = e;
                }
            }
        }
    }
}`;

function runBellmanFord(graph, { source, directed }) {
  const { adjList, neighborsSorted, fmt } = window.AlgoShared;
  const adj = adjList(graph, directed);
  const distTo = new Map();
  const edgeTo = new Map();
  const treeEdges = new Set();
  const steps = [];
  let warning = null;

  const push = (line, desc, extra = {}) => steps.push({
    line, desc,
    activeEdge: extra.activeEdge ?? null,
    activeNode: extra.activeNode ?? null,
    treeEdges: new Set(treeEdges),
    visitedNodes: new Set(),
    rejected: new Set(),
    state: { distTo: new Map(distTo), edgeTo: new Map(edgeTo), pass: extra.pass ?? 0, warning },
  });

  for (const n of graph.nodes) distTo.set(n.id, Infinity);
  distTo.set(source, 0);
  push(6, `distTo[${source}] = 0`);

  const V = graph.nodes.length;
  for (let pass = 0; pass < V - 1; pass++) {
    push(8, `Pass ${pass + 1} of ${V - 1}`, { pass: pass + 1 });
    let anyChange = false;
    for (const node of [...graph.nodes].sort((a, b) => a.id - b.id)) {
      const v = node.id;
      for (const e of neighborsSorted(adj, v)) {
        const w = e.to;
        push(11, `relax ${v}→${w}`, { activeNode: v, activeEdge: e.id, pass: pass + 1 });
        const nd = distTo.get(v) + e.w;
        if (distTo.get(w) > nd) {
          if (edgeTo.has(w)) treeEdges.delete(edgeTo.get(w));
          distTo.set(w, nd);
          edgeTo.set(w, e.id);
          treeEdges.add(e.id);
          anyChange = true;
          push(13, `update distTo[${w}] = ${fmt(nd)}`, { activeNode: v, activeEdge: e.id, pass: pass + 1 });
        }
      }
    }
    if (!anyChange) {
      push(8, `Pass ${pass + 1}: no changes — converged early`);
      break;
    }
  }

  // Bellman-Ford only guarantees correct distances after V-1 passes if
  // there's no negative cycle reachable from the source. One more check
  // pass tells us whether that assumption actually held.
  let stillRelaxes = false;
  for (const node of [...graph.nodes].sort((a, b) => a.id - b.id)) {
    const v = node.id;
    if (distTo.get(v) === Infinity) continue;
    for (const e of neighborsSorted(adj, v)) {
      if (distTo.get(v) + e.w < distTo.get(e.to) - 1e-9) { stillRelaxes = true; break; }
    }
    if (stillRelaxes) break;
  }
  if (stillRelaxes) {
    warning = 'Negative cycle reachable from the source — shortest paths are undefined; distTo[]/edgeTo[] above are not meaningful';
    push(8, warning);
  }

  return { steps, code: BF_CODE, language: 'java', tableKind: 'distEdge' };
}

window.Algorithms.bellman = {
  id: 'bellman',
  label: 'Bellman-Ford',
  needsTarget: false,
  weighted: true,
  run: runBellmanFord,
};
