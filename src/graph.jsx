/* SVG canvas — nodes drawn on top of edges so edges appear to terminate at the center. */

const NODE_R = 18;

function GraphCanvas({
  graph, setGraph, directed, weighted,
  highlight, tool, setTool, nodeLabelTag, onSourceChange,
}) {
  const svgRef = React.useRef(null);
  const wrapRef = React.useRef(null);
  const [size, setSize] = React.useState({ w: 800, h: 500 });
  const [drag, setDrag] = React.useState(null);
  const [edgeFrom, setEdgeFrom] = React.useState(null);
  const [editingWeight, setEditingWeight] = React.useState(null);
  const [editValue, setEditValue] = React.useState('');
  const [view, setView] = React.useState({ x: 0, y: 0, k: 1 });
  const panRef = React.useRef(null);

  React.useEffect(() => {
    if (!wrapRef.current) return;
    const ro = new ResizeObserver(es => {
      const r = es[0].contentRect;
      setSize({ w: r.width, h: r.height });
    });
    ro.observe(wrapRef.current);
    return () => ro.disconnect();
  }, []);

  function svgPt(evt) {
    const svg = svgRef.current;
    const rect = svg.getBoundingClientRect();
    const sx = (evt.clientX - rect.left) / rect.width * size.w;
    const sy = (evt.clientY - rect.top) / rect.height * size.h;
    return {
      x: view.x + sx / view.k,
      y: view.y + sy / view.k,
    };
  }

  function onWheel(e) {
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.15 : 1 / 1.15;
    const p = svgPt(e);
    setView(v => {
      const k = Math.max(0.3, Math.min(4, v.k * factor));
      const nx = p.x - (p.x - v.x) * (v.k / k);
      const ny = p.y - (p.y - v.y) * (v.k / k);
      return { x: nx, y: ny, k };
    });
  }

  function resetView() { setView({ x: 0, y: 0, k: 1 }); }

  function onNodePointerDown(e, node) {
    if (tool === 'addEdge') {
      if (edgeFrom === null) {
        setEdgeFrom(node.id);
      } else if (edgeFrom === node.id) {
        // clicking the same node cancels — prevents zero-length self-loops
        setEdgeFrom(null);
      } else {
        const from = edgeFrom, to = node.id;
        setGraph(g => {
          if (from === to) return g;
          const exists = g.edges.find(ed =>
            (ed.from === from && ed.to === to) ||
            (!directed && ed.from === to && ed.to === from)
          );
          if (exists) return g;
          const id = 'e' + Math.random().toString(36).slice(2, 8);
          const weight = weighted ? +(Math.random() * 8 + 1).toFixed(1) : 1;
          return { ...g, edges: [...g.edges, { id, from, to, weight }] };
        });
        setEdgeFrom(null);
      }
      return;
    }
    if (tool === 'select') {
      e.preventDefault();
      const p = svgPt(e);
      setDrag({ id: node.id, offsetX: p.x - node.x, offsetY: p.y - node.y });
      try { svgRef.current.setPointerCapture(e.pointerId); } catch {}
    }
  }

  function onNodeDoubleClick(e, node) {
    if (tool === 'select' && onSourceChange) onSourceChange(node.id);
  }

  function onNodeContext(e, node) {
    e.preventDefault();
    setGraph(g => ({
      nodes: g.nodes.filter(n => n.id !== node.id),
      edges: g.edges.filter(ed => ed.from !== node.id && ed.to !== node.id),
    }));
  }

  function onSvgPointerMove(e) {
    if (!drag) return;
    const p = svgPt(e);
    // clamp to the current viewport (in world coords), not the raw pixel size,
    // so panning/zooming doesn't leave nodes stuck in the original unpanned rect
    const vbW = size.w / view.k, vbH = size.h / view.k;
    setGraph(g => ({
      ...g,
      nodes: g.nodes.map(n => n.id === drag.id ? {
        ...n,
        x: Math.max(view.x + NODE_R, Math.min(view.x + vbW - NODE_R, p.x - drag.offsetX)),
        y: Math.max(view.y + NODE_R, Math.min(view.y + vbH - NODE_R, p.y - drag.offsetY)),
      } : n),
    }));
  }

  function onSvgPointerUp(e) {
    if (drag) {
      try { svgRef.current.releasePointerCapture(e.pointerId); } catch {}
      setDrag(null);
    }
  }

  function onSvgClick(e) {
    if (tool === 'addNode' && e.target === svgRef.current) {
      const p = svgPt(e);
      setGraph(g => {
        const usedIds = new Set(g.nodes.map(n => n.id));
        let id = 0; while (usedIds.has(id)) id++;
        return { ...g, nodes: [...g.nodes, { id, x: p.x, y: p.y }] };
      });
    }
  }

  function deleteEdge(edge) {
    setGraph(g => ({ ...g, edges: g.edges.filter(e => e.id !== edge.id) }));
  }

  function commitWeight() {
    const v = parseFloat(editValue);
    if (!isNaN(v)) {
      setGraph(g => ({ ...g, edges: g.edges.map(e => e.id === editingWeight ? { ...e, weight: v } : e) }));
    }
    setEditingWeight(null);
  }

  function edgeGeom(edge) {
    const a = graph.nodes.find(n => n.id === edge.from);
    const b = graph.nodes.find(n => n.id === edge.to);
    if (!a || !b) return null;
    const dx = b.x - a.x, dy = b.y - a.y;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len, uy = dy / len;
    // shorten directed edges so the arrow tip lands on the node boundary
    const x2 = directed ? b.x - ux * (NODE_R + 1) : b.x;
    const y2 = directed ? b.y - uy * (NODE_R + 1) : b.y;
    return { x1: a.x, y1: a.y, x2, y2, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2, ux, uy };
  }

  function onSvgPointerDown(e) {
    if (e.button === 1 || e.shiftKey) {
      e.preventDefault();
      panRef.current = { startX: e.clientX, startY: e.clientY, ox: view.x, oy: view.y };
      try { svgRef.current.setPointerCapture(e.pointerId); } catch {}
    }
  }

  function onSvgPointerMoveCombined(e) {
    if (panRef.current) {
      const pan = panRef.current;
      const rect = svgRef.current.getBoundingClientRect();
      const dx = (e.clientX - pan.startX) / rect.width * size.w / view.k;
      const dy = (e.clientY - pan.startY) / rect.height * size.h / view.k;
      setView(v => ({ ...v, x: pan.ox - dx, y: pan.oy - dy }));
      return;
    }
    onSvgPointerMove(e);
  }

  function onSvgPointerUpCombined(e) {
    if (panRef.current) {
      try { svgRef.current.releasePointerCapture(e.pointerId); } catch {}
      panRef.current = null;
      return;
    }
    onSvgPointerUp(e);
  }

  // wheel listener must be non-passive so we can preventDefault
  React.useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const handler = (e) => onWheel(e);
    svg.addEventListener('wheel', handler, { passive: false });
    return () => svg.removeEventListener('wheel', handler);
  }, [size.w, size.h, view.k, view.x, view.y]);

  const vbW = size.w / view.k, vbH = size.h / view.k;

  return (
    <div className="graph-wrap" ref={wrapRef}>
      <svg
        ref={svgRef}
        className="graph-svg"
        viewBox={`${view.x} ${view.y} ${vbW} ${vbH}`}
        onPointerDown={onSvgPointerDown}
        onPointerMove={onSvgPointerMoveCombined}
        onPointerUp={onSvgPointerUpCombined}
        onPointerCancel={onSvgPointerUpCombined}
        onClick={onSvgClick}
        style={{ cursor: panRef.current ? 'grabbing' : tool === 'addNode' ? 'crosshair' : tool === 'addEdge' ? 'cell' : 'default' }}
      >
        <defs>
          {['idle', 'tree', 'active'].map(kind => (
            <marker key={kind} id={`arrow-${kind}`} viewBox="0 0 10 10" refX="9" refY="5"
              markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0,0 L10,5 L0,10 z" fill={
                kind === 'idle' ? 'var(--idle)' :
                kind === 'tree' ? 'var(--tree)' : 'var(--active)'
              } />
            </marker>
          ))}
        </defs>

        {graph.edges.map(edge => {
          const g = edgeGeom(edge);
          if (!g) return null;
          const isTree = highlight.treeEdges && highlight.treeEdges.has(edge.id);
          const isActive = highlight.activeEdge === edge.id;
          const isRejected = highlight.rejected && highlight.rejected.has(edge.id);
          const cls =
            'edge' +
            (directed ? ' edge--directed' : '') +
            (isTree ? ' edge--tree' : '') +
            (isActive ? ' edge--active' : '') +
            (isRejected ? ' edge--rejected' : '');
          return (
            <g key={edge.id}>
              <line x1={g.x1} y1={g.y1} x2={g.x2} y2={g.y2} className={cls} />
              <line x1={g.x1} y1={g.y1} x2={g.x2} y2={g.y2} className="edge-hit"
                onContextMenu={(e) => { e.preventDefault(); deleteEdge(edge); }}
              />
              {weighted && (
                editingWeight === edge.id ? (
                  <foreignObject x={g.mx - 28} y={g.my - 12} width="56" height="24">
                    <input
                      autoFocus
                      value={editValue}
                      onChange={e => setEditValue(e.target.value)}
                      onBlur={commitWeight}
                      onKeyDown={e => {
                        if (e.key === 'Enter') commitWeight();
                        if (e.key === 'Escape') setEditingWeight(null);
                      }}
                      style={{
                        width: '100%', height: '100%',
                        fontFamily: 'var(--font-mono)', fontSize: '12px',
                        textAlign: 'center', border: '1px solid var(--accent)',
                        background: 'var(--paper)', color: 'var(--ink)',
                        borderRadius: '2px', padding: 0,
                      }}
                    />
                  </foreignObject>
                ) : (
                  <text
                    x={g.mx} y={g.my}
                    className={'edge-weight' + (isActive ? ' edge-weight--active' : isTree ? ' edge-weight--tree' : '')}
                    textAnchor="middle" dominantBaseline="central"
                    onClick={() => { setEditingWeight(edge.id); setEditValue(String(edge.weight)); }}
                  >
                    {formatWeight(edge.weight)}
                  </text>
                )
              )}
            </g>
          );
        })}

        {graph.nodes.map(node => {
          const isSource = node.id === highlight.sourceId;
          const isTarget = node.id === highlight.targetId;
          const isActive = node.id === highlight.activeNode;
          const isVisited = highlight.visitedNodes && highlight.visitedNodes.has(node.id);
          const isEdgeFrom = edgeFrom === node.id;
          const cls = 'node-circle' +
            (isActive ? ' node-circle--active' :
              isVisited ? ' node-circle--visited' :
              isSource ? ' node-circle--source' :
              isTarget ? ' node-circle--target' : '');
          const tag = nodeLabelTag ? nodeLabelTag(node.id) : null;
          return (
            <g key={node.id}
              className={'node-g' + (drag && drag.id === node.id ? ' dragging' : '')}
              onPointerDown={(e) => onNodePointerDown(e, node)}
              onDoubleClick={(e) => onNodeDoubleClick(e, node)}
              onContextMenu={(e) => onNodeContext(e, node)}
              transform={`translate(${node.x},${node.y})`}
            >
              <circle r={NODE_R} className={cls}
                style={isEdgeFrom ? { stroke: 'var(--accent)', strokeDasharray: '3 3' } : null}
              />
              <text className={'node-label' + (isSource ? ' node-label--source' : '')}>{node.id}</text>
              {tag != null && <text className="node-tag" y={NODE_R + 14}>{tag}</text>}
            </g>
          );
        })}
      </svg>

      <div className="canvas-tools">
        <button className="canvas-tool" aria-pressed={tool === 'select'} onClick={() => { setTool('select'); setEdgeFrom(null); }}>Select</button>
        <button className="canvas-tool" aria-pressed={tool === 'addNode'} onClick={() => { setTool('addNode'); setEdgeFrom(null); }}>+ Node</button>
        <button className="canvas-tool" aria-pressed={tool === 'addEdge'} onClick={() => { setTool('addEdge'); setEdgeFrom(null); }}>+ Edge</button>
        <div style={{ width: 1, height: 18, background: 'var(--rule)', margin: '0 4px', alignSelf: 'center' }} />
        <button className="canvas-tool" onClick={() => setView(v => ({ ...v, k: Math.min(4, v.k * 1.2), x: v.x + (size.w/v.k - size.w/(v.k*1.2))/2, y: v.y + (size.h/v.k - size.h/(v.k*1.2))/2 }))} title="Zoom in">+</button>
        <button className="canvas-tool" onClick={() => setView(v => ({ ...v, k: Math.max(0.3, v.k / 1.2), x: v.x + (size.w/v.k - size.w/(v.k/1.2))/2, y: v.y + (size.h/v.k - size.h/(v.k/1.2))/2 }))} title="Zoom out">−</button>
        <button className="canvas-tool" onClick={resetView} title="Reset view">1:1</button>
      </div>

      <div className="canvas-hint">
        {tool === 'select' && 'Drag · dbl-click=source · right-click=delete'}
        {tool === 'addNode' && 'Click empty space to add a node'}
        {tool === 'addEdge' && (edgeFrom === null ? 'Click first node…' : `Click target node (from ${edgeFrom}) · click same node to cancel`)}
        {view.k !== 1 && <span style={{ marginLeft: 8, color: 'var(--ink-soft)' }}>{`· ${(view.k * 100).toFixed(0)}%`}</span>}
      </div>
    </div>
  );
}

function formatWeight(w) {
  if (Math.abs(w - Math.round(w)) < 1e-9) return String(Math.round(w));
  return (+w).toFixed(2).replace(/0$/, '').replace(/\.$/, '');
}

window.GraphCanvas = GraphCanvas;
