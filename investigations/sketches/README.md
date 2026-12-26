# Sketches

Working sketches to review. They are not part of the published site.
Open a built page in a browser to try it.

| Sketch | Question | Built page |
| --- | --- | --- |
| HP4 | What do you mean by complete? | `what-do-you-mean-by-complete.html` |
| Proof | How can we be sure? | `how-can-we-be-sure.html` |

Each sketch has a `.source.html` file for the page and a `.js` file for its behavior.
They share `common.js` and `sketch.css`, and use the puzzle art, rules and styles in
`src/se_explore_jigsaw/web/` with Lean's decisions in
`data/four-piece-jigsaw/assemblies.json`.

After a change, build the pages again:

```shell
uv run python investigations/sketches/build_sketches.py
```
