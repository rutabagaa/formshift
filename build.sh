#!/bin/sh
# Assembles src/ into the single-file deliverable.
cd "$(dirname "$0")/src" && cat head.html data1.js data2.js data3.js data4.js engine1.js engine2.js ui.js tail.html > ../formshift_prototype.html && echo "built $(wc -l < ../formshift_prototype.html) lines"
