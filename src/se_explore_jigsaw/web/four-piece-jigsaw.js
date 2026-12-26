/* four-piece-jigsaw.js: the Four-Piece Jigsaw Puzzle page, FJ1.
 *
 * Four interlocking pieces start outside the puzzle. The participant selects,
 * turns, places, moves and removes them, in any arrangement; no piece is ever
 * turned for them. Five judgments are shown for the board as it is, and the
 * participant chooses which definition of complete to use. Every True and
 * False comes from Lean's decisions in the page data.
 */
(() => {
  const data = JSON.parse(document.getElementById("explore-data").textContent);
  const { text } = data;
  const here = text.here;
  const L = JigsawLogic;
  const J = FourPieceLogic;
  const A = FourPieceArt;
  const NS = "http://www.w3.org/2000/svg";
  const NAMES = data.pieces.map((p) => here[p.id]);
  const WAYS = [here.upright, here.facing_right, here.upside_down, here.facing_left];
  const JUDGMENTS = ["AllPiecesPresent", "TouchingSidesFit", "OneJoinedGroup", "PictureMakesSense", "PictureIsUpright"];
  const DEFINITIONS = ["IsCompleteAnyWayUp", "IsCompleteAndUpright"];

  const state = { board: J.empty(), loose: [1, 3, 2, 1], selected: null, definition: DEFINITIONS[0], found: new Set() };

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
  function valueChip(value) {
    return el("span", { class: `value ${value ? "value-true" : "value-false"}` }, null, L.word(text, value));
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

  // === Puzzle and loose pieces ===
  const layout = el("div", { class: "fj-layout" }, app);
  const left = el("div", { class: "fj-column" }, layout);
  const stage = el("section", { class: "stage" }, left);
  // WHY: The shared picture lives in its own SVG, so redrawing the board or
  //      the ways found never removes it.
  const shared = svg("svg", { class: "art-defs", "aria-hidden": "true" }, stage);
  svg("defs", {}, shared).innerHTML = A.defs(data.pieces);
  const board = svg("svg", { viewBox: "0 0 640 372", class: "puzzle-svg fj-board", role: "group", "aria-label": here.board_aria }, stage);
  const actions = el("div", { class: "fj-actions" }, stage);
  button(actions, here.turn, () => withSelected(() => {
    if (J.placeOf(state.board, state.selected) < 0) state.loose[state.selected] = (state.loose[state.selected] + 1) % 4;
    else state.board = J.turnPiece(state.board, state.selected);
    render();
  }));
  button(actions, here.take_out, () => withSelected(() => {
    const place = J.placeOf(state.board, state.selected);
    if (place < 0) { say(here.already_out); return; }
    state.loose[state.selected] = state.board[place].turn;
    state.board = J.takeOut(state.board, state.selected);
    render();
  }));
  button(actions, here.turn_whole, () => {
    if (!state.board.some(Boolean)) { say(here.nothing_to_turn); return; }
    state.board = J.turnWhole(state.board);
    render();
  });
  button(actions, here.reset, () => {
    Object.assign(state, { board: J.empty(), loose: [1, 3, 2, 1], selected: null, found: new Set() });
    render();
  });
  button(actions, here.assemble, () => {
    state.board = data.pieces.reduce((b, p, id) => { b[p.home] = { id, turn: 0 }; return b; }, J.empty());
    state.selected = null;
    render();
  });
  const sayLine = el("p", { class: "fj-say", "aria-live": "polite" }, stage);
  function say(message) { sayLine.textContent = message; }
  function withSelected(action) {
    if (state.selected === null) say(here.select_first);
    else action();
  }

  // === Ways found ===
  const waysCard = el("section", { class: "card" }, left);
  const waysTitle = el("h2", {}, waysCard);
  const ways = el("div", { class: "fj-ways" }, waysCard);
  const waysNote = el("p", { class: "note", "aria-live": "polite" }, waysCard);

  // === Judgments, and the chosen definition ===
  const right = el("div", { class: "fj-column" }, layout);
  const judgeCard = el("section", { class: "card" }, right);
  el("h2", {}, judgeCard, here.judgments_title);
  const rows = JUDGMENTS.map((name) => {
    const row = el("div", { class: "fj-judgment" }, judgeCard);
    el("span", {}, row, here[name]);
    return { name, value: el("span", {}, row), why: el("span", { class: "why" }, row) };
  });
  const completeCard = el("section", { class: "card" }, right);
  el("h2", {}, completeCard, here.complete_title);
  el("p", { class: "note" }, completeCard, here.complete_note);
  const chooser = el("div", { class: "fj-actions" }, completeCard);
  const definitionButtons = DEFINITIONS.map((name) => [name, button(chooser, here[name], () => {
    state.definition = name;
    render();
  })]);
  const final = el("div", { class: "fj-judgment fj-final" }, completeCard);
  el("span", {}, final, here.is_complete);
  const finalValue = el("span", {}, final);
  const finalWhy = el("span", { class: "why", "aria-live": "polite" }, final);

  // === In Lean ===
  const lean = el("details", { class: "panel" }, app);
  el("summary", {}, lean, here.lean_title);
  el("p", { class: "note" }, lean, here.lean_note);
  const pair = el("div", { class: "pair" }, lean);
  for (const name of DEFINITIONS) el("pre", {}, pair, data.lean[name]);
  const source = el("details", { class: "source" }, app);
  el("summary", {}, source, text.source.label);
  el("p", {}, source, L.fill(here.decided, { count: data.source.count.toLocaleString("en-US") }));
  el("p", {}, source, L.fill(text.source.file, { file: data.source.file }));
  el("p", { class: "mono" }, source, L.fill(text.source.sha, { sha: data.source.sha256 }));

  // === The board ===
  const CELL = 145, EDGE = 41, SCALE = CELL / 100;
  const TRAY = [[430, 105], [560, 105], [430, 275], [560, 275]];
  // WHY: The loose pieces wait in a mixed order, not where they belong.
  const TRAY_SPOT = [3, 0, 1, 2];
  const center = (place) => [EDGE + CELL * ((place % 2) + 0.5), EDGE + CELL * (Math.floor(place / 2) + 0.5)];

  function act(node, name, action) {
    node.dataset.name = name;
    node.setAttribute("tabindex", "0");
    node.setAttribute("role", "button");
    node.addEventListener("click", action);
    node.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); action(); }
    });
  }

  function placeSelected(place) {
    withSelected(() => {
      const from = J.placeOf(state.board, state.selected);
      const turn = from < 0 ? state.loose[state.selected] : state.board[from].turn;
      state.board = J.put(state.board, state.selected, turn, place);
      render();
    });
  }

  function drawBoard() {
    const focused = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.name : null;
    board.replaceChildren();
    state.board.forEach((p, place) => {
      const [x, y] = center(place);
      const g = svg("g", p ? {} : { class: state.selected === null ? "" : "fj-open",
        "aria-label": L.fill(here.place_aria, { row: Math.floor(place / 2) + 1, column: (place % 2) + 1 }) }, board);
      svg("rect", { class: "fj-place", x: x - CELL / 2, y: y - CELL / 2, width: CELL, height: CELL }, g);
      if (!p) act(g, `place${place}`, () => placeSelected(place));
    });
    const order = data.pieces.map((_, id) => id).sort((a, b) => (a === state.selected) - (b === state.selected));
    for (const id of order) {
      const place = J.placeOf(state.board, id);
      const turn = place < 0 ? state.loose[id] : state.board[place].turn;
      const [x, y] = place < 0 ? TRAY[TRAY_SPOT[id]] : center(place);
      const selected = state.selected === id;
      const g = svg("g", { class: `fj-piece${selected ? " selected" : ""}`, "aria-pressed": String(selected),
        "aria-label": L.fill(place < 0 ? here.loose_aria : here.piece_aria, { piece: NAMES[id], way: WAYS[turn].toLowerCase(),
          row: Math.floor(place / 2) + 1, column: (place % 2) + 1 }),
        transform: `translate(${x} ${y}) rotate(${turn * 90}) scale(${place < 0 ? 0.98 : SCALE})` }, board);
      g.innerHTML = A.piece(data.pieces[id], id);
      act(g, `piece${id}`, () => { state.selected = selected ? null : id; render(); });
    }
    if (focused) {
      const again = board.querySelector(`[data-name="${focused}"]`);
      if (again) again.focus();
      // WHY: A filled place is no longer a button; keep the keyboard on the piece put there.
      else if (state.selected !== null && focused.startsWith("place")) board.querySelector(`[data-name="piece${state.selected}"]`).focus();
    }
  }

  // === Render ===
  function render() {
    const row = J.decision(data, state.board);
    const placed = state.board.filter(Boolean);
    const out = 4 - placed.length;
    drawBoard();

    const why = {
      AllPiecesPresent: out ? L.fill(here.still_out, { n: out }) : here.none_out,
      TouchingSidesFit: placed.length < 2 || !touching() ? here.nothing_touches : row.TouchingSidesFit ? here.all_fit : here.some_do_not_fit,
      OneJoinedGroup: here.joined_means,
      PictureMakesSense: here.sense_means,
      PictureIsUpright: row.PictureMakesSense ? L.fill(here.picture_way, { way: WAYS[placed[0].turn].toLowerCase() }) : here.no_picture,
    };
    for (const r of rows) {
      // WHY: On an empty board there is nothing to judge except that the pieces are out.
      const waiting = !placed.length && r.name !== "AllPiecesPresent";
      r.value.replaceChildren(waiting ? el("span", { class: "waiting" }, null, here.not_yet) : valueChip(row[r.name]));
      r.why.textContent = waiting ? "" : why[r.name];
    }

    const complete = row[state.definition];
    for (const [name, b] of definitionButtons) b.setAttribute("aria-pressed", String(name === state.definition));
    finalValue.replaceChildren(valueChip(complete));
    finalWhy.textContent = complete ? here[`${state.definition}_true`]
      : row.IsCompleteAnyWayUp ? here.only_upright
      : placed.length ? L.fill(here.because, { judgments: JUDGMENTS
        .filter((name) => !row[name] && (name !== "PictureIsUpright" || state.definition === "IsCompleteAndUpright"))
        .map((name) => `“${here[name]}”`).join(", ") })
      : here.nothing_placed;

    if (row.IsCompleteAnyWayUp) state.found.add(placed[0].turn);
    waysTitle.textContent = L.fill(here.ways_found, { n: state.found.size });
    ways.replaceChildren(...WAYS.map((name, turn) => {
      const found = state.found.has(turn);
      const figure = el("figure", {});
      const picture = svg("svg", { viewBox: "0 0 200 200", role: "img", "aria-label": found ? name : here.not_found }, figure);
      if (found) svg("use", { href: "#fj-scene" }, svg("g", { transform: `rotate(${turn * 90} 100 100)` }, picture));
      el("figcaption", {}, figure, found ? name : "?");
      return figure;
    }));
    waysNote.textContent = state.found.size === 4 ? here.all_ways : here.more_ways;
    say(state.selected === null ? "" : L.fill(here.selected, { piece: NAMES[state.selected] }));
  }

  function touching() {
    const filled = state.board.map(Boolean);
    return [[0, 1], [2, 3], [0, 2], [1, 3]].some(([a, b]) => filled[a] && filled[b]);
  }

  render();
})();
