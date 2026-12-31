# How the tutorial video was made

These are the makers of `process/tutorial/`, kept so that the video can be made again. They are not part of the site.

1. `voice.py` speaks the lines of `script.json`. `plan.cjs` sets when every line, page and hint comes and writes `edit.json`.
2. `cards.py`, `steps.py`, `path.py` and `join.py` build and render the walk over the eight stones in Blender. They use the river of `tools/scenes` and the animals of `tools/class`.
3. `pics.py` and `palm.py` render the pictures of the practice tasks. `export.py` writes the otter of the 3D practice, `otter.bin`.
4. `cap.cjs` and `cap3.cjs` record the real pages with an invented learner. They need the small Chrome kit of `tools/scenes/browser.cjs`.
5. `comp.html`, `comp.mjs` and `comp.cjs` put the pages on the screens, with the pointer, the water rings and the words.
6. `audio.py` makes the music and the sounds. `mkvtt.cjs` writes the captions in two languages. `enc.sh` makes the two video files.
