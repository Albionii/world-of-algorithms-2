const NFA_CODE = `public NFA(String regexp) {
    re = regexp.toCharArray();
    M  = re.length;
    graph = new Digraph(M+1);
    Stack<Integer> ops = new Stack<>();
    for (int i = 0; i < M; i++) {
        int lp = i;
        if (re[i]=='(' || re[i]=='|') ops.push(i);
        else if (re[i]==')') {
            int or = ops.pop();
            if (re[or]=='|') {
                lp = ops.pop();
                graph.addEdge(lp, or+1);
                graph.addEdge(or, i);
            } else lp = or;
        }
        if (i<M-1 && re[i+1]=='*') {
            graph.addEdge(lp, i+1);
            graph.addEdge(i+1, lp);
        }
        if (re[i]=='('||re[i]==')'||re[i]=='*')
            graph.addEdge(i, i+1);
    }
}

public boolean recognizes(String txt) {
    Set<Integer> pc = epsilonClosure(0);
    for (int i = 0; i < txt.length(); i++) {
        Set<Integer> match = new HashSet<>();
        for (int v : pc)
            if (v < M && (re[v]==txt.charAt(i)||re[v]=='.'))
                match.add(v+1);
        pc = epsilonClosure(match);
    }
    return pc.contains(M);
}`;

function buildNFAEps(regex) {
  const M = regex.length;
  const eps = Array.from({ length: M + 1 }, () => []);
  const ops = [];
  for (let i = 0; i < M; i++) {
    let lp = i;
    if (regex[i] === '(' || regex[i] === '|') {
      ops.push(i);
    } else if (regex[i] === ')') {
      const ors = [];
      while (ops.length && regex[ops[ops.length - 1]] === '|') ors.push(ops.pop());
      // guard against a stray/unmatched ')' in malformed input — fall back
      // to treating this position as its own group rather than crashing
      lp = ops.length ? ops.pop() : i;
      for (const or of ors) { eps[lp].push(or + 1); eps[or].push(i); }
    }
    if (i < M - 1 && regex[i + 1] === '*') { eps[lp].push(i + 1); eps[i + 1].push(lp); }
    if (regex[i] === '(' || regex[i] === ')' || regex[i] === '*') eps[i].push(i + 1);
  }
  return eps;
}

function epsClosure(states, eps) {
  const visited = new Set(states);
  const stack   = [...states];
  while (stack.length) {
    const v = stack.pop();
    for (const w of (eps[v] || [])) {
      if (!visited.has(w)) { visited.add(w); stack.push(w); }
    }
  }
  return visited;
}

function runNFA({ regex, text }) {
  // the Kleene construction only wires up a top-level '|' when it's
  // enclosed in a matching pair of parens (that's how the ')' handler
  // resolves it) — wrap the whole pattern so "a|b" works, not just "(a|b)"
  const padded = '(' + (regex || '') + ')';
  const M   = padded.length;
  const eps = buildNFAEps(padded);
  const steps = [];

  const push = (line, desc, pos, activeStates, phase, accepted = null) => steps.push({
    line, desc,
    activeEdge: null, activeNode: null,
    treeEdges: new Set(), visitedNodes: new Set(), rejected: new Set(),
    state: {
      regex: padded, text, M,
      pos,
      activeStates: [...activeStates],
      phase,
      eps: eps.map(a => [...a]),
      accepted,
    },
  });

  let current = epsClosure([0], eps);
  push(20, 'Initial ε-closure from state 0', -1, current, 'eps');

  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    const matched = new Set();
    for (const v of current) {
      if (v < M && (padded[v] === c || padded[v] === '.')) matched.add(v + 1);
    }
    push(26, `'${c}': match transitions → {${[...matched].join(',') || '∅'}}`, i, matched, 'match');

    current = epsClosure([...matched], eps);
    push(28, `ε-closure → {${[...current].join(',')}}`, i, current, 'eps');
  }

  const accepted = current.has(M);
  push(
    accepted ? 29 : 30,
    accepted ? `State ${M} reachable — ACCEPT` : `State ${M} not reachable — REJECT`,
    text.length - 1, current, accepted ? 'accept' : 'reject', accepted
  );

  return { steps, code: NFA_CODE, language: 'java', tableKind: 'nfa' };
}

function NFAStage({ step }) {
  const s = step.state;
  if (!s || !s.regex) return null;
  const { regex, text, M, pos, phase } = s;
  const active = new Set(s.activeStates || []);

  return (
    <div className="custom-stage">
      <div className="custom-eyebrow">NFA states</div>
      <div className="nfa-regex-track">
        {Array.from({ length: M + 1 }, (_, i) => {
          const isAct = active.has(i);
          const isAcc = i === M && isAct;
          return (
            <div key={i} className="nfa-col">
              <div className={`nfa-state${isAct ? (isAcc ? ' nfa-state--accept' : ' nfa-state--active') : ''}`}>
                {i}
              </div>
              <div className={`nfa-rchar${i < M && '()*|'.includes(regex[i]) ? ' nfa-rchar--meta' : ''}`}>
                {i < M ? regex[i] : '✓'}
              </div>
            </div>
          );
        })}
      </div>

      <div className="custom-eyebrow" style={{ marginTop: 20 }}>Input text</div>
      <div className="nfa-text-row">
        {text.split('').map((c, i) => {
          let cls = 'char-cell';
          if (i === pos && phase === 'match')                   cls += ' char-cell--current';
          else if (i < pos || (i === pos && phase !== 'match')) cls += ' char-cell--ghost';
          return <span key={i} className={cls}>{c}</span>;
        })}
      </div>

      {phase === 'accept' && <div className="nfa-result nfa-result--accept">✓ ACCEPT</div>}
      {phase === 'reject' && <div className="nfa-result nfa-result--reject">✗ REJECT</div>}
    </div>
  );
}

window.Algorithms = window.Algorithms || {};
window.Algorithms.nfa = {
  id: 'nfa', label: 'NFA / Regex',
  isCustom: true, Stage: NFAStage,
  run: runNFA,
};
