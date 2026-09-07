const { useState, useEffect, useMemo, useCallback } = React;

const CATEGORIES = {
  graphs: { label: 'Graphs', algos: ['bfs', 'dfs', 'cc', 'topo'] },
  shortestPaths: { label: 'Shortest Paths', algos: ['dijkstra', 'astar', 'bellman'] },
  mst: { label: 'MST', algos: ['kruskal', 'prim-lazy', 'prim-eager'] },
  stringSearch: { label: 'String Search', algos: ['bm', 'kmp', 'rk'] },
  tries: { label: 'Tries', algos: ['tst'] },
  compression: { label: 'Compression', algos: ['huffman', 'lzw'] },
  regex: { label: 'Regex / NFA', algos: ['nfa'] },
};

const CATEGORY_ORDER = ['graphs', 'shortestPaths', 'mst', 'stringSearch', 'tries', 'compression', 'regex'];

function categoryOf(algoId) {
  return CATEGORY_ORDER.find(cid => CATEGORIES[cid].algos.includes(algoId)) || CATEGORY_ORDER[0];
}

const PRESET_GRAPH = () => ({
  nodes: [
    { id: 0, x: 230, y: 280 },
    { id: 1, x: 380, y: 130 },
    { id: 2, x: 470, y: 270 },
    { id: 3, x: 560, y: 130 },
    { id: 4, x: 200, y: 470 },
    { id: 5, x: 410, y: 480 },
    { id: 6, x: 740, y: 460 },
    { id: 7, x: 360, y: 280 },
  ],
  edges: [
    { id: 'e01', from: 0, to: 1, weight: 5.0 },
    { id: 'e04', from: 0, to: 4, weight: 9.0 },
    { id: 'e07', from: 0, to: 7, weight: 8.0 },
    { id: 'e12', from: 1, to: 2, weight: 12.0 },
    { id: 'e13', from: 1, to: 3, weight: 15.0 },
    { id: 'e17', from: 1, to: 7, weight: 4.0 },
    { id: 'e23', from: 2, to: 3, weight: 3.0 },
    { id: 'e26', from: 2, to: 6, weight: 11.0 },
    { id: 'e36', from: 3, to: 6, weight: 9.0 },
    { id: 'e45', from: 4, to: 5, weight: 4.0 },
    { id: 'e46', from: 4, to: 6, weight: 20.0 },
    { id: 'e47', from: 4, to: 7, weight: 5.0 },
    { id: 'e52', from: 5, to: 2, weight: 1.0 },
    { id: 'e56', from: 5, to: 6, weight: 13.0 },
    { id: 'e72', from: 7, to: 2, weight: 7.0 },
    { id: 'e75', from: 7, to: 5, weight: 6.0 },
  ],
});

function makeRandomGraph(n, directed) {
  const cx = 470, cy = 290, R = 200;
  const nodes = Array.from({ length: n }, (_, i) => ({
    id: i,
    x: cx + R * Math.cos((i / n) * 2 * Math.PI - Math.PI / 2),
    y: cy + R * Math.sin((i / n) * 2 * Math.PI - Math.PI / 2),
  }));
  const edges = [];
  const seen = new Set();
  const add = (a, b) => {
    const k = directed ? `${a}->${b}` : a < b ? `${a}-${b}` : `${b}-${a}`;
    if (seen.has(k)) return;
    seen.add(k);
    edges.push({ id: 'r' + edges.length, from: a, to: b, weight: +(Math.random() * 14 + 1).toFixed(1) });
  };
  for (let i = 0; i < n; i++) add(i, (i + 1) % n);
  const extra = Math.floor(n * 0.6);
  for (let k = 0; k < extra; k++) {
    const a = Math.floor(Math.random() * n);
    let b = Math.floor(Math.random() * n);
    if (b === a) b = (b + 1) % n;
    add(a, b);
  }
  return { nodes, edges };
}

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "directed": true,
  "weighted": true,
  "theme": "light",
  "speed": 1
}/*EDITMODE-END*/;

const SPEED_MS = { 0.5: 1600, 1: 800, 2: 400, 4: 200 };

function pickTable(algoId) {
  switch (algoId) {
    case 'dijkstra':
    case 'bellman':
    case 'bfs': return window.UI.TableDistEdge;
    case 'dfs': return window.UI.TableEdgeOnly;
    case 'kruskal': return window.UI.TableMST;
    case 'topo': return window.UI.TableTopo;
    case 'astar': return window.UI.TableAStar;
    case 'cc': return window.UI.TableCC;
    case 'prim-lazy': return window.UI.TablePrimLazy;
    case 'prim-eager': return window.UI.TablePrimEager;
    case 'bm': return window.UI.TableBM;
    case 'kmp': return window.UI.TableKMP;
    case 'rk': return window.UI.TableRK;
    case 'huffman': return window.UI.TableHuffman;
    case 'lzw': return window.UI.TableLZW;
    case 'tst': return window.UI.TableTST;
    case 'nfa': return window.UI.TableNFA;
    default: return window.UI.TableDistEdge;
  }
}

function App() {
  const [tweaks, setTweak] = window.useTweaks(TWEAK_DEFAULTS);

  const [categoryId, setCategoryId] = useState('graphs');
  const [algoId, setAlgoId] = useState('bfs');
  const [graph, setGraph] = useState(PRESET_GRAPH());
  const [source, setSource] = useState(0);
  const [target, setTarget] = useState(6);
  const [tool, setTool] = useState('select');
  const [showCode, setShowCode] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [bmText, setBmText] = useState('FINDINAHAYSTACKNEEDLEINA');
  const [bmPat, setBmPat] = useState('NEEDLE');
  const [huffText, setHuffText] = useState('ABRACADABRA');
  const [lzwText, setLzwText] = useState('ABRACADABRABRABRA');
  const [tstWords, setTstWords] = useState('she sells sea shells by the shore');
  const [nfaRegex, setNfaRegex] = useState('(A*B|AC)D');
  const [nfaText, setNfaText] = useState('AACDD');
  const [showInfo, setShowInfo] = useState(false);

  const algo = window.Algorithms[algoId];
  const directed = algo.forceUndirected ? false : algo.forceDirected ? true : tweaks.directed;
  const weighted = algo.weighted === false ? false : tweaks.weighted;

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', tweaks.theme || 'light');
  }, [tweaks.theme]);

  function handleCategoryChange(cid) {
    setCategoryId(cid);
    const firstAlgo = CATEGORIES[cid].algos[0];
    setAlgoId(firstAlgo);
    setStepIndex(0);
    setPlaying(false);
  }

  function handleAlgoChange(id) {
    setAlgoId(id);
    setCategoryId(categoryOf(id));
  }

  const { steps, code, language } = useMemo(() => {
    try {
      if (algo.isString) return algo.run({ text: bmText, pattern: bmPat });
      if (algo.id === 'huffman') return algo.run({ text: huffText });
      if (algo.id === 'lzw') return algo.run({ text: lzwText });
      if (algo.id === 'tst') return algo.run({ words: tstWords.split(/\s+/).filter(Boolean) });
      if (algo.id === 'nfa') return algo.run({ regex: nfaRegex, text: nfaText });
      return algo.run(graph, { source, target, directed });
    } catch (e) {
      return { steps: [], code: '', language: 'java' };
    }
  }, [algoId, graph, source, target, directed, weighted, bmText, bmPat, huffText, lzwText, tstWords, nfaRegex, nfaText]);

  useEffect(() => {
    if (stepIndex >= steps.length) setStepIndex(Math.max(0, steps.length - 1));
  }, [steps.length]);

  useEffect(() => { setStepIndex(0); setPlaying(false); }, [algoId]);

  // if the source or target node was deleted, clamp to a valid node
  useEffect(() => {
    const ids = graph.nodes.map(n => n.id);
    if (ids.length === 0) return;
    if (!ids.includes(source)) setSource(ids[0]);
    if (!ids.includes(target)) setTarget(ids[ids.length - 1]);
  }, [graph.nodes.length]);

  useEffect(() => {
    if (!playing) return;
    const ms = SPEED_MS[tweaks.speed] || 800;
    const id = setInterval(() => {
      setStepIndex(i => {
        if (i >= steps.length - 1) { setPlaying(false); return i; }
        return i + 1;
      });
    }, ms);
    return () => clearInterval(id);
  }, [playing, tweaks.speed, steps.length]);

  const step = steps[stepIndex] || null;

  const highlight = useMemo(() => {
    const noSource = algo.noSource || algo.id === 'kruskal';
    if (!step || algo.isString) return {
      sourceId: noSource ? null : source,
      targetId: algo.needsTarget ? target : null,
      treeEdges: new Set(), visitedNodes: new Set(), rejected: new Set(),
    };
    return {
      sourceId: noSource ? null : source,
      targetId: algo.needsTarget ? target : null,
      activeEdge: step.activeEdge,
      activeNode: step.activeNode,
      treeEdges: step.treeEdges || new Set(),
      visitedNodes: step.visitedNodes || new Set(),
      rejected: step.rejected || new Set(),
    };
  }, [step, source, target, algoId]);

  const nodeLabelTag = useCallback((id) => {
    if (!step || !step.state) return null;
    if (algo.id === 'cc') {
      const cid = step.state.componentId && step.state.componentId.get(id);
      return cid !== undefined ? String(cid) : null;
    }
    if (algo.id === 'kruskal' || algo.id === 'topo' || algo.id === 'dfs' || algo.id === 'prim-lazy') return null;
    const d = step.state.distTo;
    if (!d) return null;
    const v = d.get(id);
    if (v === undefined) return null;
    if (v === Infinity) return '∞';
    return window.fmtNum(v);
  }, [step, algoId]);

  function handleRandomize() {
    const n = 8;
    setGraph(makeRandomGraph(n, directed));
    setSource(0);
    setTarget(n - 1);
    setStepIndex(0);
  }

  function handleReset() {
    setGraph(PRESET_GRAPH());
    setSource(0); setTarget(6);
    setStepIndex(0); setPlaying(false);
  }

  function handleClear() {
    setGraph({ nodes: [], edges: [] });
    setStepIndex(0); setPlaying(false);
  }

  const showSourcePicker = !algo.noSource && algo.id !== 'kruskal' && algo.id !== 'topo';
  const TableComp = pickTable(algo.id);

  const subtitle =
    algo.id === 'bm' ? 'bad-character rule' :
      algo.id === 'kmp' ? 'DFA-based, no backup' :
        algo.id === 'rk' ? 'rolling hash (Monte Carlo)' :
          algo.id === 'cc' ? 'depth-first search on each component' :
            algo.id === 'kruskal' ? 'greedy, union-find' :
              algo.id === 'prim-lazy' ? 'lazy min-PQ of crossing edges' :
                algo.id === 'prim-eager' ? 'eager indexed min-PQ of vertices' :
                  algo.id === 'topo' ? 'depth-first post-order, reversed' :
                    algo.id === 'astar' ? 'A* w/ Euclidean heuristic' :
                      algo.id === 'huffman' ? 'greedy prefix-free code via MinPQ' :
                        algo.id === 'lzw' ? 'adaptive prefix code, grows table' :
                          algo.id === 'tst' ? '3-way branching: left / mid / right' :
                            algo.id === 'nfa' ? 'ε-NFA simulation, Princeton-style' :
                              'shortest-paths tree from vertex s';

  const sideEyebrow =
    algo.id === 'kruskal' ? 'edges by weight' :
      algo.id === 'prim-lazy' ? 'MST edges (addition order)' :
        algo.id === 'prim-eager' ? 'parent-link representation' :
          algo.id === 'topo' ? 'order' :
            algo.id === 'cc' ? 'component membership' :
              algo.id === 'huffman' ? 'frequency & codewords' :
                algo.id === 'lzw' ? 'code table' :
                  algo.id === 'tst' ? 'word list' :
                    algo.id === 'nfa' ? 'ε-transitions' :
                      algo.isString ? 'state' :
                        'parent-link representation';

  const sideTitle =
    algo.id === 'kruskal' ? 'MST edges' :
      algo.id === 'prim-lazy' ? 'MST edges (lazy)' :
        algo.id === 'prim-eager' ? 'MST edges (eager)' :
          algo.id === 'topo' ? 'topological order' :
            algo.id === 'bm' ? 'pattern table' :
              algo.id === 'kmp' ? 'DFA state' :
                algo.id === 'rk' ? 'rolling hash' :
                  algo.id === 'cc' ? 'connected components' :
                    algo.id === 'astar' ? 'shortest paths from s' :
                      algo.id === 'dfs' ? 'spanning tree from ' + source :
                        algo.id === 'huffman' ? 'Huffman trie' :
                          algo.id === 'lzw' ? 'LZW compression' :
                            algo.id === 'tst' ? 'ternary search trie' :
                              algo.id === 'nfa' ? 'NFA simulation' :
                                'shortest paths from s';

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand" style={{ alignItems: 'center' }}>
          <img src="assets/woa-logo.png" alt="" aria-hidden="true" className="brand__logo" style={{ height: 34, width: 'auto', display: 'block', flexShrink: 0 }} />
          <h1 className="brand__title">World of Algorithms</h1>
        </div>

        <nav className="algo-cats" aria-label="Category">
          {CATEGORY_ORDER.map(cid => (
            <button key={cid}
              className="algo-cat"
              aria-selected={categoryId === cid}
              onClick={() => handleCategoryChange(cid)}>
              {CATEGORIES[cid].label}
            </button>
          ))}
        </nav>

        <div className="topbar__divider" />

        <nav className="algo-tabs" aria-label="Algorithm">
          {CATEGORIES[categoryId].algos.map(id => (
            <button key={id}
              className="algo-tab"
              aria-selected={algoId === id}
              onClick={() => handleAlgoChange(id)}>
              {window.Algorithms[id].label}
            </button>
          ))}
        </nav>

        <div style={{ display: 'flex', gap: 4, alignItems: 'center', marginLeft: 'auto' }}>
          <button className="topbar__btn topbar__btn--icon" onClick={() => setShowInfo(true)} title="How to use" aria-label="Info">
            <svg width="15" height="15" viewBox="0 0 14 14" fill="none" aria-hidden="true">
              <circle cx="7" cy="7" r="6" stroke="currentColor" strokeWidth="1.4" />
              <circle cx="7" cy="3.7" r="0.9" fill="currentColor" />
              <path d="M7 5.8v5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
            </svg>
          </button>
          <button className="topbar__btn topbar__btn--icon" onClick={() => window.dispatchEvent(new MessageEvent('message', { data: { type: '__activate_edit_mode' } }))} title="Tweaks" aria-label="Tweaks">
            <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
              <circle cx="8" cy="8" r="2.2" />
              <path strokeLinecap="round" d="M8 1.5v2M8 12.5v2M1.5 8h2M12.5 8h2M3.4 3.4l1.4 1.4M11.2 11.2l1.4 1.4M11.2 4.8l-1.4 1.4M4.8 11.2l-1.4 1.4" />
            </svg>
          </button>
        </div>
      </header>

      <div className="work">
        <main className="work__main">
          <div className="graph-head">
            <h2 className="graph-head__title">{algo.label}</h2>
            <span className="graph-head__sub">{subtitle}</span>
            <div className="graph-head__spacer" />
            <button className="topbar__btn" aria-pressed={showCode} onClick={() => setShowCode(s => !s)}>
              {'< / >'} Code
            </button>
            {!algo.isString && !algo.isCustom && (
              <>
                <button className="topbar__btn" onClick={handleRandomize}>↻ Random</button>
                <button className="topbar__btn" onClick={handleReset}>Reset</button>
                <button className="topbar__btn" onClick={handleClear}>✕ Clear</button>
                {showSourcePicker && (
                  <label className="field">
                    s
                    <select value={source} onChange={e => setSource(+e.target.value)}>
                      {graph.nodes.map(n => <option key={n.id} value={n.id}>{n.id}</option>)}
                    </select>
                  </label>
                )}
                {algo.needsTarget && (
                  <label className="field">
                    t
                    <select value={target} onChange={e => setTarget(+e.target.value)}>
                      {graph.nodes.map(n => <option key={n.id} value={n.id}>{n.id}</option>)}
                    </select>
                  </label>
                )}
              </>
            )}
            {algo.isString && (
              <>
                <label className="field">text
                  <input value={bmText} onChange={e => { setBmText(e.target.value.toUpperCase()); setStepIndex(0); }} style={{ width: 240 }} />
                </label>
                <label className="field">pat
                  <input value={bmPat} onChange={e => { setBmPat(e.target.value.toUpperCase()); setStepIndex(0); }} style={{ width: 120 }} />
                </label>
              </>
            )}
            {algo.isCustom && (
              <>
                {algo.id === 'tst' && (
                  <label className="field">words
                    <input value={tstWords} onChange={e => { setTstWords(e.target.value); setStepIndex(0); }} style={{ width: 300 }} />
                  </label>
                )}
                {algo.id === 'huffman' && (
                  <label className="field">text
                    <input value={huffText} onChange={e => { setHuffText(e.target.value.toUpperCase()); setStepIndex(0); }} style={{ width: 200 }} />
                  </label>
                )}
                {algo.id === 'lzw' && (
                  <label className="field">text
                    <input value={lzwText} onChange={e => { setLzwText(e.target.value.toUpperCase()); setStepIndex(0); }} style={{ width: 200 }} />
                  </label>
                )}
                {algo.id === 'nfa' && (
                  <>
                    <label className="field">regex
                      <input value={nfaRegex} onChange={e => { setNfaRegex(e.target.value); setStepIndex(0); }} style={{ width: 140 }} />
                    </label>
                    <label className="field">text
                      <input value={nfaText} onChange={e => { setNfaText(e.target.value.toUpperCase()); setStepIndex(0); }} style={{ width: 120 }} />
                    </label>
                  </>
                )}
              </>
            )}
          </div>

          {algo.isCustom ? (
            <algo.Stage step={step} />
          ) : algo.isString ? (
            <window.UI.StringStage step={step} />
          ) : (
            <window.GraphCanvas
              graph={graph}
              setGraph={setGraph}
              directed={directed}
              weighted={weighted}
              highlight={highlight}
              tool={tool}
              setTool={setTool}
              nodeLabelTag={nodeLabelTag}
              onSourceChange={setSource}
            />
          )}
        </main>

        <aside className="work__side">
          <div className="side-head">
            <div className="side-head__eyebrow">{sideEyebrow}</div>
            <h3 className="side-head__title">{sideTitle}</h3>
          </div>
          <div className="side-body">
            {step && TableComp && (
              algo.isString || algo.isCustom
                ? <TableComp step={step} />
                : <TableComp step={step} graph={graph} source={source} />
            )}
          </div>
          <div className="side-foot">
            <div className="side-foot__row">
              <span className="side-foot__k">Step</span>
              <span className="side-foot__v">{stepIndex + 1} / {steps.length}</span>
            </div>
            <div className="side-foot__row">
              <span className="side-foot__k">Status</span>
              <span className="side-foot__v" style={{ textAlign: 'right', maxWidth: '70%' }}>{step ? step.desc : '—'}</span>
            </div>
          </div>
        </aside>
      </div>

      {showCode && (
        <window.UI.CodeDrawer
          code={code}
          activeLine={step ? step.line : 1}
          desc={step ? step.desc : ''}
          language={language}
          onClose={() => setShowCode(false)}
        />
      )}

      {showInfo && <InfoModal onClose={() => setShowInfo(false)} />}

      <div className="dock">
        <div className="dock__controls">
          <button className="iconbtn" onClick={() => { setStepIndex(0); setPlaying(false); }} title="Go to beginning" disabled={stepIndex === 0}>
            <svg width="14" height="14" viewBox="0 0 14 14"><path d="M2 7l4-3v6zM7 7l4-3v6z" fill="currentColor" /></svg>
          </button>
          <button className="iconbtn" onClick={() => { setStepIndex(i => Math.max(0, i - 1)); setPlaying(false); }} disabled={stepIndex === 0} title="Step back">
            <svg width="14" height="14" viewBox="0 0 14 14"><path d="M9 2L3 7l6 5z" fill="currentColor" /></svg>
          </button>
          <button className="iconbtn iconbtn--primary" onClick={() => setPlaying(p => !p)} title={playing ? 'Pause' : 'Play'}>
            {playing ? (
              <svg width="14" height="14" viewBox="0 0 14 14"><rect x="3" y="2" width="3" height="10" fill="currentColor" /><rect x="8" y="2" width="3" height="10" fill="currentColor" /></svg>
            ) : (
              <svg width="14" height="14" viewBox="0 0 14 14"><path d="M3 2l9 5-9 5z" fill="currentColor" /></svg>
            )}
          </button>
          <button className="iconbtn" onClick={() => { setStepIndex(i => Math.min(steps.length - 1, i + 1)); setPlaying(false); }} disabled={stepIndex >= steps.length - 1} title="Step forward">
            <svg width="14" height="14" viewBox="0 0 14 14"><path d="M5 2l6 5-6 5z" fill="currentColor" /></svg>
          </button>
          <button className="iconbtn" onClick={() => { setStepIndex(steps.length - 1); setPlaying(false); }} disabled={stepIndex >= steps.length - 1} title="Go to end">
            <svg width="14" height="14" viewBox="0 0 14 14"><path d="M3 4v6l4-3zM8 4v6l4-3z" fill="currentColor" /></svg>
          </button>

          <span className="step-info"><b>step {stepIndex + 1}</b> / {steps.length}</span>

          <div className="dock__progress" onClick={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            const pct = (e.clientX - r.left) / r.width;
            setStepIndex(Math.max(0, Math.min(steps.length - 1, Math.floor(pct * steps.length))));
          }}>
            <div className="dock__progress-fill" style={{ width: `${steps.length ? ((stepIndex + 1) / steps.length) * 100 : 0}%` }} />
          </div>

          <div className="speed-pill">
            <span>speed</span>
            <div className="speed-pill__opts">
              {[0.5, 1, 2, 4].map(s => (
                <button key={s} aria-pressed={tweaks.speed === s} onClick={() => setTweak('speed', s)}>{s}×</button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function InfoModal({ onClose }) {
  React.useEffect(() => {
    const k = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [onClose]);
  return (
    <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal" role="dialog" aria-modal="true">
        <div className="modal__head">
          <div>
            <div className="modal__eyebrow">how to use</div>
            <h2 className="modal__title">World of Algorithms</h2>
          </div>
          <button className="modal__close" onClick={onClose} aria-label="Close">×</button>
        </div>
        <div className="modal__body">
          <p className="modal__lede">
            Pick a category, then an algorithm. Press play — or step through one instruction at a time, exactly like a debugger. Everything on the canvas is editable; the side panel reflects the algorithm's internal state at every step.
          </p>

          <section className="help-sec">
            <h3 className="help-sec__title">§ Canvas — navigate</h3>
            <ul className="help-list">
              <li><span className="help-key"><span className="k">scroll</span></span><span>Zoom in / out, anchored at the cursor</span></li>
              <li><span className="help-key"><span className="k">shift</span><span>+</span><span className="k">drag</span></span><span>Pan around the canvas</span></li>
              <li><span className="help-key"><span className="k">1:1</span></span><span>Reset zoom &amp; pan (top-right of canvas)</span></li>
            </ul>
          </section>

          <section className="help-sec">
            <h3 className="help-sec__title">§ Canvas — edit the graph</h3>
            <ul className="help-list">
              <li><span className="help-key"><span className="k">drag</span> node</span><span>Move it — edges follow smoothly</span></li>
              <li><span className="help-key"><span className="k">double-click</span> node</span><span>Set it as the <b>source</b> vertex</span></li>
              <li><span className="help-key"><span className="k">right-click</span></span><span>Delete a node (and its edges) or an edge</span></li>
              <li><span className="help-key"><span className="k">click</span> edge weight</span><span>Edit the weight in place</span></li>
              <li><span className="help-key"><span className="k">+ Node</span></span><span>Then click empty canvas to drop a new vertex</span></li>
              <li><span className="help-key"><span className="k">+ Edge</span></span><span>Click first node, then second. Click the same node again to cancel.</span></li>
            </ul>
          </section>

          <section className="help-sec">
            <h3 className="help-sec__title">§ Playback</h3>
            <ul className="help-list">
              <li><span className="help-key"><span className="k">play</span> / <span className="k">pause</span></span><span>Run the algorithm at the chosen speed</span></li>
              <li><span className="help-key">step <span className="k">←</span> / <span className="k">→</span></span><span>Advance one instruction at a time, like a debugger</span></li>
              <li><span className="help-key"><span className="k">progress bar</span></span><span>Click anywhere to jump to that step</span></li>
              <li><span className="help-key"><span className="k">speed pill</span></span><span>0.5× to 4×</span></li>
            </ul>
          </section>

          <section className="help-sec">
            <h3 className="help-sec__title">§ Reading the visualisation</h3>
            <ul className="help-list">
              <li><span className="help-key"><span style={{ display: 'inline-block', width: 18, height: 3, background: 'var(--tree)' }}></span> thick black</span><span>Edge in the current tree / MST / SPT</span></li>
              <li><span className="help-key"><span style={{ display: 'inline-block', width: 18, height: 3, background: 'var(--active)' }}></span> orange</span><span>Edge currently being relaxed / examined</span></li>
              <li><span className="help-key"><span style={{ display: 'inline-block', width: 14, height: 14, borderRadius: '50%', border: '2px solid var(--accent)' }}></span> red ring</span><span>Source vertex (or target, dashed)</span></li>
              <li><span className="help-key"><span className="k">tag</span> under node</span><span><code>distTo[v]</code> or component <code>id[v]</code> depending on algorithm</span></li>
            </ul>
          </section>

          <section className="help-sec">
            <h3 className="help-sec__title">§ Advanced &amp; Tweaks</h3>
            <ul className="help-list">
              <li><span className="help-key"><span className="k">Advanced</span></span><span>Open the Java code drawer — active line highlights as the algorithm runs</span></li>
              <li><span className="help-key"><span className="k">Tweaks</span> panel</span><span>Toggle directed / undirected, weighted / unweighted, light / dark, speed</span></li>
              <li><span className="help-key"><span className="k">Random</span></span><span>Generate a new random 8-vertex graph</span></li>
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
