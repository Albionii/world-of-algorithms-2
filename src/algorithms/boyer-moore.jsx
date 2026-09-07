const BM_CODE = `public BoyerMoore(String pat) {
    this.pat = pat;
    right = new int[256];
    for (int c = 0; c < 256; c++) right[c] = -1;
    for (int j = 0; j < pat.length(); j++)
        right[pat.charAt(j)] = j;
}

public int search(String txt) {
    int M = pat.length();
    int N = txt.length();
    int skip;
    for (int i = 0; i <= N - M; i += skip) {
        skip = 0;
        for (int j = M - 1; j >= 0; j--) {
            if (pat.charAt(j) != txt.charAt(i + j)) {
                skip = Math.max(1, j - right[txt.charAt(i + j)]);
                break;
            }
        }
        if (skip == 0) return i;
    }
    return N;
}`;

function runBoyerMoore({ text, pattern }) {
  const M = pattern.length, N = text.length;
  // alphabet size — cover every character actually present so a lookup
  // never falls into an unset (undefined) slot and produces NaN skips
  let maxCode = 255;
  for (let k = 0; k < M; k++) maxCode = Math.max(maxCode, pattern.charCodeAt(k));
  for (let k = 0; k < N; k++) maxCode = Math.max(maxCode, text.charCodeAt(k));
  const right = new Array(maxCode + 1).fill(-1);
  for (let j = 0; j < M; j++) right[pattern.charCodeAt(j)] = j;

  const steps = [];
  const push = (line, desc, state) => steps.push({
    line, desc,
    activeEdge: null, activeNode: null,
    treeEdges: new Set(), visitedNodes: new Set(), rejected: new Set(),
    state,
  });

  push(5, 'Build right[] table', { text, pattern, i: 0, j: M - 1, matched: [], mismatch: null, right });

  let i = 0;
  let found = -1;
  while (i <= N - M) {
    let skip = 0;
    let j = M - 1;
    const matched = [];
    let mismatch = null;
    for (; j >= 0; j--) {
      const tc = text[i + j], pc = pattern[j];
      push(14, `compare txt[${i + j}]='${tc}' vs pat[${j}]='${pc}'`, {
        text, pattern, i, j, matched: [...matched], mismatch: null, right,
      });
      if (pc !== tc) {
        skip = Math.max(1, j - right[text.charCodeAt(i + j)]);
        mismatch = j;
        push(16, `mismatch → skip = max(1, ${j} - right['${tc}']) = ${skip}`, {
          text, pattern, i, j, matched: [...matched], mismatch, right, skip,
        });
        break;
      }
      matched.unshift(j);
    }
    if (j < 0) {
      found = i;
      push(20, `Match found at index ${i}`, { text, pattern, i, j: 0, matched, mismatch: null, right, found: i });
      break;
    }
    i += skip;
  }
  if (found === -1) {
    push(22, `No match (i > N - M)`, { text, pattern, i, j: 0, matched: [], mismatch: null, right });
  }
  return { steps, code: BM_CODE, language: 'java', tableKind: 'bm' };
}

window.Algorithms.bm = {
  id: 'bm',
  label: 'Boyer-Moore',
  isString: true,
  run: runBoyerMoore,
};
