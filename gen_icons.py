from PIL import Image, ImageDraw
import os

OUT = "/home/claude/pwa/icons"
os.makedirs(OUT, exist_ok=True)

PRIMARY = (5, 150, 105)      # #059669
SECONDARY = (6, 95, 70)      # #065f46
WHITE = (255, 255, 255)

SIZES = [72, 96, 128, 144, 152, 192, 384, 512]

def draw_bag(draw, size, color, scale=1.0, offset=(0, 0)):
    """Dibuja una bolsa de compras simple (ícono genérico de catálogo)."""
    ox, oy = offset
    w = size * 0.5 * scale
    h = size * 0.42 * scale
    left = size / 2 - w / 2 + ox
    top = size / 2 - h / 2 + oy + size * 0.06 * scale

    # Cuerpo de la bolsa (trapecio)
    body = [
        (left, top + h * 0.18),
        (left + w, top + h * 0.18),
        (left + w * 0.9, top + h),
        (left + w * 0.1, top + h),
    ]
    draw.polygon(body, fill=color)

    # Asas (dos arcos)
    handle_w = w * 0.32
    handle_h = h * 0.5
    for cx in (left + w * 0.28, left + w * 0.72):
        bbox = [cx - handle_w / 2, top - handle_h * 0.55, cx + handle_w / 2, top + handle_h * 0.55]
        draw.arc(bbox, start=180, end=360, fill=color, width=max(2, int(size * 0.045 * scale)))

    # Linea de doblez
    fold_y = top + h * 0.4
    draw.line([(left + w * 0.05, fold_y), (left + w * 0.95, fold_y)], fill=WHITE if color == WHITE else color, width=1)


def make_icon(size, maskable=False):
    img = Image.new("RGB", (size, size), PRIMARY)
    draw = ImageDraw.Draw(img)

    # Fondo con degradado simple (arriba secundario -> abajo primario)
    for y in range(size):
        t = y / size
        r = int(SECONDARY[0] + (PRIMARY[0] - SECONDARY[0]) * t)
        g = int(SECONDARY[1] + (PRIMARY[1] - SECONDARY[1]) * t)
        b = int(SECONDARY[2] + (PRIMARY[2] - SECONDARY[2]) * t)
        draw.line([(0, y), (size, y)], fill=(r, g, b))

    scale = 0.7 if maskable else 1.0  # maskable necesita zona segura (~80%)
    draw_bag(draw, size, WHITE, scale=scale)

    name = f"icon-maskable-{size}.png" if maskable else f"icon-{size}.png"
    img.save(os.path.join(OUT, name))
    return name


for s in SIZES:
    make_icon(s)

make_icon(512, maskable=True)
make_icon(180)  # apple-touch-icon base (se copiará como apple-touch-icon.png)

# apple-touch-icon.png (180x180, sin transparencia, con fondo sólido - iOS lo requiere)
os.rename(os.path.join(OUT, "icon-180.png"), os.path.join(OUT, "apple-touch-icon.png"))

print("Iconos generados:", os.listdir(OUT))
