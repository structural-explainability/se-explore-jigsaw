/* hundred.js: the Hundred Pieces page, HP1.
 *
 * One 100-piece puzzle in a few hand-picked situations, chosen from a list;
 * no free piece moving. The participant answers Yes, No or It depends, then
 * predicts True or False under two named definitions that differ only in the
 * collection of pieces they reason about. Every True and False, and where
 * every piece is, comes from Lean's decisions in the page data.
 */
(() => {
  const data = JSON.parse(document.getElementById("explore-data").textContent);
  const { text } = data;
  const here = text.here;
  const L = JigsawLogic;
  const A = HundredArt;
  const NS = "http://www.w3.org/2000/svg";
  // WHY: Piece fields as exported by Lean (data piece_fields).
  const ROW = 0, COL = 1, STATE = 2, IN_PLACE = 3, AVAILABLE = 4;
  const DEFS = [
    { id: "original", decision: "IsCompleteUsingOriginalPieces", count: "originalPieces",
      member: () => true, lean: "IsCompleteUsingOriginalPieces", token: "originalPieces" },
    { id: "available", decision: "IsCompleteUsingAvailablePieces", count: "availablePieces",
      member: (p) => p[AVAILABLE], lean: "IsCompleteUsingAvailablePieces", token: "availablePieces" },
  ];

  const state = { situation: data.situations[0], opening: null, predictions: {}, show: null };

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

  // === Header ===
  const app = document.getElementById("app");
  const header = el("header", {}, app);
  const topRow = el("div", { class: "top-row" }, header);
  const kicker = el("p", { class: "kicker" }, topRow);
  const home = el("span", {}, kicker);
  el("a", { href: "./index.html" }, home, text.page.home);
  el("span", {}, kicker, text.page.kicker);
  el("span", {}, kicker, here.investigation);
  el("span", {}, kicker, here.part);
  const ORDER = ["system", "light", "dark"];
  const ICON = { system: "◐", light: "☀", dark: "☾" };
  const themeButton = el("button", { type: "button", class: "theme-toggle" }, topRow);
  function showTheme() {
    const t = window.JigsawTheme ? window.JigsawTheme.get() : "system";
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

  const titleRow = el("div", { class: "title-row" }, header);
  el("h1", {}, titleRow, here.title);
  const chooser = el("label", { class: "chooser" }, titleRow);
  el("span", {}, chooser, here.situation);
  const select = el("select", {}, chooser);
  for (const s of data.situations) el("option", { value: s.id }, select, s.name);
  const story = el("p", { class: "definition-used story" }, header);

  // === Board and opening answer ===
  const layout = el("div", { class: "hp-layout" }, app);
  const stage = el("section", { class: "stage" }, layout);
  const board = svg("svg", { viewBox: "0 0 860 640", class: "puzzle-svg hp-board", role: "img",
    "aria-label": here.board_aria }, stage);
  el("p", { class: "hint" }, stage, here.hint);

  // WHY: The definitions sit beside the board, which stays in view, so the
  //      collection each one reasons about can be seen on the same board.
  const side = el("div", { class: "hp-side" }, layout);
  const answerCard = el("section", { class: "answer card" }, side);
  el("p", { class: "prompt" }, answerCard, here.prompt);
  const choices = el("div", { class: "choices" }, answerCard);
  const openingButtons = ["yes", "no", "depends"].map((id) => {
    const b = el("button", { type: "button", class: "choice", "aria-pressed": "false" }, choices, here[id]);
    b.addEventListener("click", () => { state.opening = id; render(); });
    return [id, b];
  });
  const openingNote = el("p", { class: "result", "aria-live": "polite" }, answerCard);

  // === Two definitions, each with a prediction ===
  const defsPanel = el("section", { class: "hp-defs", hidden: "" }, side);
  el("p", { class: "lead" }, defsPanel, here.then);
  el("h2", {}, defsPanel, here.definitions_title);
  const defGrid = el("div", { class: "hp-def-grid" }, defsPanel);
  const cards = DEFS.map((d) => {
    const card = el("div", { class: "card hp-def" }, defGrid);
    el("h3", {}, card, here[`${d.id}_name`]);
    el("p", { class: "hp-english" }, card, here[`${d.id}_english`]);
    const row = el("div", { class: "hp-count-row" }, card);
    const count = el("span", { class: "hp-count" }, row);
    const show = el("button", { type: "button", class: "show", "aria-pressed": "false" }, row, here.show);
    show.addEventListener("click", () => { state.show = state.show === d.id ? null : d.id; render(); });
    el("p", { class: "prompt small" }, card, here.predict);
    const buttons = el("div", { class: "choices" }, card);
    const predictButtons = [true, false].map((value) => {
      const b = el("button", { type: "button", class: "choice", "aria-pressed": "false" }, buttons, L.word(text, value));
      b.addEventListener("click", () => { state.predictions[d.id] = value; render(); });
      return [value, b];
    });
    const result = el("p", { class: "result", "aria-live": "polite" }, card);
    return { d, card, count, show, predictButtons, result };
  });
  el("p", { class: "note same-board" }, defsPanel, here.same_board);

  // === In Lean ===
  const lean = el("section", { class: "panel lesson", hidden: "" }, app);
  el("h2", { class: "lesson-title" }, lean, here.lean_title);
  function step(n) {
    const s = el("div", { class: "step" }, lean);
    el("p", { class: "step-number" }, s, here[`step${n}`]);
    el("h2", {}, s, here[`head${n}`]);
    return s;
  }
  const s1 = step(1);
  const pair = el("div", { class: "pair" }, s1);
  for (const d of DEFS) {
    const pre = el("pre", {}, pair);
    const [before, after] = data.lean[d.lean].split(d.token);
    pre.append(before);
    el("span", { class: "hl" }, pre, d.token);
    pre.append(after);
  }
  el("p", { class: "note" }, s1, here.note1);
  const s2 = step(2);
  el("pre", {}, s2, data.lean.availablePieces);
  el("p", { class: "note" }, s2, here.note2);
  const fileRow = el("p", { class: "file-row" }, lean);
  const fileLabel = el("span", {}, fileRow);
  const fileInfo = el("button", { type: "button", class: "info" }, fileRow, "i");
  fileInfo.addEventListener("click", () => openFile());
  const source = el("details", { class: "source" }, lean);
  el("summary", {}, source, text.source.label);
  el("p", {}, source, L.fill(here.decided, { count: data.source.count }));
  el("p", {}, source, L.fill(text.source.file, { file: data.source.file }));
  el("p", { class: "mono" }, source, L.fill(text.source.sha, { sha: data.source.sha256 }));

  // === Situations table ===
  const tablePanel = el("details", { class: "panel", hidden: "" }, app);
  el("summary", {}, tablePanel, here.situations_title);
  el("p", { class: "note" }, tablePanel, here.situations_note);
  const table = el("table", { class: "truth" }, el("div", { class: "table-wrap" }, tablePanel));
  const headRow = el("tr", {}, el("thead", {}, table));
  for (const k of ["situation", "in_place", "on_table", "lost_column", "original_column", "available_column"])
    el("th", { scope: "col" }, headRow, here[k]);
  const tbody = el("tbody", {}, table);
  const tableRows = {};
  for (const s of data.situations) {
    const tr = el("tr", {}, tbody);
    const count = (st) => s.pieces.filter((p) => p[STATE] === st).length;
    el("td", { class: "left" }, tr, s.name);
    el("td", {}, tr, String(s.pieces.filter((p) => p[IN_PLACE]).length));
    el("td", {}, tr, String(count("onTheTable")));
    el("td", {}, tr, String(count("lost")));
    el("td", { class: "every" }, tr).appendChild(valueChip(s.IsCompleteUsingOriginalPieces));
    el("td", {}, tr).appendChild(valueChip(s.IsCompleteUsingAvailablePieces));
    tableRows[s.id] = tr;
  }

  // === Nav ===
  const nav = el("nav", { class: "series" }, app);
  el("a", { class: "series-back", href: data.nav.back }, nav, L.fill(text.back, { title: data.nav.back_title }));

  // === Lean file of the situation ===
  const dialog = el("dialog", { class: "lean-file" }, app);
  const dialogHead = el("div", { class: "dialog-head" }, dialog);
  const dialogTitle = el("h2", {}, dialogHead);
  const close = el("button", { type: "button", class: "close" }, dialogHead, text.lean_file.close);
  close.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (e) => { if (e.target === dialog) dialog.close(); });
  el("p", { class: "note" }, dialog, text.lean_file.file_note);
  const dialogPath = el("p", { class: "note mono" }, dialog);
  const dialogSource = el("pre", {}, dialog);
  function openFile() {
    dialogPath.textContent = state.situation.path;
    dialogSource.textContent = state.situation.file;
    dialog.showModal();
  }

  // === The board, drawn from Lean's piece decisions ===
  const TABLE = { x: 650, y: 20, w: 190, h: 290 };
  const LOST = { x: 650, y: 330, w: 190, h: 290 };
  function drawBoard() {
    const s = state.situation;
    board.replaceChildren();
    const defs = svg("defs", {}, board);
    svg("g", { id: "hp-scene" }, defs).innerHTML = A.scene();
    for (const p of s.pieces) {
      svg("path", { d: A.outline(p[ROW], p[COL]) }, svg("clipPath", { id: `hp-c-${p[ROW]}-${p[COL]}` }, defs));
    }
    const area = (box, label) => {
      svg("rect", { class: "out-area", x: box.x, y: box.y, width: box.w, height: box.h, rx: 12 }, board);
      svg("text", { class: "area-label", x: box.x + 14, y: box.y + 24 }, board).textContent = label;
    };
    area(TABLE, here.table);
    area(LOST, here.lost);

    const wood = svg("g", { transform: "translate(20 20)" }, board);
    svg("rect", { class: "board", x: -6, y: -6, width: A.BOARD + 12, height: A.BOARD + 12, rx: 10 }, wood);
    for (const p of s.pieces) svg("path", { class: "hp-slot", d: A.outline(p[ROW], p[COL]) }, wood);

    const highlight = [];
    const pieceAt = (p, parent, transform) => {
      const g = svg("g", transform ? { transform } : {}, parent);
      svg("use", { href: "#hp-scene", "clip-path": `url(#hp-c-${p[ROW]}-${p[COL]})` }, g);
      svg("path", { class: "hp-edge", d: A.outline(p[ROW], p[COL]) }, g);
      return g;
    };
    // Center of a piece's own cell, for moving it into a side area.
    const center = (p) => [(p[COL] - 0.5) * A.S, (p[ROW] - 0.5) * A.S];
    const tablePieces = s.pieces.filter((p) => p[STATE] === "onTheTable");
    const lostPieces = s.pieces.filter((p) => p[STATE] === "lost");
    for (const p of s.pieces) {
      if (p[IN_PLACE]) highlight.push([p, pieceAt(p, wood), "translate(0 0)"]);
    }
    const spot = (box, i) => [box.x + box.w / 2, box.y + 110 + i * 90];
    tablePieces.forEach((p, i) => {
      const [cx, cy] = center(p), [x, y] = spot(TABLE, i);
      const t = `translate(${x - cx} ${y - cy})`;
      highlight.push([p, pieceAt(p, board, t), t]);
    });
    lostPieces.forEach((p, i) => {
      const [cx, cy] = center(p), [x, y] = spot(LOST, i);
      const t = `translate(${x - cx} ${y - cy})`;
      // WHY: We know this piece is lost, so it is drawn as an outline only.
      const g = svg("g", { transform: t, class: "hp-lost" }, board);
      svg("path", { d: A.outline(p[ROW], p[COL]) }, g);
      highlight.push([p, g, t]);
      const note = svg("text", { class: "hp-note", x: LOST.x + LOST.w / 2, y: y + 62, "text-anchor": "middle" }, board);
      note.textContent = here.lost_note;
    });
    if (!tablePieces.length) svg("text", { class: "hp-note", x: TABLE.x + TABLE.w / 2, y: TABLE.y + 150, "text-anchor": "middle" }, board).textContent = here.none;
    if (!lostPieces.length) svg("text", { class: "hp-note", x: LOST.x + LOST.w / 2, y: LOST.y + 150, "text-anchor": "middle" }, board).textContent = here.none;

    // The collection a definition reasons about, outlined on top.
    const d = DEFS.find((x) => x.id === state.show);
    if (d) {
      const layer = svg("g", { class: "hp-highlight" }, board);
      for (const [p, , t] of highlight) {
        if (!d.member(p)) continue;
        const inBoard = p[IN_PLACE];
        svg("path", { d: A.outline(p[ROW], p[COL]), transform: inBoard ? "translate(20 20)" : t }, layer);
      }
      for (const [p, g] of highlight) g.classList.toggle("hp-dim", !d.member(p));
    }
  }

  // === Why Lean decides as it does, in words, from Lean's piece decisions ===
  function reason(d, s) {
    const members = s.pieces.filter(d.member);
    const out = members.filter((p) => !p[IN_PLACE]);
    const collection = here[`${d.id}_word`];
    if (out.length === 0) return L.fill(here.reason_all, { n: s[d.count], collection });
    return out.map((p) => L.fill(here.reason_one, {
      row: p[ROW], column: p[COL], collection, where: here[`where_${p[STATE]}`],
    })).join("; ");
  }

  // === Behavior ===
  function render() {
    const s = state.situation;
    story.textContent = s.story;
    drawBoard();
    for (const [id, b] of openingButtons) {
      b.classList.toggle("chosen", state.opening === id);
      b.setAttribute("aria-pressed", String(state.opening === id));
    }
    openingNote.textContent = state.opening ? here[`${state.opening}_note`] : "";
    const opened = state.opening !== null;
    defsPanel.hidden = !opened;
    lean.hidden = !opened;
    tablePanel.hidden = !opened;
    for (const c of cards) {
      const { d } = c;
      c.count.textContent = L.fill(here[`${d.id}_count`], { n: s[d.count] });
      const showing = state.show === d.id;
      c.show.textContent = showing ? here.shown : here.show;
      c.show.setAttribute("aria-pressed", String(showing));
      c.card.classList.toggle("showing", showing);
      const prediction = state.predictions[d.id];
      for (const [value, b] of c.predictButtons) {
        b.classList.toggle("chosen", prediction === value);
        b.setAttribute("aria-pressed", String(prediction === value));
      }
      const value = s[d.decision];
      c.result.textContent = prediction === undefined ? ""
        : L.fill(prediction === value ? here.agree : here.differ, {
          prediction: L.word(text, prediction), value: L.word(text, value), reason: reason(d, s),
        });
    }
    fileLabel.textContent = here.file_link;
    dialogTitle.textContent = L.fill(here.file_title, { situation: s.name });
    fileInfo.setAttribute("aria-label", here.file);
    fileInfo.setAttribute("title", here.file);
    for (const [id, tr] of Object.entries(tableRows)) {
      tr.classList.toggle("current", id === s.id);
      if (id === s.id) tr.setAttribute("aria-current", "true"); else tr.removeAttribute("aria-current");
    }
    history.replaceState(null, "", `#s=${s.id}`);
  }

  select.addEventListener("change", () => {
    state.situation = data.situations.find((s) => s.id === select.value);
    state.predictions = {};
    render();
  });

  const hash = new URLSearchParams(location.hash.slice(1));
  const chosen = data.situations.find((s) => s.id === hash.get("s"));
  if (chosen) state.situation = chosen;
  select.value = state.situation.id;
  render();
})();
