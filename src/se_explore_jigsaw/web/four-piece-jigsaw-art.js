/* four-piece-jigsaw-art.js: one picture, cut into four interlocking pieces.
 * Pure SVG markup, no state.
 *
 * REQ: Each piece's outline is drawn from the edges Lean gives it, so a
 *      drawn tab and socket match exactly when Lean says the edges fit.
 * WHY: The sun, house, dog and tree are the Sunny Day Board Puzzle's own
 *      drawings, from art.js.
 */
const FourPieceArt = (() => {
  // One line per seam shape: [distance along the side, distance outward].
  const arc = (center, radius, n) => Array.from({ length: n + 1 }, (_, i) => {
    const a = Math.PI * (1.22 - (1.44 * i) / n);
    return [center + radius * Math.cos(a), radius * 0.62 + radius * Math.sin(a)];
  });
  const SEAMS = {
    round: [[44, 0], ...arc(52, 10, 14), [60, 0]],
    square: [[58, 0], [54, 17], [80, 17], [76, 0]],
    pointed: [[26, 0], [37, 19], [48, 0]],
    double: [[30, 0], ...arc(36, 7.5, 10), [42, 0], [60, 0], ...arc(66, 7.5, 10), [72, 0]],
  };
  // Top, right, bottom, left, going around clockwise: corner, direction, outward.
  const SIDES = [
    [[-50, -50], [1, 0], [0, -1]], [[50, -50], [0, 1], [1, 0]],
    [[50, 50], [-1, 0], [0, 1]], [[-50, 50], [0, -1], [-1, 0]],
  ];

  /** The line along one side, clockwise. A socket is its tab seen from the other side. */
  function line(edge) {
    const [kind, shape] = edge.split(" ");
    if (kind === "flat") return [];
    return kind === "tab" ? SEAMS[shape] : SEAMS[shape].map(([t, h]) => [100 - t, -h]).reverse();
  }

  function outline(edges) {
    const points = edges.flatMap((edge, i) => {
      const [[x, y], [dx, dy], [ox, oy]] = SIDES[i];
      return [[0, 0], ...line(edge)].map(([t, h]) =>
        `${(x + t * dx + h * ox).toFixed(1)} ${(y + t * dy + h * oy).toFixed(1)}`);
    });
    return `M${points.join("L")}Z`;
  }

  const drawing = (id, x, y, scale) => {
    const s = JigsawArt.SHAPES[id];
    return `<g transform="translate(${x} ${y}) scale(${scale})"><g fill="${s.color}">${s.shape}</g>${s.detail}</g>`;
  };

  const SCENE = `<rect x="-30" y="-30" width="260" height="260" fill="#aedcf4"/>
<path d="M-30 98Q50 66 110 92T230 82V230H-30Z" fill="#9ccf7a"/>
<path d="M-30 142Q60 110 130 140T230 130V230H-30Z" fill="#7fb95f"/>
<path d="M145 88Q150 112 122 128T84 168T96 230H126Q112 190 118 172T152 128T160 88Z" fill="#ecd9a8"/>
<g fill="#fff"><circle cx="92" cy="28" r="9"/><circle cx="104" cy="23" r="12"/><circle cx="117" cy="29" r="8"/><rect x="88" y="27" width="32" height="10" rx="5"/></g>
${drawing("sunPiece", 46, 46, 0.86)}${drawing("housePiece", 153, 58, 0.8)}
${drawing("dogPiece", 47, 152, 0.82)}${drawing("treePiece", 160, 146, 1)}`;

  /** Shared definitions: the picture, and each piece's outline to cut it with. */
  const defs = (pieces) => `<g id="fj-scene">${SCENE}</g>` + pieces.map((p, i) =>
    `<clipPath id="fj-cut-${i}"><path d="${outline(p.edges)}"/></clipPath>`).join("");

  /** One piece, drawn around its own center. */
  function piece(p, i) {
    const x = p.home % 2 ? -150 : -50, y = p.home > 1 ? -150 : -50;
    return `<g clip-path="url(#fj-cut-${i})"><use href="#fj-scene" x="${x}" y="${y}"/></g><path class="fj-edge" d="${outline(p.edges)}"/>`;
  }

  return { defs, outline, piece };
})();
