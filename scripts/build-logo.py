"""Build the Amihan logo files as SVG: the emblem (the A of wind strokes over a sun, an island and the sea) and the
AMIHAN wordmark in Cinzel outlines. Run from the project root with the two font files beside it:

    python scripts/build-logo.py <dir with cinzel-500.ttf> public/assets/brand

Emblem coordinates are in the 840 x 640 space of the brand image's enlarged crop, traced by eye."""
import sys
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

FONTS, OUT = Path(sys.argv[1]), Path(sys.argv[2])
OUT.mkdir(parents=True, exist_ok=True)

GOLD = ('#d8b878', '#b38c4f', '#8f6b34')   # light, mid, deep: the brushed gold of the board
GREEN = '#1e3a2b'
CREAM = '#f3eee5'

# ---------------------------------------------------------------- the emblem (viewBox 60 40 680 590)
EMBLEM = {
    # the A: a thin left leg rising to the apex, a wider right leg falling to the sun
    'leg_l': 'M64 554 C166 434 294 232 398 42 C405 36 416 38 420 46 C324 240 204 446 100 554 Z',
    'leg_r': 'M400 48 C406 36 424 34 432 44 L542 334 C528 344 506 348 488 344 Z',
    # three wind sweeps, the crossbar: each a crescent from the left leg out to a fine tip
    'wind_1': 'M318 300 C410 262 520 196 604 92 C613 86 618 94 612 101 C548 206 440 284 336 326 Z',
    'wind_2': 'M302 350 C420 306 556 250 650 142 C659 136 664 144 657 151 C580 266 440 330 318 380 Z',
    'wind_3': 'M266 388 C368 290 518 246 622 288 C678 310 714 364 718 442 C719 451 709 453 706 444 '
              'C690 380 652 338 602 320 C510 288 390 324 294 416 Z',
    # the sun behind the island, cut at the horizon
    'sun': 'M430 456 A88 88 0 0 1 606 456 Z',
    # the island
    'island': 'M292 458 C330 446 368 436 400 426 C428 416 448 400 470 398 C488 397 500 410 520 418 '
              'C556 430 600 442 652 458 Z',
    # the water: a horizon and its reflection lines
    'water': ('M300 468 H784 V474 H300 Z M436 490 H700 V495 H436 Z M466 509 H668 V514 H466 Z '
              'M492 527 H636 V531 H492 Z M518 544 H602 V548 H518 Z'),
    # the waves: gold above, deep green below, both tapering to the right
    'wave_gold': 'M58 556 C184 464 320 442 432 474 C536 504 618 526 726 506 C642 548 540 544 430 506 '
                 'C322 474 192 490 58 556 Z',
    'wave_green': 'M80 568 C206 498 330 514 430 554 C524 592 628 586 728 506 C672 606 550 644 426 616 '
                  'C318 592 218 546 80 568 Z',
}
GOLD_PARTS = ['leg_l', 'leg_r', 'wind_1', 'wind_2', 'wind_3', 'sun', 'water', 'wave_gold']
GREEN_PARTS = ['island', 'wave_green']
VB = (60, 36, 732, 600)   # x, y, w, h


def emblem_group(gold='url(#amihan-gold)', green=GREEN):
    g = [f'<path fill="{gold}" d="{EMBLEM[k]}"/>' for k in GOLD_PARTS]
    g += [f'<path fill="{green}" d="{EMBLEM[k]}"/>' for k in GREEN_PARTS]
    return '\n'.join(g)


GRAD = ('<defs><linearGradient id="amihan-gold" x1="0" y1="0" x2="1" y2="1">'
        f'<stop offset="0" stop-color="{GOLD[0]}"/><stop offset=".55" stop-color="{GOLD[1]}"/>'
        f'<stop offset="1" stop-color="{GOLD[2]}"/></linearGradient></defs>')


# ---------------------------------------------------------------- type as outlines
def text_path(font_file, text, size, x, y, tracking=0.0):
    """the outline of `text` with its baseline at y, starting at x; returns (path d, advance width)"""
    f = TTFont(font_file)
    gs, cmap, hmtx, upm = f.getGlyphSet(), f.getBestCmap(), f['hmtx'], f['head'].unitsPerEm
    s = size / upm
    pen = SVGPathPen(gs)
    cx = 0.0
    for ch in text:
        if ch == ' ':
            cx += hmtx[cmap[32]][0] * s + tracking * size
            continue
        name = cmap[ord(ch)]
        gs[name].draw(TransformPen(pen, (s, 0, 0, -s, x + cx, y)))
        cx += hmtx[name][0] * s + tracking * size
    return pen.getCommands(), cx - tracking * size


CINZEL = FONTS / 'cinzel-600.ttf'


def stacked(gold, green, word, sub, name, bg=None):
    """the full logo: the emblem, AMIHAN, and GROUP OF PROPERTIES between two rules"""
    W = 900
    ex, ey, ew, eh = VB
    scale = 600 / ew
    tx = (W - ew * scale) / 2
    parts = [f'<g transform="translate({tx - ex * scale:.1f} {-ey * scale:.1f}) scale({scale:.4f})">{emblem_group(gold, green)}</g>']
    top = eh * scale + 40
    d, w = text_path(CINZEL, 'AMIHAN', 150, 0, 0, tracking=0.06)
    parts.append(f'<path fill="{word}" transform="translate({(W - w) / 2:.1f} {top + 112:.1f})" d="{d}"/>')
    d2, w2 = text_path(CINZEL, 'GROUP OF PROPERTIES', 40, 0, 0, tracking=0.14)
    y2 = top + 190
    parts.append(f'<path fill="{sub}" transform="translate({(W - w2) / 2:.1f} {y2:.1f})" d="{d2}"/>')
    gap, rule = 26, 90
    parts.append(f'<rect fill="{sub}" x="{(W - w2) / 2 - gap - rule:.1f}" y="{y2 - 15:.1f}" width="{rule}" height="2"/>')
    parts.append(f'<rect fill="{sub}" x="{(W + w2) / 2 + gap:.1f}" y="{y2 - 15:.1f}" width="{rule}" height="2"/>')
    H = y2 + 24
    back = f'<rect width="{W}" height="{H:.0f}" fill="{bg}"/>' if bg else ''
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H:.0f}" width="{W}" height="{H:.0f}" '
           f'role="img" aria-label="Amihan Group of Properties">{GRAD}{back}' + '\n'.join(parts) + '</svg>\n')
    (OUT / name).write_text(svg, encoding='utf-8')


def lockup(gold, green, word, sub, name):
    """the nav lockup: the emblem, then AMIHAN over GROUP OF PROPERTIES"""
    ex, ey, ew, eh = VB
    H = 200
    scale = H / eh
    emb_w = ew * scale
    parts = [f'<g transform="translate({-ex * scale:.1f} {-ey * scale:.1f}) scale({scale:.4f})">{emblem_group(gold, green)}</g>']
    x = emb_w + 28
    d, w = text_path(CINZEL, 'AMIHAN', 108, 0, 0, tracking=0.06)
    parts.append(f'<path fill="{word}" transform="translate({x:.1f} 128)" d="{d}"/>')
    d2, w2 = text_path(CINZEL, 'GROUP OF PROPERTIES', 29, 0, 0, tracking=0.12)
    s2 = w / w2   # the subline spans the wordmark exactly
    parts.append(f'<path fill="{sub}" transform="translate({x + 2:.1f} 182) scale({s2:.4f} 1)" d="{d2}"/>')
    W = x + w + 4
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W:.0f} {H}" width="{W:.0f}" height="{H}" '
           f'role="img" aria-label="Amihan Group of Properties">{GRAD}' + '\n'.join(parts) + '</svg>\n')
    (OUT / name).write_text(svg, encoding='utf-8')


def emblem(gold, green, name, pad=0):
    x, y, w, h = VB
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x - pad} {y - pad} {w + 2 * pad} {h + 2 * pad}" '
           f'width="{w + 2 * pad}" height="{h + 2 * pad}" role="img" aria-label="Amihan">{GRAD}'
           f'{emblem_group(gold, green)}</svg>\n')
    (OUT / name).write_text(svg, encoding='utf-8')


emblem('url(#amihan-gold)', GREEN, 'amihan-emblem.svg', pad=20)
stacked('url(#amihan-gold)', GREEN, GREEN, GOLD[2], 'amihan-logo.svg')
stacked('url(#amihan-gold)', CREAM, CREAM, GOLD[0], 'amihan-logo-cream.svg')   # on the deep green band
lockup('url(#amihan-gold)', GREEN, GREEN, GOLD[2], 'amihan-lockup.svg')
print('wrote', sorted(p.name for p in OUT.glob('amihan-*.svg')))


def favicon(name):
    """the favicon: the emblem in gold and cream on a deep green rounded square, without the fine water lines,
    so it still reads at 16 to 32 px"""
    x, y, w, h = VB
    side = 64
    pad = 7
    scale = (side - 2 * pad) / max(w, h)
    ox = pad + ((side - 2 * pad) - w * scale) / 2 - x * scale
    oy = pad + ((side - 2 * pad) - h * scale) / 2 - y * scale + 1
    gold = [k for k in GOLD_PARTS if k != 'water']
    body = '\n'.join([f'<path fill="url(#amihan-gold)" d="{EMBLEM[k]}"/>' for k in gold] +
                     [f'<path fill="{CREAM}" d="{EMBLEM[k]}"/>' for k in GREEN_PARTS])
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {side} {side}" width="{side}" height="{side}">{GRAD}'
           f'<rect width="{side}" height="{side}" rx="14" fill="{GREEN}"/>'
           f'<g transform="translate({ox:.2f} {oy:.2f}) scale({scale:.5f})">{body}</g></svg>\n')
    (OUT / name).write_text(svg, encoding='utf-8')


favicon('amihan-favicon.svg')
print('wrote amihan-favicon.svg')
