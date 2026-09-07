const KMP_CODE = `public KMP(String pat) {
    M = pat.length();
    int R = 256;
    dfa = new int[R][M];
    dfa[pat.charAt(0)][0] = 1;
    for (int X = 0, j = 1; j < M; j++) {
        for (int c = 0; c < R; c++)
            dfa[c][j] = dfa[c][X];
        dfa[pat.charAt(j)][j] = j + 1;
        X = dfa[pat.charAt(j)][X];
    }
}

public int search(String txt) {
    int i, j, N = txt.length();
    for (i = 0, j = 0; i < N && j < M; i++)
        j = dfa[txt.charAt(i)][j];
    if (j == M) return i - M;
    else        return N;
}`;

function runKMP({ text, pattern }) {
  const pat = (pattern || 'ABABAC').toUpperCase();
  const txt = (text || 'AABABACAABABACAA').toUpperCase();
  const M = pat.length, N = txt.length;
  // alphabet size — cover every character actually present so dfa[c] is
  // never accessed out of bounds (a fixed R=256 crashes on non-Latin-1 input)
  let maxCode = 255;
  for (let k = 0; k < M; k++) maxCode = Math.max(maxCode, pat.charCodeAt(k));
  for (let k = 0; k < N; k++) maxCode = Math.max(maxCode, txt.charCodeAt(k));
  const R = maxCode + 1;

  const dfa = Array.from({ length: R }, () => new Array(M).fill(0));
  if (M > 0) {
    dfa[pat.charCodeAt(0)][0] = 1;
    for (let X = 0, j = 1; j < M; j++) {
      for (let c = 0; c < R; c++) dfa[c][j] = dfa[c][X];
      dfa[pat.charCodeAt(j)][j] = j + 1;
      X = dfa[pat.charCodeAt(j)][X];
    }
  }

  const steps = [];

  const push = (textPtr, j, desc, extra = {}) => {
    const offset = Math.max(0, textPtr - j);
    steps.push({
      line: extra.line ?? 16,
      desc,
      activeEdge: null, activeNode: null,
      treeEdges: new Set(), visitedNodes: new Set(), rejected: new Set(),
      state: {
        text: txt, pattern: pat,
        i: offset,
        j: Math.min(j, M - 1),
        textPtr,
        matched: new Set(Array.from({ length: j }, (_, k) => k)),
        mismatch: null,
        found: extra.found ?? null,
        skip: null,
      },
    });
  };

  push(0, 0, 'Start: text pointer i=0, DFA state j=0', { line: 15 });

  let j = 0;
  let found = false;
  for (let ti = 0; ti < N && j < M; ti++) {
    const prevJ = j;
    j = dfa[txt.charCodeAt(ti)][prevJ];
    if (j === M) {
      const matchAt = ti - M + 1;
      steps.push({
        line: 18,
        desc: `Match found at index ${matchAt}`,
        activeEdge: null, activeNode: null,
        treeEdges: new Set(), visitedNodes: new Set(), rejected: new Set(),
        state: {
          text: txt, pattern: pat,
          i: matchAt,
          j: M,
          textPtr: ti + 1,
          matched: new Set(Array.from({ length: M }, (_, k) => k)),
          mismatch: null,
          found: matchAt,
          skip: null,
        },
      });
      found = true;
      break;
    }
    push(ti + 1, j, `txt[${ti}]='${txt[ti]}': state ${prevJ}→${j}`);
  }

  if (!found) {
    push(N, 0, 'No match — pattern not in text', { line: 19 });
  }

  return { steps, code: KMP_CODE, language: 'java', tableKind: 'kmp' };
}

window.Algorithms.kmp = {
  id: 'kmp',
  label: 'KMP',
  isString: true,
  needsTarget: false,
  weighted: false,
  run: runKMP,
};
