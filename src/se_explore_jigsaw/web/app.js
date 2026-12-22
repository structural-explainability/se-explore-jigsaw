/* app.js: the Four Pieces page.
 *
 * One question, a choice of two wooden puzzles, one definition per puzzle,
 * one answer. Every True and False shown comes from Lean's decisions in the
 * page data.
 */
(() => {
  const data = JSON.parse(document.getElementById("explore-data").textContent);
  const { text, states, keys } = data;
  const L = JigsawLogic;
  const NS = "http://www.w3.org/2000/svg";

  // === Board geometry (SVG units) ===
  const CELLS = { 1: [95, 95], 2: [245, 95], 3: [95, 245], 4: [245, 245] };
  const OUT = { x: 350, y: 20, w: 250, h: 300 };
  const OUT_SPOTS = [[412, 112], [537, 112], [412, 245], [537, 245]];
  const IN_SCALE = 1.3, OUT_SCALE = 0.82;

  const state = { puzzle: data.puzzles[0], key: L.ALL_IN, answer: null };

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
  const lower = (s) => s.charAt(0).toLowerCase() + s.slice(1);

  // === Layout ===
  const app = document.getElementById("app");
  const header = el("header", {}, app);
  const topRow = el("div", { class: "top-row" }, header);
  const kicker = el("p", { class: "kicker" }, topRow);
  el("span", {}, kicker, text.page.kicker);
  el("span", {}, kicker, text.page.investigation);

  // === Light, dark or system, in the same order as the site's toggle ===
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
  const titleRow = el("div", { class: "title-row" }, header);
  el("h1", {}, titleRow, text.question.text);
  const chooser = el("label", { class: "chooser" }, titleRow);
  el("span", {}, chooser, text.choose.label);
  const select = el("select", {}, chooser);
  for (const p of data.puzzles) el("option", { value: p.id }, select, p.name);
  const used = el("p", { class: "definition-used" }, header);

  const layout = el("div", { class: "layout" }, app);
  const stage = el("section", { class: "stage" }, layout);
  const board = svg("svg", { viewBox: "0 0 620 340", class: "puzzle-svg", role: "group" }, stage);
  el("p", { class: "hint" }, stage, text.puzzle.hint);
  const defCard = el("section", { class: "definition card" }, layout);
  const answerCard = el("section", { class: "answer card" }, layout);
  el("p", { class: "prompt" }, answerCard, text.answer.prompt);
  const choices = el("div", { class: "choices" }, answerCard);
  const choiceButtons = [true, false].map((value) => {
    const b = el("button", { type: "button", class: "choice", "aria-pressed": "false" }, choices, L.word(text, value));
    b.addEventListener("click", () => { state.answer = value; render(); });
    return [value, b];
  });
  const result = el("p", { class: "result", "aria-live": "polite" }, answerCard);

  const tablePanel = el("details", { class: "panel", hidden: "" }, app);
  el("summary", {}, tablePanel, text.truth_table.title);
  const tableNote = el("p", { class: "note" }, tablePanel);
  const table = el("table", { class: "truth" }, el("div", { class: "table-wrap" }, tablePanel));
  el("p", { class: "note" }, tablePanel, text.truth_table.columns);

  // === Can a computer check our thinking? The reader opts in to Lean ===
  const leanPanel = el("details", { class: "panel lean" }, app);
  el("summary", {}, leanPanel, text.lean.intro_title);
  const intro = el("div", { class: "lean-intro" }, leanPanel);
  for (const paragraph of text.lean.intro) el("p", {}, intro, paragraph);
  el("p", { class: "learn-question" }, intro, text.lean.learn_question);
  const learnChoices = el("div", { class: "learn-choices" }, intro);
  const yes = el("button", { type: "button", class: "learn-yes", "aria-pressed": "false" }, learnChoices, text.lean.yes);
  const no = el("button", { type: "button", class: "learn-no", "aria-pressed": "false" }, learnChoices, text.lean.no);
  const learnNote = el("p", { class: "learn-note", "aria-live": "polite" }, intro);

  // WHY: The question comes first; the truth table and the Lean follow it.
  app.insertBefore(leanPanel, tablePanel);
  const steps = el("details", { class: "panel lean-steps", hidden: "" }, app);
  el("summary", {}, steps, text.lean.steps_title);
  function step(n) {
    const s = el("div", { class: "step" }, steps);
    el("p", { class: "step-number" }, s, text.lean[`step${n}`]);
    el("h2", {}, s, text.lean[`head${n}`]);
    return s;
  }
  const step1 = step(1);
  const propRows = el("div", { class: "props" }, step1);
  el("p", { class: "note" }, step1, text.lean.note1);
  const step2 = step(2);
  const andSource = el("pre", {}, step2);
  const andNote = el("p", { class: "note" }, step2);
  const step3 = step(3);
  el("pre", {}, step3, data.is_complete);
  const allNote = el("p", { class: "note" }, step3);
  el("p", { class: "note" }, step3, text.lean.same);
  const fileRow = el("p", { class: "file-row" }, steps);
  const fileLabel = el("span", {}, fileRow);
  const fileInfo = el("button", { type: "button", class: "info" }, fileRow, "i");
  fileInfo.addEventListener("click", () => openFile());

  // === The Lean file of the puzzle as it is now ===
  const dialog = el("dialog", { class: "lean-file" }, app);
  const dialogHead = el("div", { class: "dialog-head" }, dialog);
  const dialogTitle = el("h2", {}, dialogHead);
  const close = el("button", { type: "button", class: "close" }, dialogHead, text.definition.close);
  close.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (e) => { if (e.target === dialog) dialog.close(); });
  el("p", { class: "note" }, dialog, text.definition.file_note);
  const dialogPath = el("p", { class: "note mono" }, dialog);
  const dialogSource = el("pre", {}, dialog);
  function openFile() {
    dialogPath.textContent = state.puzzle.paths[state.key];
    dialogSource.textContent = state.puzzle.files[state.key];
    dialog.showModal();
  }

  // === Lean appears only after the reader says Yes ===
  let learn = null;
  function setLearn(value) {
    learn = value;
    defCard.classList.toggle("show-lean", learn === true);
    steps.hidden = learn !== true;
    tablePanel.hidden = learn !== true;
    yes.setAttribute("aria-pressed", String(learn === true));
    no.setAttribute("aria-pressed", String(learn === false));
    learnNote.textContent = learn === null ? "" : learn ? text.lean.yes_note : text.lean.no_note;
  }
  yes.addEventListener("click", () => setLearn(true));
  no.addEventListener("click", () => setLearn(false));

  // WHY: Where every True and False came from, tucked at the end of the
  //      Lean section for readers who want to check.
  const source = el("details", { class: "source" }, steps);
  el("summary", {}, source, text.source.label);
  el("p", {}, source, L.fill(text.source.decided, { count: data.source.count }));
  el("p", {}, source, L.fill(text.source.file, { file: data.source.file }));
  el("p", { class: "mono" }, source, L.fill(text.source.sha, { sha: data.source.sha256 }));

  // === One puzzle's board, definition and table ===
  let pieces = [], labels = [], recesses = [], lineValues = [], propValues = [], tableRows = {};

  function showPuzzle() {
    const puzzle = state.puzzle;
    const names = { puzzle: puzzle.name };
    used.textContent = L.fill(text.question.definition_used, names);
    board.setAttribute("aria-label", L.fill(text.puzzle.aria, names));
    tableNote.textContent = L.fill(text.truth_table.note, names);
    dialogTitle.textContent = L.fill(text.definition.file_title, names);
    fileLabel.textContent = L.fill(text.lean.file_link, names);
    fileInfo.setAttribute("aria-label", L.fill(text.definition.file, names));
    fileInfo.setAttribute("title", L.fill(text.definition.file, names));

    board.replaceChildren();
    svg("rect", { class: "board", x: 20, y: 20, width: 300, height: 300, rx: 18 }, board);
    svg("rect", { class: "out-area", x: OUT.x, y: OUT.y, width: OUT.w, height: OUT.h, rx: 12 }, board);
    const outLabel = svg("text", { class: "area-label", x: OUT.x + 14, y: OUT.y + 24 }, board);
    outLabel.textContent = text.puzzle.out;

    recesses = puzzle.pieces.map((piece, i) => {
      const [x, y] = CELLS[puzzle.correct[piece.id]];
      const g = svg("g", { class: "recess", role: "button",
        transform: `translate(${x} ${y}) scale(${IN_SCALE})`,
        "aria-label": L.fill(text.puzzle.slot_aria, { piece: lower(piece.english) }) }, board);
      g.innerHTML = JigsawArt.recess(piece.id);
      const act = () => { if (!L.isIn(state.key, i)) change(i); };
      g.addEventListener("click", act);
      g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); act(); } });
      return g;
    });
    pieces = puzzle.pieces.map((piece, i) => {
      const g = svg("g", { class: "piece", role: "button", tabindex: 0 }, board);
      g.innerHTML = JigsawArt.piece(piece.id);
      g.addEventListener("click", () => change(i));
      g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); change(i); } });
      return g;
    });
    labels = puzzle.pieces.map((piece) => {
      const g = svg("g", { class: "piece-label", "aria-hidden": "true" }, board);
      const w = 14 + 7.2 * piece.label.length;
      svg("rect", { x: -w / 2, y: -11, width: w, height: 22, rx: 11 }, g);
      const t = svg("text", { x: 0, y: 4.5, "text-anchor": "middle" }, g);
      t.textContent = piece.label;
      return g;
    });

    const d = puzzle.definition;
    defCard.replaceChildren();
    const heads = el("div", { class: "def-row def-columns" }, defCard);
    el("span", {}, heads, text.definition.english);
    const leanHead = el("span", { class: "lean-head" }, heads, text.definition.lean);
    const info = el("button", { type: "button", class: "info",
      "aria-label": L.fill(text.definition.file, names), title: L.fill(text.definition.file, names) }, leanHead, "i");
    info.addEventListener("click", () => openFile());
    defCard.classList.toggle("show-lean", learn === true);
    const head = el("div", { class: "def-row def-head" }, defCard);
    el("span", { class: "def-en" }, head, d.english_heading);
    el("code", { class: "def-lean" }, head, d.lean_heading);
    lineValues = d.lines.map((line) => {
      const row = el("div", { class: "def-row" }, defCard);
      el("span", { class: "def-en" }, row, line.english);
      el("code", { class: "def-lean indent" }, row, line.lean);
      return el("span", { class: "def-value" }, row);
    });

    andSource.textContent = [d.lean_heading, ...d.lines.map((line) => "  " + line.lean)].join("\n");
    propRows.replaceChildren();
    propValues = d.lines.map((line) => {
      const row = el("div", { class: "prop-row" }, propRows);
      el("span", {}, row, line.proposition + ".");
      el("code", {}, row, line.lean.replace(/ ∧$/, ""));
      return el("span", { class: "def-value" }, row);
    });

    table.replaceChildren();
    const headRow = el("tr", {}, el("thead", {}, table));
    for (const piece of puzzle.pieces) el("th", { scope: "col" }, headRow, piece.label);
    el("th", { scope: "col", class: "every" }, headRow, L.fill(text.truth_table.every, names));
    const tbody = el("tbody", {}, table);
    tableRows = {};
    for (const key of keys) {
      const row = L.decision(states, puzzle.id, key);
      const tr = el("tr", {}, tbody);
      for (const piece of puzzle.pieces) el("td", {}, tr).appendChild(valueChip(row.PieceIsInTheCorrectPosition[piece.id]));
      el("td", { class: "every" }, tr).appendChild(valueChip(row.Definition));
      tableRows[key] = tr;
    }
  }

  // === Behavior ===
  function change(i) {
    state.key = L.toggle(state.key, i);
    state.answer = null;
    render();
    pieces[i].focus({ preventScroll: true });
  }

  function render() {
    const puzzle = state.puzzle;
    const row = L.decision(states, puzzle.id, state.key);
    puzzle.pieces.forEach((piece, i) => {
      const inPlace = L.isIn(state.key, i);
      const [x, y] = inPlace ? CELLS[puzzle.correct[piece.id]] : OUT_SPOTS[i];
      const s = inPlace ? IN_SCALE : OUT_SCALE;
      pieces[i].style.transform = `translate(${x}px, ${y}px) scale(${s})`;
      pieces[i].classList.toggle("out", !inPlace);
      pieces[i].setAttribute("aria-label", L.fill(inPlace ? text.puzzle.piece_in : text.puzzle.piece_out, { piece: piece.english }));
      labels[i].style.transform = `translate(${x}px, ${y + (inPlace ? 66 : 46)}px)`;
      recesses[i].classList.toggle("empty", !inPlace);
      recesses[i].setAttribute("tabindex", inPlace ? -1 : 0);
      lineValues[i].replaceChildren(valueChip(row.PieceIsInTheCorrectPosition[piece.id]));
      propValues[i].replaceChildren(valueChip(row.PieceIsInTheCorrectPosition[piece.id]));
    });
    for (const [value, b] of choiceButtons) {
      b.classList.toggle("chosen", state.answer === value);
      b.setAttribute("aria-pressed", String(state.answer === value));
    }
    result.textContent = state.answer === null ? "" : L.compare(text, puzzle.definition, state.answer, row);
    for (const [key, tr] of Object.entries(tableRows)) {
      tr.classList.toggle("current", key === state.key);
      if (key === state.key) tr.setAttribute("aria-current", "true"); else tr.removeAttribute("aria-current");
    }
    const names = { puzzle: puzzle.name };
    andNote.replaceChildren(L.fill(text.lean.note2, names) + " ", valueChip(row.Definition));
    allNote.replaceChildren(L.fill(text.lean.note3, names) + " ", valueChip(row.IsComplete));
    history.replaceState(null, "", `#p=${puzzle.id}&s=${state.key}`);
  }

  select.addEventListener("change", () => {
    state.puzzle = data.puzzles.find((p) => p.id === select.value);
    state.key = L.ALL_IN;
    state.answer = null;
    showPuzzle();
    render();
  });

  const hash = new URLSearchParams(location.hash.slice(1));
  const chosen = data.puzzles.find((p) => p.id === hash.get("p"));
  if (chosen) state.puzzle = chosen;
  if (states[`${state.puzzle.id}/${hash.get("s")}`]) state.key = hash.get("s");
  select.value = state.puzzle.id;
  showPuzzle();
  render();
})();
