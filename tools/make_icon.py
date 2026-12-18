#!/usr/bin/env python3
"""Generate the extension icons (pure stdlib, supersampled)."""
import math
import struct
import zlib
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "extension" / "icons"


def lerp(a, b, t):
    return a + (b - a) * t


def gradient(t):
    stops = [
        (0.0, (243, 219, 151)),
        (0.52, (210, 169, 79)),
        (1.0, (142, 108, 40)),
    ]
    t = max(0.0, min(1.0, t))
    for i in range(len(stops) - 1):
        t0, c0 = stops[i]
        t1, c1 = stops[i + 1]
        if t <= t1:
            k = (t - t0) / (t1 - t0)
            return tuple(lerp(c0[j], c1[j], k) for j in range(3))
    return stops[-1][1]


def sd_round_rect(px, py, cx, cy, hw, hh, r):
    dx = abs(px - cx) - (hw - r)
    dy = abs(py - cy) - (hh - r)
    outside = math.hypot(max(dx, 0.0), max(dy, 0.0))
    inside = min(max(dx, dy), 0.0)
    return outside + inside - r


def dist_seg(px, py, ax, ay, bx, by):
    vx, vy = bx - ax, by - ay
    wx, wy = px - ax, py - ay
    L2 = vx * vx + vy * vy
    t = 0.0 if L2 == 0 else max(0.0, min(1.0, (wx * vx + wy * vy) / L2))
    return math.hypot(px - (ax + vx * t), py - (ay + vy * t))


W_POINTS = [(0.215, 0.30), (0.352, 0.715), (0.5, 0.40), (0.648, 0.715), (0.785, 0.30)]
W_STROKE = 0.088


def render(size):
    S = 4
    N = size * S
    acc = [[[0.0, 0.0, 0.0, 0.0] for _ in range(size)] for _ in range(size)]

    margin = 8.0 / 128.0 * N
    hw = N / 2.0 - margin
    cx = cy = N / 2.0
    radius = 28.0 / 128.0 * N
    border = 2.0 / 128.0 * N
    stroke_px = W_STROKE * N
    pts = [(x * N, y * N) for x, y in W_POINTS]

    for py in range(N):
        for px in range(N):
            x = px + 0.5
            y = py + 0.5
            sd = sd_round_rect(x, y, cx, cy, hw, hw, radius)
            if sd > 0:
                continue
            # diagonal gradient
            t = (x + y) / (2.0 * N)
            r, g, b = gradient(t)
            # subtle bottom-right shading
            shade = max(0.0, (t - 0.55)) * 0.22
            r *= 1 - shade
            g *= 1 - shade
            b *= 1 - shade
            # inner highlight ring
            if sd > -border:
                a = 0.34 * (1.0 - abs(sd + border / 2.0) / (border / 2.0)) ** 0.6
                r = lerp(r, 255, a)
                g = lerp(g, 255, a)
                b = lerp(b, 255, a)
            # W stroke
            dw = min(dist_seg(x, y, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]) for i in range(len(pts) - 1))
            if dw <= stroke_px / 2.0:
                # slight anti-alias at supersample level
                aa = min(1.0, (stroke_px / 2.0 - dw) / (0.75 * S) + 0.35)
                r = lerp(r, 23, aa)
                g = lerp(g, 18, aa)
                b = lerp(b, 10, aa)
            # accumulate premultiplied
            cell = acc[py // S][px // S]
            cell[0] += r
            cell[1] += g
            cell[2] += b
            cell[3] += 255.0

    rows = []
    n2 = S * S
    for j in range(size):
        row = bytearray([0])
        for i in range(size):
            R, G, B, A = acc[j][i]
            a = A / n2
            if A > 0:
                row += bytes((int(round(R / n2)), int(round(G / n2)), int(round(B / n2)), int(round(a))))
            else:
                row += bytes((0, 0, 0, 0))
        rows.append(bytes(row))
    return rows


def write_png(path, size, rows):
    def chunk(tag, data):
        c = struct.pack(">I", len(data)) + tag + data
        return c + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)

    raw = b"".join(rows)
    png = b"\x89PNG\r\n\x1a\n"
    png += chunk(b"IHDR", struct.pack(">IIBBBBB", size, size, 8, 6, 0, 0, 0))
    png += chunk(b"IDAT", zlib.compress(raw, 9))
    png += chunk(b"IEND", b"")
    path.write_bytes(png)


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    for size in (128, 48, 16):
        write_png(OUT / f"icon{size}.png", size, render(size))
        print("wrote", OUT / f"icon{size}.png")

    # Store listing logo (Edge recommends 300x300, minimum 128x128)
    store_dir = ROOT / "store" / "assets"
    store_dir.mkdir(parents=True, exist_ok=True)
    write_png(store_dir / "logo-300.png", 300, render(300))
    print("wrote", store_dir / "logo-300.png")


if __name__ == "__main__":
    main()
