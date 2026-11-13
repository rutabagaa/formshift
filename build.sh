#!/bin/sh
# Assembles src/ + content/ into the single-file deliverable (with a content lint). See content/README.md and README.md.
exec node "$(dirname "$0")/scripts/build.js" "$@"
