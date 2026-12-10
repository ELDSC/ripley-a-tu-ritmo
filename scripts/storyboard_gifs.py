"""Genera un GIF animado por cada viñeta del storyboard ilustrado.

Uso: python3 scripts/storyboard_gifs.py
Lee deck-ripley/assets/storyboard-ilustrado.png y escribe en
deck-ripley/assets/storyboard/ los archivos vineta-N.gif (animados) y
vineta-N.webp (fotograma estático para prefers-reduced-motion).

Las animaciones se limitan a zonas pequeñas de cada viñeta para que los GIF
pesen poco: el resto de la imagen no cambia entre fotogramas.
"""
import math
from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / 'deck-ripley' / 'assets' / 'storyboard-ilustrado.png'
OUT = ROOT / 'deck-ripley' / 'assets' / 'storyboard'

# Origen de cada viñeta en la imagen original (incluye el borde negro).
ORIGENES = [(0, 0), (517, 0), (1032, 0), (0, 519), (517, 519), (1032, 519)]
TAM = (504, 505)
FRAMES = 30
DURACION = 70  # ms por fotograma, ~2,1 s por vuelta
MORADO = (99, 37, 126)
MORADO_OSC = (57, 10, 76)
DORADO = (255, 209, 0)
TINTA = (24, 18, 28)
SS = 3  # supermuestreo para trazos suaves


def ease(t):
    return 0.5 - 0.5 * math.cos(2 * math.pi * t)


def escalar_zona(base, caja, factor, giro=0.0, dx=0, dy=0):
    """Pega la zona agrandada (y opcionalmente girada) sobre su propio centro."""
    x0, y0, x1, y1 = caja
    w, h = x1 - x0, y1 - y0
    zona = base.crop(caja).convert('RGBA')
    nw, nh = round(w * factor), round(h * factor)
    zona = zona.resize((nw, nh), Image.LANCZOS)
    if giro:
        # expand + canal alfa: las esquinas giradas quedan transparentes, no negras
        zona = zona.rotate(giro, resample=Image.BICUBIC, expand=True)
    cx, cy = x0 + w / 2 + dx, y0 + h / 2 + dy
    frame = base.copy()
    frame.paste(zona, (round(cx - zona.width / 2), round(cy - zona.height / 2)), zona)
    return frame


def capa(tam):
    return Image.new('RGBA', (tam[0] * SS, tam[1] * SS), (0, 0, 0, 0))


def componer(frame, overlay):
    overlay = overlay.resize(frame.size, Image.LANCZOS)
    out = frame.convert('RGBA')
    out.alpha_composite(overlay)
    return out.convert('RGB')


def s(*valores):
    return [v * SS for v in valores]


def check(d, cx, cy, r, alpha=255):
    d.ellipse(s(cx - r, cy - r, cx + r, cy + r), fill=MORADO + (alpha,), outline=(255, 255, 255, alpha), width=3 * SS)
    d.line(s(cx - r * .45, cy, cx - r * .1, cy + r * .38, cx + r * .48, cy - r * .35),
           fill=(255, 255, 255, alpha), width=round(r * .22 * SS), joint='curve')


# 1. El abordaje: la oferta salta hacia Diego y él se sorprende.
def vineta1(base, t):
    pulso = ease(t * 2 % 1)
    frame = escalar_zona(base, (222, 40, 442, 192), 1 + .07 * pulso, giro=3 * math.sin(2 * math.pi * t * 2))
    ov = capa(base.size)
    d = ImageDraw.Draw(ov)
    a = round(255 * pulso)
    for ang in (-60, -25, 10):
        r1, r2 = 26, 26 + 16 * pulso
        cx, cy = 212, 160
        rad = math.radians(ang)
        d.line(s(cx + r1 * math.cos(rad), cy + r1 * math.sin(rad), cx + r2 * math.cos(rad), cy + r2 * math.sin(rad)),
               fill=TINTA + (a,), width=4 * SS)
    return componer(frame, ov)


# 2. La exposición: piden datos frente a otras personas.
def vineta2(base, t):
    temblor = math.sin(2 * math.pi * t * 6) * (1 if t < .5 else 0)
    frame = escalar_zona(base, (138, 28, 396, 146), 1.04, giro=2.5 * temblor)
    frame = escalar_zona(frame, (240, 250, 382, 430), 1.03, giro=-2 * math.sin(2 * math.pi * t))
    ov = capa(base.size)
    d = ImageDraw.Draw(ov)
    # miradas de las personas alrededor hacia la hoja de datos
    for (x, y) in ((220, 210), (365, 185), (455, 150)):
        prog = (t * 2) % 1
        a = round(200 * math.sin(math.pi * prog))
        ex, ey = 312, 300
        mx, my = x + (ex - x) * prog, y + (ey - y) * prog
        d.line(s(x, y, mx, my), fill=MORADO + (a,), width=3 * SS)
        d.ellipse(s(mx - 5, my - 5, mx + 5, my + 5), fill=MORADO + (a,))
    return componer(frame, ov)


# 3. Descubre el QR: la cámara lo escanea y lo reconoce.
def vineta3(base, t):
    frame = base.copy()
    ov = capa(base.size)
    d = ImageDraw.Draw(ov)
    qx0, qy0, qx1, qy1 = 344, 248, 470, 382
    if t < .7:
        p = t / .7
        y = qy0 + (qy1 - qy0) * ease(p / 2)
        for i in range(14):
            d.line(s(qx0 - 6, y - i, qx1 + 6, y - i), fill=MORADO + (max(0, 70 - i * 5),), width=SS)
        d.line(s(qx0 - 8, y, qx1 + 8, y), fill=MORADO + (255,), width=4 * SS)
        pul = round(140 + 115 * ease(p * 3 % 1))
        L = 18
        for (cx, cy, sx, sy) in ((qx0 - 10, qy0 - 10, 1, 1), (qx1 + 10, qy0 - 10, -1, 1),
                                 (qx0 - 10, qy1 + 10, 1, -1), (qx1 + 10, qy1 + 10, -1, -1)):
            d.line(s(cx, cy, cx + L * sx, cy), fill=MORADO + (pul,), width=5 * SS)
            d.line(s(cx, cy, cx, cy + L * sy), fill=MORADO + (pul,), width=5 * SS)
    else:
        p = (t - .7) / .3
        r = 26 * min(1, p * 2.4) * (1 + .15 * math.sin(math.pi * min(1, p * 2)))
        if r > 2:
            check(d, 407, 315, r)
        check(d, 238, 290, max(2, 18 * min(1, p * 3)))
    return componer(frame, ov)


# 4. Responde en privado: elige opciones en su celular.
RADIOS = [(316, 116), (316, 179), (316, 239)]


def vineta4(base, t):
    frame = base.copy()
    d = ImageDraw.Draw(frame)
    sel = int(t * 3) % 3
    local = (t * 3) % 1
    for i, (cx, cy) in enumerate(RADIOS):
        d.ellipse((cx - 23, cy - 23, cx + 23, cy + 23), fill=(255, 255, 255))
        d.ellipse((cx - 17, cy - 17, cx + 17, cy + 17), outline=TINTA, width=3)
        d.rounded_rectangle((350, cy - 13, 466, cy + 13), radius=13,
                            fill=(200, 160, 222) if i != sel else (150, 92, 178))
        if i == sel:
            r = 9 * min(1, local * 4)
            if r > 1:
                d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=MORADO)
            d.ellipse((cx - 21, cy - 21, cx + 21, cy + 21), outline=MORADO, width=3)
    ov = capa(base.size)
    o = ImageDraw.Draw(ov)
    if local < .5:
        r = 6 + 30 * local * 2
        a = round(220 * (1 - local * 2))
        o.ellipse(s(243 - r, 337 - r, 243 + r, 337 + r), outline=MORADO + (a,), width=3 * SS)
    return componer(frame, ov)


# 5. Pide ayuda y compara las tarjetas.
def vineta5(base, t):
    frame = escalar_zona(base, (205, 50, 250, 112), 1.05, dy=-6 * ease(t * 2 % 1))
    ov = capa(base.size)
    d = ImageDraw.Draw(ov)
    cajas = [(250, 228, 372, 308), (244, 334, 372, 414)]
    i = 0 if t < .5 else 1
    local = (t * 2) % 1
    x0, y0, x1, y1 = cajas[i]
    a = round(255 * min(1, local * 5, (1 - local) * 5))
    d.rounded_rectangle(s(x0, y0, x1, y1), radius=12 * SS, outline=DORADO + (a,), width=5 * SS)
    for k in range(3):
        sx = x0 + 10 + (local * 140) - k * 3
        if x0 < sx < x1 - 6:
            d.line(s(sx, y0 + 8, sx - 14, y1 - 8), fill=(255, 255, 255, round(a * .35)), width=6 * SS)
    return componer(frame, ov)


# 6. Decide si continúa con el banco.
def vineta6(base, t):
    pulso = ease(t * 2 % 1)
    frame = escalar_zona(base, (222, 314, 360, 360), 1 + .06 * pulso)
    ov = capa(base.size)
    d = ImageDraw.Draw(ov)
    # brillo en el candado
    sx = 238 + 110 * ((t * 1.5) % 1)
    d.line(s(sx, 80, sx - 26, 145), fill=(255, 255, 255, 150), width=9 * SS)
    if t > .55:
        p = (t - .55) / .45
        r = 22 * min(1, p * 3) * (1 + .12 * math.sin(math.pi * min(1, p * 3)))
        if r > 2:
            check(d, 352, 300, r)
    return componer(frame, ov)


ANIMACIONES = [vineta1, vineta2, vineta3, vineta4, vineta5, vineta6]


SALIDA = (420, 421)
BORDE = 5  # quita el marco negro de la viñeta; el deck pone sus propias esquinas


def sin_borde(img):
    return img.crop((BORDE, BORDE, img.width - BORDE, img.height - BORDE))  # tamaño final: suficiente para la rejilla 3 × 2 del deck


def guardar_gif(frames, ruta):
    frames = [sin_borde(f).resize(SALIDA, Image.LANCZOS) for f in frames]
    # paleta común calculada sobre varios fotogramas para conservar los colores de los efectos
    muestra = Image.new('RGB', (frames[0].width, frames[0].height * 4))
    for i, k in enumerate(range(0, len(frames), max(1, len(frames) // 4))):
        if i < 4:
            muestra.paste(frames[k], (0, frames[0].height * i))
    paleta = muestra.quantize(colors=112, method=Image.MEDIANCUT, dither=Image.NONE)
    cuantizados = [f.quantize(palette=paleta, dither=Image.NONE) for f in frames]
    cuantizados[0].save(ruta, save_all=True, append_images=cuantizados[1:], duration=DURACION,
                        loop=0, optimize=True, disposal=1)


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    original = Image.open(SRC).convert('RGB')
    for n, ((x, y), anim) in enumerate(zip(ORIGENES, ANIMACIONES), start=1):
        base = original.crop((x, y, x + TAM[0], y + TAM[1]))
        frames = [anim(base, i / FRAMES) for i in range(FRAMES)]
        guardar_gif(frames, OUT / f'vineta-{n}.gif')
        sin_borde(base).resize(SALIDA, Image.LANCZOS).save(OUT / f'vineta-{n}.webp', quality=82, method=6)
        print(f'vineta-{n}.gif', (OUT / f'vineta-{n}.gif').stat().st_size // 1024, 'KB')


if __name__ == '__main__':
    main()
