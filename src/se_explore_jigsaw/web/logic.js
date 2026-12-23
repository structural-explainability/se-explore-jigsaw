/* logic.js: Four-Piece Board Puzzle state and wording. No DOM, no decisions.
 *
 * A puzzle state is a puzzle and a key of four characters, one per piece
 * in order: 1 in the correct position, 0 out of place. Every True and False
 * comes from Lean's exported decisions; this file only looks them up and
 * puts them into words. The tests run this exact code in Node.
 */
/* logic:begin */
const JigsawLogic = (() => {
  const ALL_IN = "1111";

  function isIn(key, index) {
    return key[index] === "1";
  }

  /** The state after taking a piece out, or putting it back. */
  function toggle(key, index) {
    return key.slice(0, index) + (key[index] === "1" ? "0" : "1") + key.slice(index + 1);
  }

  /** Lean's decisions for a state. Throws if Lean did not decide it. */
  function decision(states, puzzle, key) {
    const row = states[`${puzzle}/${key}`];
    if (!row) throw new Error(`Lean did not decide ${puzzle} state ${key}`);
    return row;
  }

  function fill(template, values) {
    return template.replace(/\{(\w+)\}/g, (all, k) => (k in values ? values[k] : all));
  }

  function word(text, value) {
    return value ? text.answer.true : text.answer.false;
  }

  /** Why the definition answers as it does, from Lean's decisions. */
  function reason(text, definition, row) {
    const falses = definition.lines
      .filter((line) => !row.PieceIsInTheCorrectPosition[line.piece])
      .map((line) => fill(text.answer.quote, { sentence: line.proposition }));
    if (falses.length === 0) return text.answer.all_true;
    const list = falses.length === 1 ? falses[0]
      : falses.slice(0, -1).join(", ") + text.answer.list_and + falses[falses.length - 1];
    return fill(falses.length === 1 ? text.answer.one_false : text.answer.many_false, { sentences: list });
  }

  /** The participant's answer beside the definition's answer.
   *  value is Lean's answer to the page's question; it defaults to the
   *  puzzle's definition of complete. */
  function compare(text, definition, answer, row, value = row.Definition) {
    return fill(answer === value ? text.answer.agree : text.answer.differ, {
      answer: word(text, answer),
      definition: word(text, value),
      reason: reason(text, definition, row),
    });
  }

  return { ALL_IN, isIn, toggle, decision, fill, word, reason, compare };
})();
/* logic:end */
if (typeof module !== "undefined") module.exports = JigsawLogic;
