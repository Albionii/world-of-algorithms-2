const RK_CODE = `public RabinKarp(String pat) {
    M = pat.length();
    Q = 997;
    R = 31;
    RM = 1;
    for (int i = 1; i <= M-1; i++)
        RM = (R * RM) % Q;
    patHash = hash(pat, M);
}

private long hash(String key, int M) {
    long h = 0;
    for (int j = 0; j < M; j++)
        h = (h * R + key.charAt(j)) % Q;
    return h;
}

public int search(String txt) {
    int N = txt.length();
    long txtHash = hash(txt, M);
    if (patHash == txtHash) return 0;
    for (int i = M; i < N; i++) {
        txtHash = (txtHash + Q - RM*txt.charAt(i-M)%Q) % Q;
        txtHash = (txtHash*R + txt.charAt(i)) % Q;
        if (patHash == txtHash) return i - M + 1;
    }
    return N;
}`;

function runRabinKarp({ text, pattern }) {
  const pat = (pattern || 'NEEDLE').toUpperCase();
  const txt = (text || 'FINDINAHAYSTACKNEEDLEINA').toUpperCase();
  const M = pat.length, N = txt.length;
  const Q = 997, R = 31;

  let RM = 1;
  for (let i = 1; i <= M - 1; i++) RM = (R * RM) % Q;

  function rollingHash(str, len) {
    let h = 0;
    for (let j = 0; j < len; j++) h = (h * R + str.charCodeAt(j)) % Q;
    return h;
  }

  const patHash = rollingHash(pat, M);
  const steps = [];

  const makeStep = (offset, txtHash, found, line, desc) => {
    const hashMatch = txtHash === patHash;
    steps.push({
      line,
      desc,
      activeEdge: null, activeNode: null,
      treeEdges: new Set(), visitedNodes: new Set(), rejected: new Set(),
      state: {
        text: txt, pattern: pat,
        i: offset,
        j: M,
        matched: new Set(hashMatch ? Array.from({ length: M }, (_, k) => k) : []),
        mismatch: null,
        found: found ?? null,
        skip: null,
        patHash,
        txtHash,
      },
    });
  };

  let txtHash = rollingHash(txt, M);
  const initFound = txtHash === patHash ? 0 : null;
  makeStep(0, txtHash, initFound, initFound !== null ? 22 : 19, initFound !== null ? 'Hash match → found at 0' : `hash(txt[0..${M-1}])=${txtHash}, patHash=${patHash}`);
  if (initFound !== null) return { steps, code: RK_CODE, language: 'java', tableKind: 'rk' };

  for (let i = M; i < N; i++) {
    txtHash = ((txtHash - (RM * txt.charCodeAt(i - M)) % Q + Q) % Q);
    txtHash = (txtHash * R + txt.charCodeAt(i)) % Q;
    const offset = i - M + 1;
    const found = txtHash === patHash ? offset : null;
    makeStep(offset, txtHash, found, found !== null ? 22 : 21, found !== null ? `Hash match → found at ${offset}` : `roll → window [${offset}..${i}], hash=${txtHash}`);
    if (found !== null) break;
  }

  if (steps[steps.length - 1].state.found === null) {
    makeStep(Math.max(0, N - M), txtHash, null, 23, 'No match — pattern not in text');
  }

  return { steps, code: RK_CODE, language: 'java', tableKind: 'rk' };
}

window.Algorithms.rk = {
  id: 'rk',
  label: 'Rabin-Karp',
  isString: true,
  needsTarget: false,
  weighted: false,
  run: runRabinKarp,
};
