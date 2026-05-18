const HUFFMAN_CODE = `private static Node buildTrie(int[] freq) {
    MinPQ<Node> pq = new MinPQ<>();
    for (char c = 0; c < R; c++)
        if (freq[c] > 0)
            pq.insert(new Node(c, freq[c], null, null));

    while (pq.size() > 1) {
        Node x = pq.delMin();
        Node y = pq.delMin();
        Node parent = new Node('\\0', x.freq+y.freq, x, y);
        pq.insert(parent);
    }
    return pq.delMin();
}

private static void buildCode(String[] st, Node x, String s) {
    if (x.isLeaf()) { st[x.ch] = s; return; }
    buildCode(st, x.left,  s + '0');
    buildCode(st, x.right, s + '1');
}`;

function runHuffman({ text }) {
  const steps = [];
  let nc = 0;

  const freq = {};
  for (const c of text) freq[c] = (freq[c] || 0) + 1;

  const push = (line, desc, state) => steps.push({
    line, desc,
    activeEdge: null, activeNode: null,
    treeEdges: new Set(), visitedNodes: new Set(), rejected: new Set(),
    state: { freq, ...state },
  });

  push(1, 'Count character frequencies', {
    phase: 'freq', nodes: {}, pq: [], merging: null, codes: {},
  });

  const nodes = {};
  let pq = [];
  for (const [sym, f] of Object.entries(freq).sort((a, b) => a[1] - b[1])) {
    const id = 'n' + nc++;
    nodes[id] = { id, sym, freq: f, left: null, right: null };
    pq.push(id);
  }

  push(3, 'Insert leaf nodes into MinPQ', {
    phase: 'build',
    nodes: JSON.parse(JSON.stringify(nodes)),
    pq: [...pq], merging: null, codes: {},
  });

  while (pq.length > 1) {
    const xId = pq.shift(), yId = pq.shift();
    const x = nodes[xId], y = nodes[yId];

    push(7, `x = delMin() → ${x.sym || '⊕'}(${x.freq})`, {
      phase: 'build',
      nodes: JSON.parse(JSON.stringify(nodes)),
      pq: [...pq], merging: { x: xId, y: null }, codes: {},
    });

    push(8, `y = delMin() → ${y.sym || '⊕'}(${y.freq})`, {
      phase: 'build',
      nodes: JSON.parse(JSON.stringify(nodes)),
      pq: [...pq], merging: { x: xId, y: yId }, codes: {},
    });

    const pid = 'n' + nc++;
    nodes[pid] = { id: pid, sym: null, freq: x.freq + y.freq, left: xId, right: yId };
    let i = 0;
    while (i < pq.length && nodes[pq[i]].freq <= nodes[pid].freq) i++;
    pq.splice(i, 0, pid);

    push(9, `merge → new node freq=${x.freq + y.freq}`, {
      phase: 'build',
      nodes: JSON.parse(JSON.stringify(nodes)),
      pq: [...pq], merging: { x: xId, y: yId, parent: pid }, codes: {},
    });

    push(10, `pq.insert(parent) — PQ size = ${pq.length}`, {
      phase: 'build',
      nodes: JSON.parse(JSON.stringify(nodes)),
      pq: [...pq], merging: null, codes: {},
    });
  }

  const rootId = pq[0];
  const codes = {};
  function buildCodes(id, prefix) {
    const n = nodes[id];
    if (!n) return;
    if (n.sym !== null) { codes[n.sym] = prefix || '0'; return; }
    if (n.left)  buildCodes(n.left,  prefix + '0');
    if (n.right) buildCodes(n.right, prefix + '1');
  }
  buildCodes(rootId, '');

  push(14, 'Assign codewords (left=0, right=1)', {
    phase: 'codes',
    nodes: JSON.parse(JSON.stringify(nodes)),
    pq: [rootId], merging: null, codes: { ...codes }, rootId,
  });

  return { steps, code: HUFFMAN_CODE, language: 'java', tableKind: 'huffman' };
}

function HuffmanStage({ step }) {
  const s = step.state;
  if (!s) return null;

  if (s.phase === 'freq') {
    const entries = Object.entries(s.freq).sort((a, b) => b[1] - a[1]);
    return (
      <div className="custom-stage">
        <div className="custom-eyebrow">Character frequencies</div>
        <div className="huff-freq-grid">
          {entries.map(([c, f]) => (
            <div key={c} className="huff-freq-cell">
              <span className="huff-freq-sym">{c}</span>
              <span className="huff-freq-val">{f}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (s.phase === 'build') {
    const merging = s.merging || {};
    return (
      <div className="custom-stage">
        <div className="custom-eyebrow">MinPQ — ordered by frequency ↑</div>
        <div className="huff-pq-row">
          {s.pq.map(id => {
            const n = s.nodes[id];
            if (!n) return null;
            const isMerge = id === merging.x || id === merging.y;
            const isNew   = id === merging.parent;
            return (
              <div key={id} className={`huff-card${isMerge ? ' huff-card--merge' : ''}${isNew ? ' huff-card--new' : ''}`}>
                <span className="huff-card__sym">{n.sym !== null ? n.sym : '⊕'}</span>
                <span className="huff-card__freq">{n.freq}</span>
              </div>
            );
          })}
        </div>
        {merging.parent && s.nodes[merging.x] && s.nodes[merging.y] && (
          <div className="huff-merge-note">
            {s.nodes[merging.x].sym || '⊕'}({s.nodes[merging.x].freq})
            {' + '}
            {s.nodes[merging.y].sym || '⊕'}({s.nodes[merging.y].freq})
            {' → '}
            {s.nodes[merging.parent] ? s.nodes[merging.parent].freq : ''}
          </div>
        )}
      </div>
    );
  }

  if (s.phase === 'codes') {
    const entries = Object.entries(s.codes).sort((a, b) => a[1].length - b[1].length || a[0].localeCompare(b[0]));
    return (
      <div className="custom-stage">
        <div className="custom-eyebrow">Huffman codewords</div>
        <div className="huff-codes-list">
          {entries.map(([sym, code]) => (
            <div key={sym} className="huff-code-row">
              <span className="huff-code-sym">{sym}</span>
              <span className="huff-code-bits">{code}</span>
              <span className="huff-code-len">{code.length}b</span>
            </div>
          ))}
        </div>
      </div>
    );
  }
  return null;
}

window.Algorithms = window.Algorithms || {};
window.Algorithms.huffman = {
  id: 'huffman', label: 'Huffman',
  isCustom: true, Stage: HuffmanStage,
  run: runHuffman,
};
