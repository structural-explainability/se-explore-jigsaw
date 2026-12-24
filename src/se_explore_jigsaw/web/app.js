/* app.js: the Four-Piece Board Puzzle pages, FP1 to FP7.
 *
 * Every page has the same puzzle, definition and answer. Each later page adds
 * one idea below them: FP2 the names, FP3 the propositions, FP4 the definition in Lean, FP5
 * the repeated part, FP6 one definition for all puzzles, FP7 at least one
 * piece out. Every True and
 * False shown comes from Lean's decisions in the page data.
 */
(() => {
  const data = JSON.parse(document.getElementById("explore-data").textContent);
  const { text, states, keys, level } = data;
  const here = text.here;
  const L = JigsawLogic;
  const NS = "http://www.w3.org/2000/svg";

  // === Board geometry (SVG units) ===
  const CELLS = { 1: [95, 95], 2: [245, 95], 3: [95, 245], 4: [245, 245] };
  const OUT = { x: 350, y: 20, w: 250, h: 300 };
  const OUT_SPOTS = [[538, 228], [411, 242], [534, 106], [416, 118]];
  const OUT_ANGLES = [-23, 17, 26, -16];
  const IN_SCALE = 1.3, OUT_SCALE = 0.82;

  const state = { puzzle: data.puzzles[0], key: L.ALL_IN, answer: null, joined: false };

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
  const names = () => ({ puzzle: state.puzzle.name, value: state.puzzle.value });
  const linkTo = (page) => `${data.nav.files[page]}#p=${state.puzzle.id}&s=${state.key}`;
  // WHY: Lean's answer to this page's question.
  const answerOf = (row) => (level === 7 ? row.AtLeastOnePieceIsOut : row.Definition);

  // === Header ===
  const app = document.getElementById("app");
  const header = el("header", {}, app);
  const topRow = el("div", { class: "top-row" }, header);
  const kicker = el("p", { class: "kicker" }, topRow);
  const home = el("span", {}, kicker);
  el("a", { href: "./index.html" }, home, text.page.home);
  el("span", {}, kicker, text.page.kicker);
  el("span", {}, kicker, text.page.investigation);
  el("span", {}, kicker, L.fill(text.nav.part, { n: level }));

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

  addReferenceLinks(el, header, text.page);

  const titleRow = el("div", { class: "title-row" }, header);
  el("h1", {}, titleRow, here.title);
  const chooser = el("label", { class: "chooser" }, titleRow);
  el("span", {}, chooser, text.choose.label);
  const select = el("select", {}, chooser);
  for (const p of data.puzzles) el("option", { value: p.id }, select, p.name);
  const used = el("p", { class: "definition-used" }, header);
  if (here.lead) el("p", { class: "lead" }, header, here.lead);

  // === Puzzle, definition and answer ===
  const layout = el("div", { class: "layout" }, app);
  const stage = el("section", { class: "stage" }, layout);
  const board = svg("svg", { viewBox: "0 0 620 340", class: "puzzle-svg", role: "group" }, stage);
  el("p", { class: "hint" }, stage, text.puzzle.hint);
  const defCard = el("section", { class: "definition card" }, layout);
  const answerCard = el("section", { class: "answer card" }, layout);
  el("p", { class: "prompt" }, answerCard, here.prompt || text.answer.prompt);
  const choices = el("div", { class: "choices" }, answerCard);
  const choiceButtons = [true, false].map((value) => {
    const b = el("button", { type: "button", class: "choice", "aria-pressed": "false" }, choices, L.word(text, value));
    b.addEventListener("click", () => { state.answer = value; render(); });
    return [value, b];
  });
  const result = el("p", { class: "result", "aria-live": "polite" }, answerCard);

  // === Steps below the activity (FP2 to FP7) ===
  const lesson = level >= 2 ? el("section", { class: "panel lesson" }, app) : null;
  function step(n) {
    const s = el("div", { class: "step" }, lesson);
    el("p", { class: "step-number" }, s, here[`step${n}`]);
    el("h2", {}, s, here[`head${n}`]);
    return s;
  }
  const live = {}; // nodes whose content follows the puzzle as it is now

  if (level === 1) {
    // === FP1: Can a computer check our thinking? Yes opens FP2 ===
    const intro = el("details", { class: "panel lean" }, app);
    el("summary", {}, intro, here.intro_title);
    const body = el("div", { class: "lean-intro" }, intro);
    for (const paragraph of here.intro) el("p", {}, body, paragraph);
    el("p", { class: "learn-question" }, body, here.learn_question);
    const row = el("div", { class: "learn-choices" }, body);
    live.yes = el("a", { class: "learn-yes" }, row, here.yes);
    const no = el("button", { type: "button", class: "learn-no", "aria-pressed": "false" }, row, here.no);
    const note = el("p", { class: "learn-note", "aria-live": "polite" }, body);
    no.addEventListener("click", () => { no.setAttribute("aria-pressed", "true"); note.textContent = here.no_note; });
  }

  if (level === 2) {
    const s1 = step(1);
    el("p", { class: "note" }, s1, here.note1);
    live.names = el("div", { class: "props" }, s1);
    live.nameNote = el("p", { class: "note" }, s1);
  }

  if (level === 3) {
    const s1 = step(1);
    el("p", { class: "note" }, s1, here.note1);
    live.props = el("div", { class: "props" }, s1);
    el("p", { class: "note" }, s1, here.note1b);
  }

  if (level === 4) {
    const s2 = step(1);
    const join = el("button", { type: "button", class: "join" }, s2, here.join);
    live.andSource = el("pre", { hidden: "" }, s2);

    live.defNote = el("p", { class: "note", hidden: "" }, s2, here.def_note);

    // Optional Lean-to-English reading guide.
    live.guide = el("details", { class: "lean-guide", hidden: "" }, s2);
    el("summary", {}, live.guide, here.read_title);
    live.parts = el("dl", {}, live.guide);

    live.andNote = el("p", { class: "note", hidden: "" }, s2);
    join.addEventListener("click", () => { state.joined = true; join.hidden = true; render(); });
  }

  if (level === 5) {
    const s1 = step(1);
    const pair = el("div", { class: "pair" }, s1);
    for (const p of data.puzzles) {
      const pre = el("pre", {}, pair);
      pre.appendChild(document.createTextNode(p.definition.lean_heading + "\n"));
      p.definition.lines.forEach((line) => {
        const [, piece, rest] = line.lean.match(/^IsInTheCorrectPosition (\w+)(.*)$/);
        pre.appendChild(document.createTextNode("  "));
        el("span", { class: "hl" }, pre, "IsInTheCorrectPosition");
        pre.appendChild(document.createTextNode(" "));
        el("span", { class: "blank" }, pre, piece);
        pre.appendChild(document.createTextNode(rest + "\n"));
      });
    }
    el("p", { class: "note" }, s1, here.note1);
  }

  if (level === 6) {
    const s2 = step(1);
    el("pre", {}, s2, data.is_complete);

    // Optional Lean-to-English reading guide.
    const guide = el("details", { class: "lean-guide" }, s2);
    el("summary", {}, guide, here.read_title);
    const parts = el("dl", {}, guide);

    for (const [token, reading] of here.read_parts) {
      const pair = el("div", {}, parts);
      el("code", {}, el("dt", {}, pair), token);
      el("dd", {}, pair, reading);
    }

    el("p", { class: "note" }, s2, here.note2);
    live.values = el("p", { class: "note values" }, s2);
    el("p", { class: "note" }, s2, here.same);
  }

  if (level === 7) {
    const s1 = step(1);
    el("pre", {}, s1, data.at_least_one);
    live.someNote = el("p", { class: "note" }, s1);
    const s2 = step(2);
    el("p", { class: "reasoning" }, s2, here.one);
    el("p", { class: "reasoning" }, s2, here.another);
    live.iff = el("pre", {}, s2);
    live.iffNote = el("p", { class: "note" }, s2);
    live.ways = el("div", { class: "props" }, s2);
  }

  // === Truth table and Lean file (FP4 to FP7), source (FP3 to FP7) ===
  let tablePanel, tableNote, table, dialog, dialogTitle, dialogPath, dialogSource, fileLabel, fileInfo;
  if (level >= 4) {
    tablePanel = el("details", { class: "panel" }, app);
    el("summary", {}, tablePanel, text.truth_table.title);
    tableNote = el("p", { class: "note" }, tablePanel);
    table = el("table", { class: "truth" }, el("div", { class: "table-wrap" }, tablePanel));
    el("p", { class: "note" }, tablePanel, text.truth_table.columns);

    const fileRow = el("p", { class: "file-row" }, lesson);
    fileLabel = el("span", {}, fileRow);
    fileInfo = el("button", { type: "button", class: "info" }, fileRow, "i");
    fileInfo.addEventListener("click", () => openFile());

    dialog = el("dialog", { class: "lean-file" }, app);
    const dialogHead = el("div", { class: "dialog-head" }, dialog);
    dialogTitle = el("h2", {}, dialogHead);
    const close = el("button", { type: "button", class: "close" }, dialogHead, text.lean_file.close);
    close.addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", (e) => { if (e.target === dialog) dialog.close(); });
    el("p", { class: "note" }, dialog, text.lean_file.file_note);
    dialogPath = el("p", { class: "note mono" }, dialog);
    dialogSource = el("pre", {}, dialog);

  }
  if (level >= 3) {
    // WHY: Where every True and False came from, for readers who want to check.
    const source = el("details", { class: "source" }, lesson);
    el("summary", {}, source, text.source.label);
    el("p", {}, source, L.fill(text.source.decided, { count: data.source.count }));
    el("p", {}, source, L.fill(text.source.file, { file: data.source.file }));
    el("p", { class: "mono" }, source, L.fill(text.source.sha, { sha: data.source.sha256 }));
  }
  function openFile() {
    dialogPath.textContent = state.puzzle.paths[state.key];
    dialogSource.textContent = state.puzzle.files[state.key];
    dialog.showModal();
  }

  // === Back and next (FP2 to FP7) ===
  const navLinks = [];
  if (level >= 2) {
    const nav = el("nav", { class: "series" }, app);
    for (const [dir, page] of [["back", data.nav.back], ["next", data.nav.next]]) {
      if (!page) { el("span", {}, nav); continue; }
      const label = page === "hp1" ? text.nav.next_investigation
        : L.fill(text.nav[dir], { title: data.nav.titles[page], n: level + 1 });
      const a = el("a", { class: `series-${dir}` }, nav, label);
      navLinks.push([a, page]);
    }
  }

  // === One puzzle's board, definition and table ===
  let pieces = [], labels = [], recesses = [], lineValues = [], propValues = [], tableRows = {};

  function showPuzzle() {
    const puzzle = state.puzzle;
    used.textContent = L.fill(here.definition_used || text.question.definition_used, names());
    board.setAttribute("aria-label", L.fill(text.puzzle.aria, names()));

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

    // The definition: English always; Lean beside it once it has been met.
    const d = puzzle.definition;
    defCard.replaceChildren();
    const heads = el("div", { class: "def-row def-columns" }, defCard);
    el("span", {}, heads, text.definition.english);
    if (level >= 4) {
      const leanHead = el("span", { class: "lean-head" }, heads, text.definition.lean);
      const info = el("button", { type: "button", class: "info",
        "aria-label": L.fill(text.lean_file.file, names()), title: L.fill(text.lean_file.file, names()) }, leanHead, "i");
      info.addEventListener("click", () => openFile());
    }
    const head = el("div", { class: "def-row def-head" }, defCard);
    el("span", { class: "def-en" }, head, d.english_heading);
    if (level >= 4) el("code", { class: "def-lean" }, head, d.lean_heading);
    lineValues = d.lines.map((line) => {
      const row = el("div", { class: "def-row" }, defCard);
      const quoted = L.fill(text.answer.quote, {
        sentence: line.proposition,
      });
      const english = el("span", { class: "def-en" }, row, quoted);

      // WHY: The connective joins propositions and belongs outside the quotes.
      const prefix = line.proposition + " ";
      if (line.english.startsWith(prefix)) {
        el("strong", {}, english, "\u00a0" + line.english.slice(prefix.length));
      }

      if (level >= 4) {
        const lean = el("code", { class: "def-lean indent" }, row,
          line.lean.replace(/ ∧$/, ""));
        if (line.lean.endsWith(" ∧")) {
          el("strong", {}, lean, " ∧");
        }
      }
      return el("span", { class: "def-value" }, row);
    });

    if (live.names) {
      live.names.replaceChildren();
      for (const named of puzzle.names) {
        const row = el("div", { class: "prop-row" }, live.names);
        el("span", {}, row, L.fill(here.reading, named));
        el("code", {}, row, named.lean);
      }
      live.nameNote.textContent = L.fill(here.note2, puzzle.names[0]);
    }
    if (live.props) {
      live.props.replaceChildren();
      propValues = d.lines.map((line) => {
        const row = el("div", { class: "prop-row" }, live.props);
        el("span", {}, row, L.fill(text.answer.quote, {
          sentence: line.proposition,
        }));
        el("code", {}, row, line.lean.replace(/ ∧$/, ""));
        return el("span", { class: "def-value" }, row);
      });
    }
    if (live.andSource) {
      live.andSource.textContent = [d.lean_heading, ...d.lines.map((line) => "  " + line.lean)].join("\n");

      // WHY: Read the actual Lean heading for the selected puzzle.
      live.parts.replaceChildren();
      const tokens = [...d.lean_heading.split(/\s+/), "∧"];

      tokens.forEach((token, i) => {
        const pair = el("div", {}, live.parts);
        el("code", {}, el("dt", {}, pair), token);
        el("dd", {}, pair, L.fill(here.read_parts[i], { name: d.name }));
      });
    }
    if (live.iff) live.iff.textContent = `IsComplete ${puzzle.value} ↔ ¬ AtLeastOnePieceIsOut ${puzzle.value}`;

    if (level >= 4) {
      tableNote.textContent = L.fill(text.truth_table.note, names());
      dialogTitle.textContent = L.fill(text.lean_file.file_title, names());
      fileLabel.textContent = L.fill(text.lean_file.file_link, names());
      fileInfo.setAttribute("aria-label", L.fill(text.lean_file.file, names()));
      fileInfo.setAttribute("title", L.fill(text.lean_file.file, names()));
      const columns = [[L.fill(text.truth_table.every, names()), (row) => row.Definition]];
      if (level === 6) columns.push([L.fill(here.all, names()), (row) => row.IsComplete]);
      if (level === 7) {
        columns.push([here.some_out, (row) => row.AtLeastOnePieceIsOut]);
        columns.push([here.none_out_column, (row) => row.NotAtLeastOnePieceIsOut]);
      }
      table.replaceChildren();
      const headRow = el("tr", {}, el("thead", {}, table));
      for (const piece of puzzle.pieces) el("th", { scope: "col" }, headRow, piece.label);
      for (const [label] of columns) el("th", { scope: "col", class: "every" }, headRow, label);
      const tbody = el("tbody", {}, table);
      tableRows = {};
      for (const key of keys) {
        const row = L.decision(states, puzzle.id, key);
        const tr = el("tr", {}, tbody);
        for (const piece of puzzle.pieces) el("td", {}, tr).appendChild(valueChip(row.IsInTheCorrectPosition[piece.id]));
        for (const [, get] of columns) el("td", { class: "every" }, tr).appendChild(valueChip(get(row)));
        tableRows[key] = tr;
      }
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
      const angle = inPlace ? 0 : OUT_ANGLES[i];
      pieces[i].style.transform = `translate(${x}px, ${y}px) rotate(${angle}deg) scale(${s})`;
      pieces[i].classList.toggle("out", !inPlace);
      pieces[i].setAttribute("aria-label", L.fill(inPlace ? text.puzzle.piece_in : text.puzzle.piece_out, { piece: piece.english }));
      labels[i].style.transform = `translate(${x}px, ${y + (inPlace ? 66 : 46)}px)`;
      recesses[i].classList.toggle("empty", !inPlace);
      recesses[i].setAttribute("tabindex", inPlace ? -1 : 0);
      const atom = row.IsInTheCorrectPosition[piece.id];
      lineValues[i].replaceChildren(valueChip(atom));
      if (propValues[i]) propValues[i].replaceChildren(valueChip(atom));
    });
    for (const [value, b] of choiceButtons) {
      b.classList.toggle("chosen", state.answer === value);
      b.setAttribute("aria-pressed", String(state.answer === value));
    }
    result.textContent = state.answer === null ? ""
      : L.compare(text, puzzle.definition, state.answer, row, answerOf(row));
    for (const [key, tr] of Object.entries(tableRows)) {
      tr.classList.toggle("current", key === state.key);
      if (key === state.key) tr.setAttribute("aria-current", "true"); else tr.removeAttribute("aria-current");
    }
    // WHY: Lean sits beside the English from FP5 on, and on FP4 once joined.
    defCard.classList.toggle("show-lean", level >= 5 || state.joined);
    if (live.andSource) {
      live.andSource.hidden = !state.joined;
      live.defNote.hidden = !state.joined;
      live.guide.hidden = !state.joined;
      live.andNote.hidden = !state.joined;
      live.andNote.replaceChildren(L.fill(here.note2, names()) + " ", valueChip(row.Definition));
    }
    if (live.values) {
      live.values.replaceChildren(L.fill(here.values, names()) + " ",
        el("code", {}, null, puzzle.definition.name), " ", valueChip(row.Definition), "  ",
        el("code", {}, null, `IsComplete ${puzzle.value}`), " ", valueChip(row.IsComplete));
    }
    if (live.someNote) live.someNote.replaceChildren(L.fill(here.note1, names()) + " ", valueChip(row.AtLeastOnePieceIsOut));
    if (live.iffNote) {
      live.iffNote.textContent = L.fill(here.note2, names());
      // WHY: Both sides of the ↔, each with Lean's own decision, so the
      //      agreement is visible whether or not the puzzle is complete.
      live.ways.replaceChildren(...[
        [here.every_in, `IsComplete ${puzzle.value}`, row.IsComplete],
        [here.none_out, `¬ AtLeastOnePieceIsOut ${puzzle.value}`, row.NotAtLeastOnePieceIsOut],
      ].map(([english, lean, value]) => {
        const r = el("div", { class: "prop-row" });
        el("span", {}, r, english);
        el("code", {}, r, lean);
        el("span", { class: "def-value" }, r).appendChild(valueChip(value));
        return r;
      }));
    }
    if (live.yes) live.yes.setAttribute("href", linkTo(data.nav.next));
    for (const [a, page] of navLinks) a.setAttribute("href", linkTo(page));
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
  // Older links used the puzzle ID without its final "Puzzle".
  const requested = hash.get("p");
  const chosen = data.puzzles.find((p) => p.id === requested || p.id === requested + "Puzzle");
  if (chosen) state.puzzle = chosen;
  if (states[`${state.puzzle.id}/${hash.get("s")}`]) state.key = hash.get("s");
  select.value = state.puzzle.id;
  showPuzzle();
  render();
})();
