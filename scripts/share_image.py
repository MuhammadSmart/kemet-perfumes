# Makes the picture WhatsApp, Facebook and others show when the site's link is shared.
#   python scripts/share_image.py
# Source: the homepage photo (private/photos/bottle-gold.jpg, 1254x1254, kept out of git).
# Output: assets/share.jpg, 1200x630 (the size link previews expect). The whole square
# photo sits in the middle; a blurred, darker copy of it fills the sides.
from PIL import Image, ImageEnhance, ImageFilter

SRC = "private/photos/bottle-gold.jpg"
OUT = "assets/share.jpg"
W, H = 1200, 630

photo = Image.open(SRC).convert("RGB")
back = photo.resize((W, W), Image.LANCZOS).crop((0, (W - H) // 2, W, (W + H) // 2))
back = ImageEnhance.Brightness(back.filter(ImageFilter.GaussianBlur(28))).enhance(0.55)
front = photo.resize((H, H), Image.LANCZOS)

# Soft edge so the sharp photo melts into the blurred sides.
mask = Image.new("L", (H, H), 0)
edge = 60
px = mask.load()
for x in range(H):
    a = min(x, H - 1 - x)
    v = 255 if a >= edge else round(255 * a / edge)
    for y in range(H):
        px[x, y] = v
back.paste(front, ((W - H) // 2, 0), mask)
back.save(OUT, quality=84, optimize=True, progressive=True)
print(OUT, back.size)
