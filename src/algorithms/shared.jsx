/* Shared helpers + the window.Algorithms registry that each algorithm file populates. */

window.Algorithms = {};

function adjList(graph, directed) {
  const adj = new Map();
  for (const n of graph.nodes) adj.set(n.id, []);
  for (const e of graph.edges) {
    adj.get(e.from).push({ to: e.to, w: e.weight, id: e.id });
    if (!directed) adj.get(e.to).push({ to: e.from, w: e.weight, id: e.id });
  }
  return adj;
}

function neighborsSorted(adj, u) {
  const neighbors = adj.get(u);
  if (!neighbors) return [];
  return [...neighbors].sort((a, b) => a.to - b.to);
}

function fmt(v) {
  if (v === Infinity) return '∞';
  if (v === -Infinity) return '-∞';
  if (typeof v !== 'number') return String(v);
  if (Math.abs(v - Math.round(v)) < 1e-9) return String(Math.round(v));
  return v.toFixed(2);
}

window.AlgoShared = { adjList, neighborsSorted, fmt };
window.fmtNum = fmt;
