const TST_CODE = `private Node put(Node x, String key, Value val, int d) {
    char c = key.charAt(d);
    if (x == null) { x = new Node(); x.c = c; }
    if      (c < x.c)              x.left  = put(x.left,  key, val, d);
    else if (c > x.c)              x.right = put(x.right, key, val, d);
    else if (d < key.length() - 1) x.mid   = put(x.mid,   key, val, d+1);
    else                           x.val   = val;
    return x;
}`;

function runTST({ words }) {
  const steps = [];
  const nodes = {};
  let nc = 0, rootId = null;

  const snap = () => JSON.parse(JSON.stringify(nodes));

  const push = (line, desc, extra = {}) => steps.push({
    line, desc,
    activeEdge: null, activeNode: null,
    treeEdges: new Set(), visitedNodes: new Set(), rejected: new Set(),
    state: {
      nodes: snap(), rootId,
      words,
      currentWord:   extra.cw     ?? null,
      currentD:      extra.d      ?? null,
      activePath:    extra.path   ?? [],
      activeNodeId:  extra.active ?? null,
    },
  });

  push(1, 'TST initialized (empty)');

  function put(parentId, field, key, d, path) {
    const c = key[d];
    const existing = parentId === null ? rootId : nodes[parentId][field];

    if (!existing) {
      const id = 'n' + nc++;
      nodes[id] = { id, c, val: null, left: null, mid: null, right: null };
      if (parentId === null) rootId = id;
      else nodes[parentId][field] = id;
      const p2 = [...path, id];
      push(2, `create node '${c}'`, { cw: key, d, path: p2, active: id });
      if (d < key.length - 1) put(id, 'mid', key, d + 1, p2);
      else { nodes[id].val = key; push(7, `val = "${key}"`, { cw: key, d, path: p2, active: id }); }
      return;
    }

    const nid = existing;
    const n   = nodes[nid];
    const p2  = [...path, nid];
    push(3, `node '${n.c}', char='${c}'`, { cw: key, d, path: p2, active: nid });

    if (c < n.c) {
      push(4, `'${c}' < '${n.c}' → go left`, { cw: key, d, path: p2, active: nid });
      put(nid, 'left', key, d, p2);
    } else if (c > n.c) {
      push(5, `'${c}' > '${n.c}' → go right`, { cw: key, d, path: p2, active: nid });
      put(nid, 'right', key, d, p2);
    } else if (d < key.length - 1) {
      push(6, `'${c}' = '${n.c}' → go mid, d=${d + 1}`, { cw: key, d: d + 1, path: p2, active: nid });
      put(nid, 'mid', key, d + 1, p2);
    } else {
      nodes[nid].val = key;
      push(7, `val = "${key}"`, { cw: key, d, path: p2, active: nid });
    }
  }

  for (const word of words) {
    push(1, `put("${word}")`, { cw: word, d: 0 });
    put(null, null, word, 0, []);
    push(8, `"${word}" inserted`, { cw: word });
  }

  push(8, 'All words inserted');
  return { steps, code: TST_CODE, language: 'java', tableKind: 'tst' };
}

function TSTStage({ step }) {
  const s = step.state;
  if (!s) return null;
  const { nodes, rootId, currentWord, currentD, activePath, activeNodeId } = s;
  const activeSet = new Set(activePath || []);

  /* ── layout: in-order (left → node → right), mid goes one level deeper ── */
  const pos = {};
  const XSTEP = 48, YSTEP = 54;
  let xc = 0;
  function layout(id, depth) {
    if (!id || !nodes[id]) return;
    const n = nodes[id];
    layout(n.left,  depth);
    pos[id] = { x: xc * XSTEP + 26, y: depth * YSTEP + 30 };
    xc++;
    layout(n.mid,   depth + 1);
    layout(n.right, depth);
  }
  layout(rootId, 0);

  const xs = Object.values(pos).map(p => p.x);
  const ys = Object.values(pos).map(p => p.y);
  const W  = xs.length ? Math.max(...xs) + 38 : 200;
  const H  = ys.length ? Math.max(...ys) + 44 : 100;

  return (
    <div className="custom-stage">
      {currentWord && (
        <div className="tst-word-row">
          <span className="tst-label">inserting</span>
          {currentWord.split('').map((c, i) => (
            <span key={i} className={`char-cell${i === currentD ? ' char-cell--current' : i < currentD ? ' char-cell--match' : ''}`}>
              {c}
            </span>
          ))}
        </div>
      )}

      <div className="tst-canvas">
        <svg width={W} height={H} style={{ display: 'block', minWidth: '100%' }}>
          {/* edges */}
          {Object.entries(nodes).map(([id, n]) => {
            const p = pos[id]; if (!p) return null;
            return [
              n.left  && pos[n.left]  ? <line key={`${id}l`} x1={p.x} y1={p.y} x2={pos[n.left].x}  y2={pos[n.left].y}  className="tst-edge tst-edge--lr"  /> : null,
              n.right && pos[n.right] ? <line key={`${id}r`} x1={p.x} y1={p.y} x2={pos[n.right].x} y2={pos[n.right].y} className="tst-edge tst-edge--lr"  /> : null,
              n.mid   && pos[n.mid]   ? <line key={`${id}m`} x1={p.x} y1={p.y} x2={pos[n.mid].x}   y2={pos[n.mid].y}   className="tst-edge tst-edge--mid" /> : null,
            ];
          })}
          {/* nodes */}
          {Object.entries(pos).map(([id, { x, y }]) => {
            const n      = nodes[id]; if (!n) return null;
            const isAct  = id === activeNodeId;
            const isPath = activeSet.has(id) && !isAct;
            return (
              <g key={id}>
                <circle
                  cx={x} cy={y} r={18}
                  fill={isAct ? 'var(--accent)' : isPath ? 'var(--active-soft)' : n.val ? 'var(--visited-soft)' : 'var(--paper)'}
                  stroke={isAct ? 'var(--accent)' : isPath ? 'var(--active)' : n.val ? 'var(--visited)' : 'var(--rule)'}
                  strokeWidth={isAct || isPath ? 2.5 : 1.5}
                />
                <text
                  x={x} y={y}
                  textAnchor="middle" dominantBaseline="central"
                  style={{
                    fontFamily: 'var(--font-mono)', fontSize: 13,
                    fontWeight: isAct ? 700 : 400,
                    fill: isAct ? 'var(--paper)' : n.val ? 'var(--visited)' : 'var(--ink)',
                    userSelect: 'none',
                  }}>
                  {n.c}
                </text>
                {n.val && <circle cx={x + 14} cy={y - 14} r={4} fill="var(--visited)" />}
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

window.Algorithms = window.Algorithms || {};
window.Algorithms.tst = {
  id: 'tst', label: 'TST',
  isCustom: true, Stage: TSTStage,
  run: runTST,
};
