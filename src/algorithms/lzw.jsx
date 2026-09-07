const LZW_CODE = `public static void compress() {
    String input = BinaryStdIn.readString();
    TST<Integer> st = new TST<Integer>();
    for (int i = 0; i < R; i++)
        st.put("" + (char) i, i);
    int code = R + 1;

    while (input.length() > 0) {
        String s = st.longestPrefixOf(input);
        BinaryStdOut.write(st.get(s), W);
        int t = s.length();
        if (t < input.length() && code < L)
            st.put(input.substring(0, t+1), code++);
        input = input.substring(t);
    }
    BinaryStdOut.write(R, W); // EOF
}`;

function runLZW({ text }) {
  // alphabet size — cover every character actually present, so every
  // single char in `text` always has an initial code (else compression
  // emits `undefined` codes for anything outside plain Latin-1)
  let maxCode = 255;
  for (let k = 0; k < text.length; k++) maxCode = Math.max(maxCode, text.charCodeAt(k));
  const R = maxCode + 1;
  const steps = [];

  const codeTable = {};
  for (let i = 0; i < R; i++) codeTable[String.fromCharCode(i)] = i;
  let nextCode = R + 1;
  const output = [];

  const push = (line, desc, state) => steps.push({
    line, desc,
    activeEdge: null, activeNode: null,
    treeEdges: new Set(), visitedNodes: new Set(), rejected: new Set(),
    state,
  });

  push(1, 'Init code table: single chars → codes 0–255', {
    text, pos: 0, prefix: '', matchLen: 0,
    codeTable: { ...codeTable }, output: [], newEntry: null, phase: 'init',
  });

  let pos = 0;
  while (pos < text.length) {
    let prefix = '', matchLen = 0;
    for (let len = 1; pos + len <= text.length; len++) {
      const sub = text.substring(pos, pos + len);
      if (codeTable[sub] !== undefined) { prefix = sub; matchLen = len; }
      else break;
    }
    if (!prefix) { prefix = text[pos]; matchLen = 1; }

    push(7, `longest prefix: "${prefix}" → code ${codeTable[prefix]}`, {
      text, pos, prefix, matchLen,
      codeTable: { ...codeTable }, output: [...output], newEntry: null, phase: 'match',
    });

    output.push(codeTable[prefix]);

    push(8, `write ${codeTable[prefix]}`, {
      text, pos, prefix, matchLen,
      codeTable: { ...codeTable }, output: [...output], newEntry: null, phase: 'output',
    });

    if (pos + matchLen < text.length) {
      const newStr = prefix + text[pos + matchLen];
      codeTable[newStr] = nextCode;
      push(10, `add "${newStr}" → ${nextCode}`, {
        text, pos, prefix, matchLen,
        codeTable: { ...codeTable }, output: [...output],
        newEntry: { str: newStr, code: nextCode }, phase: 'add',
      });
      nextCode++;
    }

    pos += matchLen;
  }

  output.push(R);
  push(12, `write EOF (${R})`, {
    text, pos, prefix: '', matchLen: 0,
    codeTable: { ...codeTable }, output: [...output], newEntry: null, phase: 'eof',
  });

  return { steps, code: LZW_CODE, language: 'java', tableKind: 'lzw' };
}

function LZWStage({ step }) {
  const s = step.state;
  if (!s || !s.text) return null;
  const { text, pos, matchLen, output, newEntry, phase } = s;

  return (
    <div className="custom-stage">
      <div className="custom-eyebrow">Input stream</div>
      <div className="lzw-text-row">
        {text.split('').map((c, i) => {
          let cls = 'char-cell';
          if (i >= pos && i < pos + matchLen)           cls += ' char-cell--match';
          else if (i === pos + matchLen && phase === 'add') cls += ' char-cell--current';
          else if (i < pos)                              cls += ' char-cell--ghost';
          return <span key={i} className={cls}>{c}</span>;
        })}
      </div>

      <div className="custom-eyebrow" style={{ marginTop: 20 }}>Output codes</div>
      <div className="lzw-output-row">
        {output.map((code, i) => (
          <span key={i} className={`lzw-code${i === output.length - 1 ? ' lzw-code--new' : ''}`}>
            {code}
          </span>
        ))}
      </div>

      {newEntry && (
        <div className="lzw-new-entry">
          new entry: <b>{newEntry.code}</b> → "<b>{newEntry.str}</b>"
        </div>
      )}
    </div>
  );
}

window.Algorithms = window.Algorithms || {};
window.Algorithms.lzw = {
  id: 'lzw', label: 'LZW',
  isCustom: true, Stage: LZWStage,
  run: runLZW,
};
