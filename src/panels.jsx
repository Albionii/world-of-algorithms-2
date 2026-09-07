/* Side-panel tables, code drawer with Java highlighting, Boyer-Moore string stage. */

function WarningBanner({ text }) {
  if (!text) return null;
  return (
    <div style={{
      marginBottom: 12, padding: '8px 10px',
      border: '1px solid var(--accent)', borderRadius: 4,
      color: 'var(--accent)', fontFamily: 'var(--font-mono)',
      fontSize: '1.05rem', lineHeight: 1.4,
    }}>
      ⚠ {text}
    </div>
  );
}

function TableDistEdge({ step, graph, source, withDist = true }) {
  const ids = [...graph.nodes].map(n => n.id).sort((a, b) => a - b);
  const distTo = step.state.distTo || new Map();
  const edgeTo = step.state.edgeTo || new Map();
  return (
    <div>
      <WarningBanner text={step.state.warning} />
      <table className="atable">
        <thead>
          <tr>
            <th></th>
            <th>edgeTo[]</th>
            {withDist && <th>distTo[]</th>}
          </tr>
        </thead>
        <tbody>
          {ids.map(id => {
            const isSrc = id === source;
            const isActive = step.activeNode === id;
            const eid = edgeTo.get(id);
            const e = eid != null ? graph.edges.find(x => x.id === eid) : null;
            return (
              <tr key={id} className={isActive ? 'active' : ''}>
                <td className="idx">{id}</td>
                <td className={!e ? 'faint' : ''}>
                  {isSrc ? '—' : e ? `${e.from}→${e.to}` : '—'}
                </td>
                {withDist && (
                  <td className={distTo.get(id) === Infinity ? 'faint' : ''}>
                    {isSrc ? '0.0' : window.fmtNum(distTo.get(id))}
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function TableCC({ step, graph }) {
  const ids = [...graph.nodes].map(n => n.id).sort((a, b) => a - b);
  const marked = step.state.marked || new Set();
  const componentId = step.state.componentId || new Map();
  const count = step.state.count ?? 0;
  return (
    <div>
      <table className="atable">
        <thead>
          <tr><th></th><th>marked[]</th><th>id[]</th></tr>
        </thead>
        <tbody>
          {ids.map(id => {
            const isActive = step.activeNode === id;
            const isMarked = marked.has(id);
            const cid = componentId.get(id);
            return (
              <tr key={id} className={isActive ? 'active' : ''}>
                <td className="idx">{id}</td>
                <td className={!isMarked ? 'faint' : ''} style={{ color: isMarked ? 'var(--visited)' : undefined }}>
                  {isMarked ? 'T' : 'F'}
                </td>
                <td className={cid === undefined ? 'faint' : ''}>{cid !== undefined ? cid : '—'}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {count > 0 && (
        <div style={{ marginTop: 14, fontFamily: 'var(--font-mono)', fontSize: '1.1rem', color: 'var(--ink-soft)' }}>
          <span style={{ color: 'var(--ink-faint)', textTransform: 'uppercase', letterSpacing: '0.06em', fontSize: '1.0rem' }}>components found </span>
          <b style={{ color: 'var(--ink)' }}>{count}</b>
        </div>
      )}
    </div>
  );
}

function TableEdgeOnly({ step, graph, source }) {
  return <TableDistEdge step={step} graph={graph} source={source} withDist={false} />;
}

function TableMST({ step, graph }) {
  const sorted = step.state.sorted || [];
  const mst = new Set(step.state.mst || []);
  const considered = step.state.considered;
  return (
    <table className="atable">
      <thead>
        <tr><th></th><th>edge</th><th>w</th><th>in MST</th></tr>
      </thead>
      <tbody>
        {sorted.map((eid, i) => {
          const e = graph.edges.find(x => x.id === eid);
          if (!e) return null;
          return (
            <tr key={eid} className={considered === eid ? 'active' : ''}>
              <td className="idx">{i}</td>
              <td>{e.from}–{e.to}</td>
              <td>{window.fmtNum(e.weight)}</td>
              <td className={mst.has(eid) ? '' : 'faint'}>{mst.has(eid) ? '✓' : '·'}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

function TableTopo({ step }) {
  const order = step.state.order || [];
  const finalOrder = step.state.finalOrder;
  return (
    <div>
      <WarningBanner text={step.state.warning} />
      <div style={{ marginBottom: 12, fontFamily: 'var(--font-mono)', fontSize: '1.2rem', color: 'var(--ink-soft)' }}>
        <div style={{ color: 'var(--ink-faint)', letterSpacing: '0.06em', textTransform: 'uppercase', fontSize: '1.0rem', marginBottom: 4 }}>Post-order stack</div>
        {order.length === 0 ? <span style={{ color: 'var(--ink-faint)' }}>(empty)</span> : order.join(', ')}
      </div>
      {finalOrder && (
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.3rem' }}>
          <div style={{ color: 'var(--accent)', letterSpacing: '0.06em', textTransform: 'uppercase', fontSize: '1.0rem', marginBottom: 4 }}>Topological order</div>
          <b>{finalOrder.join(' → ')}</b>
        </div>
      )}
    </div>
  );
}

function TableAStar({ step, graph, source }) {
  const ids = [...graph.nodes].map(n => n.id).sort((a, b) => a - b);
  const distTo = step.state.distTo || new Map();
  const edgeTo = step.state.edgeTo || new Map();
  const h = new Map((step.state.h || []).map(({ id, h }) => [id, h]));
  return (
    <table className="atable">
      <thead>
        <tr><th></th><th>g</th><th>h</th><th>edgeTo</th></tr>
      </thead>
      <tbody>
        {ids.map(id => {
          const eid = edgeTo.get(id);
          const e = eid != null ? graph.edges.find(x => x.id === eid) : null;
          return (
            <tr key={id} className={step.activeNode === id ? 'active' : ''}>
              <td className="idx">{id}</td>
              <td className={distTo.get(id) === Infinity ? 'faint' : ''}>{id === source ? '0.0' : window.fmtNum(distTo.get(id))}</td>
              <td className="faint">{window.fmtNum(h.get(id) || 0)}</td>
              <td className={!e ? 'faint' : ''}>{id === source ? '—' : e ? `${e.from}→${e.to}` : '—'}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

function TableBM({ step }) {
  if (!step.state || !step.state.pattern) return null;
  const pat = step.state.pattern;
  const used = new Map();
  for (let j = 0; j < pat.length; j++) used.set(pat[j], j);
  return (
    <div>
      <div style={{ marginBottom: 14 }}>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.0rem', color: 'var(--ink-faint)', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: 6 }}>right[c] — rightmost index in pattern</div>
        <table className="atable">
          <thead><tr><th>c</th><th>right[c]</th></tr></thead>
          <tbody>
            {[...used.entries()].map(([c, j]) => (
              <tr key={c}><td className="idx">{c}</td><td>{j}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
      <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--ink-faint)' }}>i</span><b>{step.state.i}</b></div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--ink-faint)' }}>j</span><b>{step.state.j}</b></div>
        {step.state.skip != null && (
          <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--ink-faint)' }}>skip</span><b style={{ color: 'var(--accent)' }}>{step.state.skip}</b></div>
        )}
        {step.state.found != null && (
          <div style={{ marginTop: 10, color: 'var(--visited)' }}>Match at index <b>{step.state.found}</b></div>
        )}
      </div>
    </div>
  );
}

const JAVA_KEYWORDS = new Set([
  'public', 'private', 'class', 'int', 'double', 'void', 'return',
  'for', 'while', 'if', 'else', 'new', 'this', 'boolean', 'final',
  'static', 'break', 'continue',
]);
const JAVA_TYPES = new Set([
  'Edge', 'EdgeWeightedDigraph', 'EdgeWeightedGraph', 'DirectedEdge',
  'Graph', 'Digraph', 'Queue', 'Stack', 'IndexMinPQ', 'MinPQ', 'UF',
  'String', 'Double', 'Integer', 'BreadthFirstPaths', 'BellmanFordSP',
  'KruskalMST', 'BoyerMoore', 'Topological', 'Math',
]);

function tokenizeJava(line) {
  const out = [];
  let i = 0;
  while (i < line.length) {
    if (line[i] === '/' && line[i + 1] === '/') {
      out.push({ t: 'co', v: line.slice(i) });
      break;
    }
    if (line[i] === '"') {
      let j = i + 1;
      while (j < line.length && line[j] !== '"') { if (line[j] === '\\') j++; j++; }
      out.push({ t: 'st', v: line.slice(i, j + 1) });
      i = j + 1; continue;
    }
    if (/[A-Za-z_]/.test(line[i])) {
      let j = i;
      while (j < line.length && /[A-Za-z0-9_]/.test(line[j])) j++;
      const w = line.slice(i, j);
      let cls = null;
      if (JAVA_KEYWORDS.has(w)) cls = 'kw';
      else if (JAVA_TYPES.has(w)) cls = 'ty';
      else if (line[j] === '(') cls = 'fn';
      out.push({ t: cls, v: w });
      i = j; continue;
    }
    if (/[0-9]/.test(line[i])) {
      let j = i;
      while (j < line.length && /[0-9.]/.test(line[j])) j++;
      out.push({ t: 'nu', v: line.slice(i, j) });
      i = j; continue;
    }
    let j = i;
    while (j < line.length && !/[A-Za-z0-9_"\/]/.test(line[j])) j++;
    if (j === i) j = i + 1;
    out.push({ t: null, v: line.slice(i, j) });
    i = j;
  }
  return out;
}

function CodeDrawer({ code, activeLine, desc, language, onClose }) {
  const lines = code.split('\n');
  const scrollRef = React.useRef(null);

  React.useEffect(() => {
    if (!scrollRef.current) return;
    const el = scrollRef.current.querySelector('.code-line--active');
    if (el) {
      const c = scrollRef.current;
      const top = el.offsetTop - c.clientHeight / 2 + el.clientHeight / 2;
      c.scrollTo({ top, behavior: 'smooth' });
    }
  }, [activeLine]);

  return (
    <div className="code-drawer">
      <div className="code-drawer__head">
        <span className="code-drawer__title">implementation</span>
        <span className="code-drawer__lang">{language || 'java'}</span>
        <span className="code-drawer__desc">{desc}</span>
        <button className="code-drawer__close" onClick={onClose}>Close</button>
      </div>
      <div className="code-scroll" ref={scrollRef}>
        {lines.map((ln, idx) => {
          const n = idx + 1;
          const active = n === activeLine;
          const tokens = tokenizeJava(ln);
          return (
            <div key={n} className={'code-line' + (active ? ' code-line--active' : '')}>
              <span className="code-line__no">{n}</span>
              <span className="code-line__src">
                {tokens.map((t, i) => t.t ? <span key={i} className={'tok-' + t.t}>{t.v}</span> : <span key={i}>{t.v}</span>)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function StringStage({ step }) {
  const s = step.state;
  if (!s || !s.text || !s.pattern) return null;
  const text = s.text, pat = s.pattern, i = s.i, j = s.j;
  const matched = new Set(s.matched || []);
  const mismatchAt = s.mismatch;

  return (
    <div className="string-stage">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, paddingLeft: 120, overflowX: 'auto', maxWidth: '100%' }}>
        <div className="string-row">
          <span className="string-row__label">text</span>
          {text.split('').map((c, idx) => {
            let cls = 'char-cell';
            if (idx >= i && idx < i + pat.length) {
              const pj = idx - i;
              if (matched.has(pj)) cls += ' char-cell--match';
              else if (mismatchAt === pj) cls += ' char-cell--mismatch';
              else if (pj === j) cls += ' char-cell--current';
            }
            return <span key={idx} className={cls}>{c}</span>;
          })}
        </div>
        <div className="string-row" style={{ marginLeft: i * 42 }}>
          <span className="string-row__label">pattern</span>
          {pat.split('').map((c, idx) => {
            let cls = 'char-cell';
            if (matched.has(idx)) cls += ' char-cell--match';
            else if (mismatchAt === idx) cls += ' char-cell--mismatch';
            else if (idx === j) cls += ' char-cell--current';
            else if (idx > j && mismatchAt == null) cls += ' char-cell--ghost';
            return <span key={idx} className={cls}>{c}</span>;
          })}
        </div>
      </div>
      <div className="bm-info">
        i = <b>{i}</b> &nbsp; j = <b>{j}</b>
        {s.skip != null && <> &nbsp; skip = <b>{s.skip}</b></>}
        {s.found != null && <> &nbsp; → match at <b>{s.found}</b></>}
      </div>
    </div>
  );
}

function TablePrimLazy({ step, graph }) {
  const mstOrder = step.state.mstOrder || [];
  const pqSize = step.state.pqSize || 0;
  return (
    <div>
      <table className="atable">
        <thead>
          <tr><th></th><th>edge</th><th>w</th></tr>
        </thead>
        <tbody>
          {mstOrder.map((eid, i) => {
            const e = graph.edges.find(x => x.id === eid);
            if (!e) return null;
            return (
              <tr key={eid} className={step.activeEdge === eid ? 'active' : ''}>
                <td className="idx">{i}</td>
                <td>{e.from}–{e.to}</td>
                <td>{window.fmtNum(e.weight)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <div style={{ marginTop: 14, fontFamily: 'var(--font-mono)', fontSize: '1.1rem', color: 'var(--ink-soft)' }}>
        <span style={{ color: 'var(--ink-faint)', textTransform: 'uppercase', letterSpacing: '0.06em', fontSize: '1.0rem' }}>PQ size </span>
        <b style={{ color: 'var(--ink)' }}>{pqSize}</b>
      </div>
    </div>
  );
}

function TablePrimEager({ step, graph }) {
  const ids = [...graph.nodes].map(n => n.id).sort((a, b) => a - b);
  const distTo = step.state.distTo || new Map();
  const edgeTo = step.state.edgeTo || new Map();
  return (
    <table className="atable">
      <thead>
        <tr><th></th><th>edgeTo[]</th><th>distTo[]</th></tr>
      </thead>
      <tbody>
        {ids.map(id => {
          const isRoot = id === (step.state.startNode ?? ids[0]);
          const isActive = step.activeNode === id;
          const eid = edgeTo.get(id);
          const e = eid != null ? graph.edges.find(x => x.id === eid) : null;
          return (
            <tr key={id} className={isActive ? 'active' : ''}>
              <td className="idx">{id}</td>
              <td className={!e ? 'faint' : ''}>
                {isRoot ? '—' : e ? `${e.from}–${e.to}` : '—'}
              </td>
              <td className={distTo.get(id) === Infinity ? 'faint' : ''}>
                {isRoot ? '0.0' : window.fmtNum(distTo.get(id))}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

function TableKMP({ step }) {
  const s = step.state;
  if (!s) return null;
  return (
    <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <span style={{ color: 'var(--ink-faint)' }}>i (text ptr)</span>
        <b>{s.textPtr ?? 0}</b>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
        <span style={{ color: 'var(--ink-faint)' }}>j (DFA state)</span>
        <b>{s.matched ? s.matched.size : 0}</b>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
        <span style={{ color: 'var(--ink-faint)' }}>pattern length</span>
        <b style={{ color: 'var(--ink-faint)' }}>{s.pattern ? s.pattern.length : 0}</b>
      </div>
      {s.found != null && (
        <div style={{ marginTop: 10, color: 'var(--visited)' }}>Match at index <b>{s.found}</b></div>
      )}
    </div>
  );
}

function TableRK({ step }) {
  const s = step.state;
  if (!s) return null;
  const hashMatch = s.patHash === s.txtHash;
  return (
    <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <span style={{ color: 'var(--ink-faint)' }}>patHash</span>
        <b>{s.patHash}</b>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
        <span style={{ color: 'var(--ink-faint)' }}>txtHash</span>
        <b style={{ color: hashMatch ? 'var(--visited)' : 'var(--ink)' }}>{s.txtHash}</b>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
        <span style={{ color: 'var(--ink-faint)' }}>window i</span>
        <b>{s.i}</b>
      </div>
      {hashMatch && s.found == null && (
        <div style={{ marginTop: 10, color: 'var(--ink-faint)', fontSize: '1.05rem' }}>hash match — verify</div>
      )}
      {s.found != null && (
        <div style={{ marginTop: 10, color: 'var(--visited)' }}>Match at index <b>{s.found}</b></div>
      )}
    </div>
  );
}

function TableHuffman({ step }) {
  const s = step.state;
  if (!s || !s.freq) return null;
  const entries = Object.entries(s.freq).sort((a, b) => b[1] - a[1]);
  const codes   = s.codes || {};
  const hasCodes = Object.keys(codes).length > 0;
  return (
    <table className="atable">
      <thead>
        <tr><th>sym</th><th>freq</th>{hasCodes && <th>code</th>}</tr>
      </thead>
      <tbody>
        {entries.map(([sym, f]) => (
          <tr key={sym}>
            <td className="idx">{sym}</td>
            <td>{f}</td>
            {hasCodes && (
              <td style={{ fontFamily: 'var(--font-mono)', color: codes[sym] ? 'var(--visited)' : undefined }}>
                {codes[sym] || '—'}
              </td>
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function TableLZW({ step }) {
  const s = step.state;
  if (!s) return null;
  const compound = Object.entries(s.codeTable || {})
    .filter(([str]) => str.length > 1)
    .sort((a, b) => a[1] - b[1])
    .slice(-14);
  return (
    <div>
      <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.05rem', color: 'var(--ink-faint)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>
        code table (compound entries)
      </div>
      <table className="atable">
        <thead><tr><th>code</th><th>str</th></tr></thead>
        <tbody>
          {compound.map(([str, code]) => (
            <tr key={code} className={s.newEntry && s.newEntry.code === code ? 'active' : ''}>
              <td className="idx">{code}</td>
              <td style={{ fontFamily: 'var(--font-mono)' }}>{str}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div style={{ marginTop: 12, fontFamily: 'var(--font-mono)', fontSize: '1.1rem' }}>
        <span style={{ color: 'var(--ink-faint)' }}>codes out: </span>
        <b>{(s.output || []).length}</b>
      </div>
    </div>
  );
}

function TableTST({ step }) {
  const s = step.state;
  if (!s) return null;
  const words = s.words || [];
  const nodes = s.nodes || {};
  return (
    <div>
      <div className="tst-words-cloud">
        {words.map((w, i) => {
          const done = Object.values(nodes).some(n => n.val === w);
          const cur  = w === s.currentWord;
          return (
            <span key={i} className={`tst-word-tag${cur ? ' tst-word-tag--cur' : done ? ' tst-word-tag--done' : ''}`}>
              {w}
            </span>
          );
        })}
      </div>
      <div style={{ marginTop: 12, fontFamily: 'var(--font-mono)', fontSize: '1.1rem' }}>
        <span style={{ color: 'var(--ink-faint)' }}>nodes: </span>
        <b>{Object.keys(nodes).length}</b>
      </div>
    </div>
  );
}

function TableNFA({ step }) {
  const s = step.state;
  if (!s) return null;
  const active   = new Set(s.activeStates || []);
  const eps      = s.eps || [];
  const epsRows  = eps.map((to, from) => ({ from, to })).filter(r => r.to.length > 0);
  return (
    <div>
      <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.1rem', marginBottom: 10 }}>
        <span style={{ color: 'var(--ink-faint)' }}>{s.phase === 'eps' ? 'ε-closure' : 'active'}: </span>
        <b>{'{' + [...active].sort((a, b) => a - b).join(', ') + '}'}</b>
      </div>
      {s.phase === 'accept' && <div style={{ color: 'var(--visited)', fontFamily: 'var(--font-mono)', fontWeight: 700, marginBottom: 10 }}>✓ ACCEPT</div>}
      {s.phase === 'reject' && <div style={{ color: 'var(--accent)',  fontFamily: 'var(--font-mono)', fontWeight: 700, marginBottom: 10 }}>✗ REJECT</div>}
      <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.05rem', color: 'var(--ink-faint)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>ε-transitions</div>
      <table className="atable">
        <thead><tr><th>from</th><th>to</th></tr></thead>
        <tbody>
          {epsRows.map(({ from, to }) => (
            <tr key={from} className={active.has(from) ? 'active' : ''}>
              <td className="idx">{from}</td>
              <td style={{ fontFamily: 'var(--font-mono)' }}>{'{' + to.join(', ') + '}'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

window.UI = { TableDistEdge, TableEdgeOnly, TableMST, TableTopo, TableAStar, TableBM, TableCC,
  TablePrimLazy, TablePrimEager, TableKMP, TableRK,
  TableHuffman, TableLZW, TableTST, TableNFA,
  CodeDrawer, StringStage };
