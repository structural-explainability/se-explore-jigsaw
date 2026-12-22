/* hundred-art.js: the 100-piece hot-air balloon jigsaw. Pure SVG markup, no state.
 *
 * One picture (a hot-air balloon over rolling hills) is cut into a 10 by 10
 * grid of interlocking pieces. Every inner edge has a tab on one side and the
 * matching blank on the other, so each piece fits only its own place. Where
 * each piece is comes from Lean's decisions in the page data, not from here.
 */
const HundredArt = (() => {
  const N = 10, S = 60, BOARD = N * S;

  // WHY: A fixed pseudo-random pattern, so the same piece always has the
  //      same shape, on every page and every visit.
  function sign(kind, a, b) {
    const h = Math.sin(a * 12.9898 + b * 78.233 + (kind === "h" ? 1.7 : 4.1)) * 43758.5453;
    return h - Math.floor(h) < 0.5 ? 1 : -1;
  }

  // Tab profile along an edge of length 1: [along, out] control points.
  const TAB = [
    [[0.38, 0], [0.4, 0.1], [0.36, 0.16]],
    [[0.3, 0.26], [0.4, 0.34], [0.5, 0.34]],
    [[0.6, 0.34], [0.7, 0.26], [0.64, 0.16]],
    [[0.6, 0.1], [0.62, 0], [0.66, 0]],
  ];

  function cubic(p0, p1, p2, p3, t) {
    const u = 1 - t;
    return [0, 1].map((k) => u * u * u * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * p3[k]);
  }

  /** Points along an edge from (x0, y0) to (x1, y1); out is the tab side (+1 or -1, or 0 for flat). */
  function edge(x0, y0, x1, y1, out) {
    if (!out) return [[x0, y0], [x1, y1]];
    const dx = x1 - x0, dy = y1 - y0;
    const at = ([a, o]) => [x0 + dx * a - dy * o * out, y0 + dy * a + dx * o * out];
    const pts = [[x0, y0], at([0.34, 0])];
    let start = [0.34, 0];
    for (const [c1, c2, end] of TAB) {
      for (let i = 1; i <= 8; i++) pts.push(at(cubic(start, c1, c2, end, i / 8)));
      start = end;
    }
    pts.push([x1, y1]);
    return pts;
  }

  /** The outline of the piece for row r, column c (both 1 to 10), in board units. */
  function outline(r, c) {
    const x = (c - 1) * S, y = (r - 1) * S;
    // WHY: A horizontal edge's tab points down when sign is 1; a vertical
    //      edge's tab points right. Each piece walks its edges clockwise.
    const top = r === 1 ? 0 : sign("h", r - 1, c);
    const bottom = r === N ? 0 : sign("h", r, c);
    const left = c === 1 ? 0 : sign("v", r, c - 1);
    const right = c === N ? 0 : sign("v", r, c);
    const pts = [
      ...edge(x, y, x + S, y, top),
      ...edge(x + S, y, x + S, y + S, -right).slice(1),
      ...edge(x + S, y + S, x, y + S, -bottom).slice(1),
      ...edge(x, y + S, x, y, left).slice(1),
    ];
    return "M" + pts.map(([a, b]) => `${a.toFixed(1)} ${b.toFixed(1)}`).join("L") + "Z";
  }

  /** The whole picture, drawn once and cut into pieces by clip paths. */
  function scene() {
    const stripes = ["#e4572e", "#f3a712", "#2e86ab", "#f3a712", "#e4572e", "#2e86ab", "#f3a712"];
    const cx = 330, cy = 205, rx = 100, ry = 118;
    let bands = "";
    stripes.forEach((color, i) => {
      const x = cx - rx + (i * 2 * rx) / stripes.length;
      bands += `<rect x="${x.toFixed(1)}" y="${cy - ry}" width="${((2 * rx) / stripes.length + 0.5).toFixed(1)}" height="${2 * ry}" fill="${color}"/>`;
    });
    return `
      <rect width="${BOARD}" height="${BOARD}" fill="#bfe3f5"/>
      <rect width="${BOARD}" height="180" fill="#a7d8f0"/>
      <circle cx="95" cy="90" r="42" fill="#fff3b0"/>
      <g fill="#ffffff" opacity="0.92">
        <ellipse cx="480" cy="80" rx="62" ry="20"/><ellipse cx="520" cy="66" rx="38" ry="18"/>
        <ellipse cx="150" cy="250" rx="55" ry="17"/><ellipse cx="185" cy="238" rx="32" ry="15"/>
        <ellipse cx="520" cy="300" rx="46" ry="14"/>
      </g>
      <path d="M0 420 Q 120 330 260 400 T 600 380 V600 H0 Z" fill="#7fb069"/>
      <path d="M0 470 Q 180 400 340 460 T 600 450 V600 H0 Z" fill="#5c9a4f"/>
      <path d="M0 530 Q 150 490 300 525 T 600 515 V600 H0 Z" fill="#3f7d3a"/>
      <g fill="#2f5d2b"><circle cx="70" cy="505" r="16"/><rect x="67" y="505" width="6" height="20"/>
        <circle cx="520" cy="480" r="18"/><rect x="517" y="480" width="6" height="22"/></g>
      <defs><clipPath id="envelope"><path d="M${cx - rx} ${cy} A ${rx} ${ry} 0 1 1 ${cx + rx} ${cy} Q ${cx + rx - 8} ${cy + 70} ${cx + 30} ${cy + ry + 8} L ${cx - 30} ${cy + ry + 8} Q ${cx - rx + 8} ${cy + 70} ${cx - rx} ${cy} Z"/></clipPath></defs>
      <g clip-path="url(#envelope)">${bands}<ellipse cx="${cx - 40}" cy="${cy - 50}" rx="22" ry="40" fill="#ffffff" opacity="0.18"/></g>
      <g stroke="#5b4636" stroke-width="2.5"><line x1="${cx - 30}" y1="${cy + ry + 8}" x2="${cx - 22}" y2="372"/>
        <line x1="${cx + 30}" y1="${cy + ry + 8}" x2="${cx + 22}" y2="372"/>
        <line x1="${cx}" y1="${cy + ry + 8}" x2="${cx}" y2="372"/></g>
      <rect x="${cx - 26}" y="370" width="52" height="36" rx="4" fill="#9c6b3c"/>
      <rect x="${cx - 26}" y="370" width="52" height="8" fill="#7a5230"/>
      <g fill="none" stroke="#3b3b3b" stroke-width="2.5" stroke-linecap="round">
        <path d="M455 175 q 8 -8 16 0 q 8 -8 16 0"/><path d="M500 205 q 6 -6 12 0 q 6 -6 12 0"/></g>`;
  }

  return { N, S, BOARD, outline, scene };
})();
