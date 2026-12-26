/* behind-the-mask.js: the Behind the Mask page, FJ2.
 *
 * A mask covers some of the four places. The participant moves it, says what
 * they can tell, and then sees what Z3 found. Every answer comes from Z3's
 * answers in the page data, looked up by the puzzle and the covered places.
 *
 * REQ: Show what is behind the mask only after the participant lifts it.
 * REQ: Show an arrangement that Z3 found as a possibility, never as what is there.
 */
(() => {
  const data = JSON.parse(document.getElementById("explore-data").textContent);
  const { text } = data;
  const here = text.here;
  const L = JigsawLogic;
  const A = FourPieceArt;
  const NS = "http://www.w3.org/2000/svg";
  const LETTERS = "shdt";
  const START = "0001";
  const CHOICES = ["complete", "incomplete", "open"];
  const state = { puzzle: "1", mask: START, choice: null };

  // === Small helpers ===
  function el(tag, attrs = {}, parent, content) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
    if (content !== undefined) node.textContent = content;
    if (parent) parent.appendChild(node);
    return node;
  }
  function svg(tag, attrs = {}, parent) {
    const node = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
    if (parent) parent.appendChild(node);
    return node;
  }
  function button(parent, label, action) {
    const b = el("button", { type: "button" }, parent, label);
    b.addEventListener("click", action);
    return b;
  }

  // === Header ===
  const app = document.getElementById("app");
  const header = el("header", {}, app);
  const topRow = el("div", { class: "top-row" }, header);
  const kicker = el("p", { class: "kicker" }, topRow);
  el("a", { href: "./index.html" }, el("span", {}, kicker), text.page.home);
  el("span", {}, kicker, text.page.kicker);
  el("span", {}, kicker, here.investigation);
  const ORDER = ["system", "light", "dark"];
  const ICON = { system: "◐", light: "☀", dark: "☾" };
  const themeButton = el("button", { type: "button", class: "theme-toggle" }, topRow);
  function showTheme() {
    const t = window.JigsawTheme.get();
    themeButton.textContent = `${ICON[t]} ${text.theme.label}: ${text.theme[t]}`;
    themeButton.setAttribute("aria-label", L.fill(text.theme.aria, { theme: text.theme[t] }));
  }
  themeButton.addEventListener("click", () => {
    const t = window.JigsawTheme.get();
    window.JigsawTheme.set(ORDER[(ORDER.indexOf(t) + 1) % ORDER.length]);
  });
  document.addEventListener("jigsaw-theme", showTheme);
  showTheme();
  addReferenceLinks(el, header, text.page);
  el("h1", {}, header, here.title);
  el("p", { class: "definition-used" }, header, here.start);

  // === Puzzle and mask ===
  const layout = el("div", { class: "fj-layout" }, app);
  const left = el("div", { class: "fj-column" }, layout);
  const stage = el("section", { class: "stage" }, left);
  const shared = svg("svg", { class: "art-defs", "aria-hidden": "true" }, stage);
  svg("defs", {}, shared).innerHTML = A.defs(data.pieces);
  const chooser = el("div", { class: "fj-actions" }, stage);
  const puzzleButtons = Object.keys(data.puzzles).map((name) => [name,
    button(chooser, L.fill(here.puzzle, { n: name }), () => change({ puzzle: name, mask: START }))]);
  const board = svg("svg", { viewBox: "0 0 330 330", class: "puzzle-svg bm-board", role: "group", "aria-label": here.board_aria }, stage);
  el("p", { class: "note" }, stage, here.tap);
  const masks = el("div", { class: "fj-actions" }, stage);
  button(masks, here.lift, () => change({ mask: "0000" }));
  button(masks, here.cover, () => change({ mask: "1111" }));

  // === The question, and what Z3 found ===
  const right = el("div", { class: "fj-column" }, layout);
  const ask = el("section", { class: "card" }, right);
  el("h2", {}, ask, here.question);
  el("p", { class: "note" }, ask, here.definition);
  const choices = el("div", { class: "fj-actions" }, ask);
  const choiceButtons = CHOICES.map((name) => [name, button(choices, here[name], () => { state.choice = name; render(); })]);
  const found = el("section", { class: "card", "aria-live": "polite" }, right);

  const python = el("details", { class: "panel" }, app);
  el("summary", {}, python, here.python_title);
  el("p", { class: "note" }, python, here.python_note);
  const pair = el("div", { class: "pair" }, python);
  el("pre", {}, pair, data.python.TwoQuestions);
  el("pre", {}, pair, data.python.AskZ3);
  const source = el("details", { class: "source" }, app);
  el("summary", {}, source, text.source.label);
  el("p", {}, source, L.fill(here.decided, { solver: data.source.decided_by }));
  el("p", {}, source, L.fill(text.source.file, { file: data.source.file }));
  el("p", { class: "mono" }, source, L.fill(text.source.sha, { sha: data.source.sha256 }));

  function change(next) {
    Object.assign(state, next, { choice: null });
    render();
  }

  // === Drawing ===
  const CELL = 145, EDGE = 20;
  const corner = (place) => [EDGE + CELL * (place % 2), EDGE + CELL * Math.floor(place / 2)];
  const placed = (key, place) => {
    const id = LETTERS.indexOf(key[2 * place]);
    return id < 0 ? null : { id, turn: Number(key[2 * place + 1]) };
  };

  function drawPlace(parent, place) {
    const [x, y] = corner(place);
    svg("rect", { class: "fj-place", x, y, width: CELL, height: CELL }, parent);
  }
  function drawPiece(parent, key, place) {
    const p = placed(key, place);
    if (!p) return;
    const [x, y] = corner(place);
    svg("g", { transform: `translate(${x + CELL / 2} ${y + CELL / 2}) rotate(${p.turn * 90}) scale(${CELL / 100})` }, parent)
      .innerHTML = A.piece(data.pieces[p.id], p.id);
  }
  function drawCover(parent, place) {
    const [x, y] = corner(place);
    const g = svg("g", { transform: `translate(${x} ${y})` }, parent);
    // WHY: The cover reaches past its place, so no tab beside it gives anything away.
    const outer = 19;
    const west = place % 2 ? 26 : outer, east = place % 2 ? outer : 26;
    const north = place > 1 ? 28 : outer, south = place > 1 ? outer : 28;
    svg("rect", { x: -west, y: -north, width: CELL + west + east, height: CELL + north + south, rx: 6 }, g);
    svg("path", { d: "M20 66Q44 44 72.5 60Q101 44 125 66Q124 96 100 96Q82 96 72.5 82Q63 96 45 96Q21 96 20 66Z" }, g);
    for (const cx of [48, 97]) svg("circle", { cx, cy: 74, r: 7.5 }, g);
  }

  function covered(place) { return state.mask[place] === "1"; }
  function toggle(place) {
    change({ mask: [...state.mask].map((bit, i) => (i === place ? String(1 - bit) : bit)).join("") });
  }

  function describe(place) {
    const where = { row: Math.floor(place / 2) + 1, column: (place % 2) + 1 };
    if (covered(place)) return L.fill(here.covered_aria, where);
    const p = placed(data.puzzles[state.puzzle], place);
    if (!p) return L.fill(here.empty_aria, where);
    return L.fill(here.piece_aria, { ...where, piece: text.names[data.pieces[p.id].id], way: here[`way${p.turn}`] });
  }

  function drawBoard() {
    const active = document.activeElement;
    const focused = active && active.dataset ? active.dataset.place : undefined;
    board.replaceChildren();
    const key = data.puzzles[state.puzzle];
    const places = [0, 1, 2, 3];
    places.forEach((place) => drawPlace(board, place));
    // WHY: Nothing about a covered place is drawn, so the page source of the picture gives nothing away.
    places.filter((place) => !covered(place)).forEach((place) => drawPiece(board, key, place));
    const order = [...places].sort((a, b) => covered(a) - covered(b));
    for (const place of order) {
      const g = svg("g", { class: covered(place) ? "bm-cover" : "bm-open", role: "button", tabindex: "0", "aria-label": describe(place), "data-place": String(place) }, board);
      const [x, y] = corner(place);
      if (covered(place)) drawCover(g, place);
      else svg("rect", { class: "hit", x, y, width: CELL, height: CELL }, g);
      g.addEventListener("click", () => toggle(place));
      g.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(place); }
      });
    }
    if (focused !== undefined) board.querySelector(`[data-place="${focused}"]`).focus();
  }

  // === What Z3 found ===
  function possibility(question, example) {
    const box = el("div", { class: "bm-found" }, found);
    const words = el("div", {}, box);
    el("h3", {}, words, question);
    el("p", { class: "answer" }, words, example ? here.yes : here.no);
    const seen = state.mask === "0000";
    el("p", { class: "note" }, words, example ? (seen ? here.what_you_see : here.one_possibility) : seen ? here.none_seen : here.none_found);
    if (!example) return;
    const picture = svg("svg", { viewBox: "0 0 330 330", role: "img", "aria-label": seen ? here.what_you_see : here.one_possibility }, box);
    for (const place of [0, 1, 2, 3]) drawPlace(picture, place);
    for (const place of [0, 1, 2, 3]) drawPiece(picture, example, place);
    for (const place of [0, 1, 2, 3]) {
      const [x, y] = corner(place);
      if (covered(place)) svg("rect", { class: "possible", x: x + 4, y: y + 4, width: CELL - 8, height: CELL - 8 }, picture);
    }
  }

  function showFound() {
    found.replaceChildren();
    el("h2", {}, found, here.found_title);
    if (!state.choice) { el("p", { class: "note" }, found, here.waiting); return; }
    const answer = data.answers[`${state.puzzle}/${state.mask}`];
    if (!answer) throw new Error("Z3 was not asked about this view");
    el("p", {}, found, L.fill(here.you_said, { choice: here[state.choice] }));
    possibility(here.could_complete, answer.complete);
    possibility(here.could_incomplete, answer.incomplete);
    const verdict = answer.complete ? (answer.incomplete ? "open" : "complete") : "incomplete";
    el("p", { class: "bm-conclusion" }, found, here[`so_${verdict}`]);
    const hidden = state.mask !== "0000";
    el("p", { class: "note" }, found, verdict === "open" ? here.why_open : hidden ? here.why_settled : here.why_seen);
    if (hidden) el("p", { class: "note" }, found, L.fill(answer.arrangements === 1 ? here.arrangement : here.arrangements, { n: answer.arrangements.toLocaleString("en-US") }));
  }

  function render() {
    for (const [name, b] of puzzleButtons) b.setAttribute("aria-pressed", String(name === state.puzzle));
    for (const [name, b] of choiceButtons) b.setAttribute("aria-pressed", String(name === state.choice));
    drawBoard();
    showFound();
  }

  render();
})();
