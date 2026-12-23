/* art.js: the wooden puzzle boards and their pieces. Pure SVG markup, no state.
 *
 * Each piece is a solid shape drawn around (0, 0), about 92 units across.
 * Its cut-out in the board has exactly the same outline, so a piece fits
 * only its own place. Which place is correct comes from the Lean source
 * of each piece (page data "correct"), not from this file.
 */
const JigsawArt = (() => {
  const C = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}"/>`;

  function sunPath() {
    let d = "";
    for (let k = 0; k < 24; k++) {
      const rays = [48, 40, 45, 38, 46, 42, 49, 39, 44, 41, 47, 43];
      const r = k % 2 === 0 ? rays[k / 2] : 30;
      const a = (Math.PI * k) / 12 - Math.PI / 2;
      d += `${k ? "L" : "M"}${(r * Math.cos(a)).toFixed(1)} ${(r * Math.sin(a)).toFixed(1)}`;
    }
    return `<path d="${d}Z"/>`;
  }

  // WHY: shape is the outline (board cut-out and piece); detail is painted on the piece only.
  const SHAPES = {
    sunPiece: {
      color: "#f6b93b", peg: [0, 0], shape: sunPath(),
      detail: `<circle cx="0" cy="0" r="24" fill="#f9cc5f"/>`,
    },
    housePiece: {
      color: "#e07a5f", peg: [0, -20],
      shape: `<path d="M-38 -4 L0 -40 L16 -25 L16 -36 L26 -36 L26 -16 L38 -4 L30 -4 L30 40 L-30 40 L-30 -4 Z"/>`,
      detail: `<rect x="-30" y="-4" width="60" height="44" fill="#f2e2c4"/>
        <rect x="-8" y="14" width="16" height="26" rx="2" fill="#8c4a32"/>
        <rect x="-24" y="4" width="11" height="11" fill="#9fd3f0"/><rect x="13" y="4" width="11" height="11" fill="#9fd3f0"/>`,
    },
    dogPiece: {
      color: "#b07d4f", peg: [-8, 2],
      shape: `<path d="M-36 -4 L-46 -16 L-40 -20 L-30 -8 L16 -8 L18 -26 Q22 -38 34 -36 L46 -26 L46 -16 L34 -14 L32 12 L26 12 L26 40 L16 40 L16 14 L-20 14 L-20 40 L-30 40 L-30 12 Q-40 6 -36 -4 Z"/>`,
      detail: `<path d="M24 -33 L19 -16 L29 -22 Z" fill="#7a5233"/>
        <circle cx="36" cy="-27" r="2.6" fill="#2b1d12"/><circle cx="46" cy="-21" r="2.6" fill="#2b1d12"/>
        <rect x="15" y="-12" width="19" height="4" fill="#d6453d"/>`,
    },
    treePiece: {
      color: "#5a9a4f", peg: [0, -22],
      shape: `<path d="M-7 42 L-7 12 Q-40 14 -34 -10 Q-40 -30 -17 -33 Q-10 -52 10 -44 Q31 -43 29 -24 Q46 -10 32 5 Q24 17 7 12 L7 42 Z"/>`,
      detail: `<rect x="-7" y="10" width="14" height="32" fill="#8a5a3b"/>
        <circle cx="-14" cy="-2" r="4" fill="#e85d75"/><circle cx="15" cy="-10" r="4" fill="#e85d75"/><circle cx="4" cy="4" r="4" fill="#e85d75"/>`,
    },
    elephantPiece: {
      color: "#9aa5b1", peg: [-14, -12],
      shape: `<path d="M-44 -2 Q-46 -30 -14 -32 L20 -32 Q44 -34 46 -6 L50 20 L42 22 L38 4 L32 8 L32 38 L20 38 L20 14 L-14 14 L-14 38 L-26 38 L-26 12 Q-44 10 -44 -2 Z"/>`,
      detail: `<ellipse cx="14" cy="-12" rx="11" ry="15" fill="#b9c2cc" stroke="#7d8894" stroke-width="1.5"/>
        <circle cx="34" cy="-16" r="2.6" fill="#2b2f35"/>`,
    },
    tigerPiece: {
      color: "#f08a3c", peg: [0, -10],
      shape: C(0, 6, 30) + C(-24, -20, 14) + C(24, -20, 11),
      detail: `<circle cx="-24" cy="-20" r="5" fill="#f7c58c"/><circle cx="24" cy="-20" r="5" fill="#f7c58c"/>
        <ellipse cx="0" cy="20" rx="15" ry="10" fill="#fbe3c8"/>
        <circle cx="-11" cy="4" r="3.4" fill="#2b1d12"/><circle cx="11" cy="4" r="3.4" fill="#2b1d12"/>
        <path d="M-5 14 L5 14 L0 20 Z" fill="#2b1d12"/>
        <g stroke="#3b2a1a" stroke-width="3" stroke-linecap="round" fill="none">
          <path d="M-29 4 L-19 8M-29 14 L-19 14M29 4 L19 8M29 14 L19 14"/></g>`,
    },
    monkeyPiece: {
      color: "#8b5e3c", peg: [0, -14],
      shape: C(0, 0, 26) + C(-29, -5, 15) + C(29, -2, 11),
      detail: `<circle cx="-29" cy="-2" r="5.5" fill="#e9c9a3"/><circle cx="29" cy="-2" r="5.5" fill="#e9c9a3"/>
        <ellipse cx="0" cy="8" rx="17" ry="14" fill="#e9c9a3"/>
        <circle cx="-7" cy="2" r="3" fill="#2b1d12"/><circle cx="7" cy="2" r="3" fill="#2b1d12"/>
        <path d="M-7 13 Q0 19 7 13" stroke="#2b1d12" stroke-width="2" fill="none" stroke-linecap="round"/>`,
    },
    giraffePiece: {
      color: "#f2c14e", peg: [-14, 2],
      shape: `<path d="M-40 8 Q-40 -6 -24 -6 L8 -6 L14 -40 L18 -46 L22 -50 L24 -44 L34 -44 L44 -36 L40 -30 L28 -30 L22 -2 L22 14 L18 14 L18 42 L10 42 L10 16 L-22 16 L-22 42 L-30 42 L-30 16 Q-40 16 -40 8 Z"/>`,
      detail: `<g fill="#b4702c"><circle cx="-28" cy="4" r="4"/><circle cx="-2" cy="6" r="4.5"/><circle cx="12" cy="-2" r="3.5"/>
        <circle cx="16" cy="-20" r="3"/><circle cx="6" cy="9" r="3"/></g><circle cx="33" cy="-38" r="2.3" fill="#2b1d12"/>`,
    },
  };

  /** A piece: green outline (it can be clicked), solid color, painted detail, wooden peg. */
  function piece(id) {
    const s = SHAPES[id];
    return `<g class="piece-outline">${s.shape}</g>
<g fill="${s.color}">${s.shape}</g>${s.detail}
<circle class="peg" cx="${s.peg[0]}" cy="${s.peg[1]}" r="6"/>`;
  }

  /** The cut-out in the board: the same outline, sunk into the wood. */
  function recess(id) {
    const s = SHAPES[id];
    return `<g class="recess-outline">${s.shape}</g><g class="recess-fill">${s.shape}</g>`;
  }

  return { SHAPES, piece, recess };
})();
