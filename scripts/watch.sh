#!/usr/bin/env bash
# Live preview: rebuild formshift_prototype.html whenever src/ or content/ changes. Usage: scripts/watch.sh
# Leave it running, keep the built file open in a browser (it has no server, just refresh), and use a #dev=... hook to land on the screen you are editing,
# e.g. file:///.../formshift_prototype.html#dev=fight:orc  (see src/dev.js). A lint error prints once and the previous build stays in place.
# Uses inotifywait if installed, otherwise a small node fs.watch loop (no dependencies).
cd "$(dirname "$0")/.." || exit 1
build() { node scripts/build.js --quiet && echo "[$(date +%H:%M:%S)] rebuilt" || echo "[$(date +%H:%M:%S)] build failed (see above); keeping the last good build"; }
build
if command -v inotifywait >/dev/null 2>&1; then
  while inotifywait -qq -r -e modify,create,delete,move src content scripts/build.js scripts/lint_content.js; do
    sleep 0.15   # let an editor finish writing, and fold a burst of events into one build
    build
  done
else
  echo "inotifywait not found, using node fs.watch"
  exec node -e '
    const fs = require("fs"), cp = require("child_process"); let t = null;
    const run = () => { const r = cp.spawnSync("node", ["scripts/build.js", "--quiet"], { stdio: "inherit" }); const s = new Date().toTimeString().slice(0, 8);
      console.log(r.status === 0 ? `[${s}] rebuilt` : `[${s}] build failed (see above); keeping the last good build`); };
    run();
    const hit = () => { clearTimeout(t); t = setTimeout(run, 150); };
    ["src", "content"].forEach(d => { try { fs.watch(d, { recursive: true }, hit); } catch (e) { console.error("recursive watch unsupported here: " + e.message); process.exit(1); } });
    ["scripts/build.js", "scripts/lint_content.js"].forEach(f => fs.watch(f, hit));
    console.log("watching src/ and content/ ...");
  '
fi
