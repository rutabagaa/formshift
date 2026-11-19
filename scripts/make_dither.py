#!/usr/bin/env python3
"""PC-98 style ordered-dither bands for src/theme_pc98.css (tiny PNGs, printed as CSS variables).
Edit the colours below and rerun:  python3 scripts/make_dither.py  then paste the output into src/theme_pc98.css."""
import zlib, struct, base64
BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]
def hx(c): return tuple(int(c[i:i + 2], 16) for i in (1, 3, 5))
def png(w, h, px):
    raw = b"".join(b"\0" + bytes(sum((px[y][x] for x in range(w)), ())) for y in range(h))
    ch = lambda t, d: struct.pack(">I", len(d)) + t + d + struct.pack(">I", zlib.crc32(t + d) & 0xffffffff)
    return b"\x89PNG\r\n\x1a\n" + ch(b"IHDR", struct.pack(">IIBBBBB", w, h, 8, 2, 0, 0, 0)) + ch(b"IDAT", zlib.compress(raw, 9)) + ch(b"IEND", b"")
def band(top, bot, rows, scale=2, w=4):
    """rows logical rows fading top->bottom with a 4x4 Bayer matrix; each logical pixel is scale x scale."""
    a, b = hx(top), hx(bot); px = []
    for y in range(rows):
        t = y / (rows - 1); line = []
        for x in range(w):
            line.append(b if t * 16 > BAYER[y % 4][x % 4] + 0.5 else a)
        for _ in range(scale): px.append([c for c in line for _ in range(scale)])
    return png(w * scale, rows * scale, px)
BANDS = {   # name: (top colour, bottom colour, logical rows)
    "dusk": ("#24123a", "#7a2e1c", 16),    # title bar: dusk violet into ember
    "gold": ("#6e5222", "#2c1a2e", 12),    # panel title bars: tarnished gold into night
    "fade": ("#2a1840", "#170d24", 24),    # panel tops: a faint fade into the ground
    "ember": ("#170d24", "#4a1c22", 8),    # main frame header strip
}
for k, (t, b, r) in BANDS.items():
    print(f'  --pc-band-{k}: url(data:image/png;base64,{base64.b64encode(band(t, b, r)).decode()});')
