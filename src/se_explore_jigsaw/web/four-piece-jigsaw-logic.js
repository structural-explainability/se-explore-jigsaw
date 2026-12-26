/* four-piece-jigsaw-logic.js: where the pieces are. No DOM, no decisions.
 *
 * The board is four places (A1, A2, B1, B2), each null or { id, turn }: the
 * piece's number and its quarter turns clockwise. Every True and False comes
 * from Lean's exported decisions, looked up by the board's key.
 */
/* jigsaw-logic:begin */
const FourPieceLogic = (() => {
  const LETTERS = "shdt";
  // WHY: A quarter turn of the whole puzzle takes A1 to A2, A2 to B2, B1 to A1, B2 to B1.
  const TURNED_PLACE = [1, 3, 0, 2];

  const empty = () => [null, null, null, null];
  const keyOf = (board) => board.map((p) => (p ? LETTERS[p.id] + p.turn : "--")).join("");
  const placeOf = (board, id) => board.findIndex((p) => p && p.id === id);

  /** Lean's decisions for a board, by name. Throws if Lean did not decide it. */
  function decision(data, board) {
    const bits = data.assemblies[keyOf(board)];
    if (!bits) throw new Error(`Lean did not decide ${keyOf(board)}`);
    return Object.fromEntries(data.fields.map((name, i) => [name, bits[i] === "1"]));
  }

  /** Put a piece in an empty place, moving it if it is already on the board. */
  function put(board, id, turn, place) {
    if (board[place]) return board;
    const next = board.map((p) => (p && p.id === id ? null : p));
    next[place] = { id, turn };
    return next;
  }

  function turnPiece(board, id) {
    return board.map((p) => (p && p.id === id ? { id, turn: (p.turn + 1) % 4 } : p));
  }

  function takeOut(board, id) {
    return board.map((p) => (p && p.id === id ? null : p));
  }

  function turnWhole(board) {
    const next = empty();
    board.forEach((p, i) => { if (p) next[TURNED_PLACE[i]] = { id: p.id, turn: (p.turn + 1) % 4 }; });
    return next;
  }

  return { empty, keyOf, placeOf, decision, put, turnPiece, takeOut, turnWhole };
})();
/* jigsaw-logic:end */
